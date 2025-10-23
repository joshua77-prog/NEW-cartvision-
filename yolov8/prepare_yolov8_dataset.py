import csv
import shutil
from pathlib import Path
import json

# Paths
ROOT = Path(__file__).resolve().parent
DS_ROOT = ROOT / 'GroceryStoreDataset-master' / 'dataset'
OUT_IMG_TRAIN = ROOT / 'datasets' / 'images' / 'train'
OUT_IMG_VAL = ROOT / 'datasets' / 'images' / 'val'
OUT_LBL_TRAIN = ROOT / 'datasets' / 'labels' / 'train'
OUT_LBL_VAL = ROOT / 'datasets' / 'labels' / 'val'
DATA_YAML = ROOT / 'data.yaml'
OUT_IMG_TEST = ROOT / 'datasets' / 'images' / 'test'
OUT_LBL_TEST = ROOT / 'datasets' / 'labels' / 'test'
CLASS_NAMES_JSON = ROOT / 'class_names.json'
PRICE_MAP_JSON = ROOT / 'price-map.json'
WEIGHT_MAP_JSON = ROOT / 'weight-map.json'

# The dataset is classification-style with splits in train.txt/val.txt/test.txt
# We'll create YOLO detection labels with a single full-frame box per image.

def read_class_names(classes_csv: Path):
    names = {}
    with classes_csv.open('r', encoding='utf-8') as f:
        reader = csv.reader(f)
        next(reader, None)  # header
        for row in reader:
            # Class Name (str),Class ID (int),...
            try:
                name = row[0].strip()
                cid = int(row[1])
                names[cid] = name
            except Exception:
                continue
    # Build names list
    if not names:
        return [f'class{i}' for i in range(10)]
    max_id = max(names.keys())
    return [names.get(i, f'class{i}') for i in range(max_id + 1)]


def process_split(split_txt: Path, out_img_dir: Path, out_lbl_dir: Path):
    out_img_dir.mkdir(parents=True, exist_ok=True)
    out_lbl_dir.mkdir(parents=True, exist_ok=True)

    count = 0
    with split_txt.open('r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            # Example line: train/Fruit/Apple/Golden-Delicious/Golden-Delicious_001.jpg, 0, 0
            parts = [p.strip() for p in line.split(',')]
            if len(parts) < 2:
                continue
            rel_path = parts[0]
            try:
                cls_id = int(parts[1])
            except Exception:
                continue
            src_img = DS_ROOT / rel_path
            if not src_img.exists():
                # Try alternative path if split path lacks leading folder
                alt = DS_ROOT / 'train' / rel_path
                if alt.exists():
                    src_img = alt
                else:
                    # Skip if not found
                    continue
            # Copy image to output images dir
            dst_img = out_img_dir / src_img.name
            try:
                shutil.copy2(src_img, dst_img)
            except Exception:
                continue
            # Write full-frame label: class_id, x_center=0.5, y_center=0.5, w=1.0, h=1.0
            dst_lbl = out_lbl_dir / (dst_img.stem + '.txt')
            with dst_lbl.open('w', encoding='utf-8') as lf:
                lf.write(f"{cls_id} 0.5 0.5 1.0 1.0\n")
            count += 1
    return count


def main():
    classes_csv = DS_ROOT / 'classes.csv'
    train_txt = DS_ROOT / 'train.txt'
    val_txt = DS_ROOT / 'val.txt'
    test_txt = DS_ROOT / 'test.txt'

    names = read_class_names(classes_csv)

    n_train = process_split(train_txt, OUT_IMG_TRAIN, OUT_LBL_TRAIN)
    n_val = process_split(val_txt, OUT_IMG_VAL, OUT_LBL_VAL)
    n_test = process_split(test_txt, OUT_IMG_TEST, OUT_LBL_TEST)

    # Write data.yaml
    DATA_YAML.write_text(
        f"train: { (ROOT / 'datasets' / 'images' / 'train').as_posix() }\n"
        f"val: { (ROOT / 'datasets' / 'images' / 'val').as_posix() }\n"
        f"test: { (ROOT / 'datasets' / 'images' / 'test').as_posix() }\n\n"
        f"nc: {len(names)}\n"
        f"names: {names}\n",
        encoding='utf-8',
    )

    print(f"Prepared YOLOv8 dataset. Train images: {n_train}, Val images: {n_val}, Test images: {n_test}")
    print(f"Wrote data.yaml at: {DATA_YAML}")

    # Emit class names JSON for frontend consumption
    CLASS_NAMES_JSON.write_text(json.dumps(names, ensure_ascii=False, indent=2), encoding='utf-8')

    # Build deterministic price-map per class name for UI billing
    def det_price(name: str):
        key = name.lower()
        h = 2166136261
        for ch in key:
            h ^= ord(ch)
            h = (h * 16777619) & 0xFFFFFFFF
        r = (h % 1000) / 1000.0
        bands = [
            (['water'], 10, 40),
            (['banana', 'apple', 'tomato', 'onion', 'potato'], 20, 120),
            (['milk', 'yoghurt', 'yogurt', 'soy', 'oat'], 30, 120),
            (['juice', 'grapefruit'], 40, 160),
            (['chocolate', 'candy'], 30, 120),
            (['pasta', 'noodles', 'bread', 'rice', 'cereal'], 20, 150),
            (['tea', 'coffee'], 60, 250),
            (['soda'], 30, 120),
            (['vinegar'], 40, 180),
        ]
        minp, maxp = 30, 200
        for kws, mn, mx in bands:
            if any(k in key for k in kws):
                minp, maxp = mn, mx
                break
        return int(round(minp + r * (maxp - minp)))

    price_map = { name: det_price(name) for name in names }
    PRICE_MAP_JSON.write_text(json.dumps(price_map, ensure_ascii=False, indent=2), encoding='utf-8')
    
    # Build weight-map (kg per item) per class name for UI billing
    def det_weight(name: str):
        key = name.lower()
        # Keyword-based defaults (kg per unit)
        kw_weights = [
            (['water', 'juice', 'milk'], 1.0),
            (['yoghurt', 'yogurt'], 0.2),
            (['tea', 'coffee'], 0.1),
            (['chocolate', 'candy'], 0.055),
            (['pasta', 'noodles'], 0.07),
            (['bread'], 0.4),
            (['rice', 'cereal'], 0.5),
            (['banana'], 0.12),
            (['apple', 'granny', 'gala', 'pink-lady', 'delicious'], 0.18),
            (['avocado'], 0.2),
            (['kiwi'], 0.08),
            (['lemon'], 0.12),
            (['lime'], 0.07),
            (['mango'], 0.3),
            (['watermelon'], 2.0),
            (['honeydew'], 1.5),
            (['galia'], 1.2),
            (['cantaloupe'], 1.3),
            (['pineapple'], 1.5),
            (['plum'], 0.07),
            (['pomegranate'], 0.25),
            (['nectarine'], 0.18),
            (['papaya'], 1.2),
            (['pear'], 0.18),
            (['orange'], 0.25),
            (['tomato'], 0.12),
            (['onion'], 0.15),
            (['potato'], 0.2),
            (['pepper', 'bell-pepper'], 0.2),
            (['cucumber'], 0.3),
            (['carrot'], 0.15),
            (['garlic'], 0.05),
            (['ginger'], 0.05),
            (['leek'], 0.25),
            (['mushroom'], 0.25),
            (['cabbage'], 1.0),
            (['zucchini'], 0.25),
            (['vinegar'], 0.75),
            (['soda'], 0.33),
        ]
        for kws, w in kw_weights:
            if any(k in key for k in kws):
                return w
        # Deterministic fallback 0.05..1.0 kg
        h = 2166136261
        for ch in key:
            h ^= ord(ch)
            h = (h * 16777619) & 0xFFFFFFFF
        r = (h % 1000) / 1000.0
        return round(0.05 + r * (1.0 - 0.05), 3)

    weight_map = { name: det_weight(name) for name in names }
    WEIGHT_MAP_JSON.write_text(json.dumps(weight_map, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f"Wrote class_names.json, price-map.json and weight-map.json in: {ROOT}")


if __name__ == '__main__':
    main()
