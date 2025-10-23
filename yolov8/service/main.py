import base64
import io
import os
from pathlib import Path
from typing import List, Optional

from fastapi import FastAPI, BackgroundTasks
from pydantic import BaseModel
from PIL import Image

YOLO = None

app = FastAPI(title="YOLOv8 Grocery Service")

BASE_DIR = Path(__file__).resolve().parents[1]  # yolov8/
SERVICE_DIR = Path(__file__).resolve().parent
RUNS_DIR = SERVICE_DIR / "runs"
DATA_YAML = BASE_DIR / "data.yaml"
DEFAULT_MODEL = "yolov8n.pt"


class DetectRequest(BaseModel):
    image: str  # data URL: data:image/jpeg;base64,...


class TrainRequest(BaseModel):
    epochs: int = 30
    imgsz: int = 640
    batch: int = 8
    model: str = DEFAULT_MODEL


def _ensure_ultralytics():
    global YOLO
    if YOLO is None:
        from ultralytics import YOLO as _YOLO
        YOLO = _YOLO


def _latest_best_weights() -> Optional[Path]:
    bests: List[Path] = list(RUNS_DIR.glob("**/weights/best.pt"))
    if not bests:
        return None
    bests.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    return bests[0]


@app.get("/status")
async def status():
    best = _latest_best_weights()
    return {
        "data_yaml": DATA_YAML.as_posix(),
        "has_weights": best.as_posix() if best else None,
        "exists_data": DATA_YAML.exists(),
    }


@app.post("/train")
async def train_endpoint(req: TrainRequest, bg: BackgroundTasks):
    def _train():
        _ensure_ultralytics()
        model = YOLO(req.model)
        model.train(
            data=str(DATA_YAML),
            epochs=req.epochs,
            imgsz=req.imgsz,
            batch=req.batch,
            project=str(RUNS_DIR),
            name="train",
        )

    bg.add_task(_train)
    return {"ok": True, "msg": "training started"}


@app.post("/detect")
async def detect(req: DetectRequest):
    if not (isinstance(req.image, str) and req.image.startswith("data:image")):
        return {"detections": []}
    try:
        header, b64 = req.image.split(",", 1)
        img_bytes = base64.b64decode(b64)
        img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    except Exception:
        return {"detections": []}

    _ensure_ultralytics()

    weights = _latest_best_weights()
    model_path = str(weights) if weights else DEFAULT_MODEL
    model = YOLO(model_path)

    def run_detect(conf: float):
        results = model.predict(source=img, imgsz=640, conf=conf, verbose=False)
        local = []
        if results:
            r = results[0]
            boxes = r.boxes
            names = r.names or {}
            for i in range(len(boxes)):
                b = boxes[i]
                cls_id = int(b.cls.item()) if hasattr(b.cls, "item") else int(b.cls)
                name = names.get(cls_id, f"class{cls_id}")
                score = float(b.conf.item()) if hasattr(b.conf, "item") else float(b.conf)
                x1, y1, x2, y2 = [float(v) for v in b.xyxy[0].tolist()]
                local.append({
                    "class": name,
                    "score": score,
                    "bbox": [x1, y1, x2 - x1, y2 - y1],
                })
        return local

    dets = run_detect(0.25)
    if not dets:
        dets = run_detect(0.01)
    return {"detections": dets}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
