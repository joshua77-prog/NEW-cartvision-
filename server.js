/*
  Custom HTTPS server for Next.js dev to enable camera access across devices.
  Steps:
  1) Install mkcert and create local CA: https://github.com/FiloSottile/mkcert
  2) Create certs for your LAN IP and localhost, e.g.:
     mkcert -install
     mkcert -key-file cert/localhost-key.pem -cert-file cert/localhost.pem localhost 127.0.0.1 ::1
     mkcert -key-file cert/lan-key.pem -cert-file cert/lan.pem 192.168.1.10
     Replace 192.168.1.10 with your machine's LAN IP.
  3) Run: npm run dev:https
  4) From mobile, open https://<LAN_IP>:3002
*/

const fs = require('fs')
const path = require('path')
const https = require('https')
const next = require('next')
const { parse } = require('url')
const tls = require('tls')

const dev = process.env.NODE_ENV !== 'production'
// Initialize Next with the same hostname/port as our HTTPS server so
// the dev client and assets use the same origin (prevents cross-origin blocks)
const app = next({ dev, hostname: '0.0.0.0', port: 3002 })
const handle = app.getRequestHandler()

// Load available certs for SNI selection (localhost and LAN IP)
function loadAllCerts() {
  const certDir = path.join(__dirname, 'cert')
  const out = {}
  const entries = [
    ['localhost', 'localhost-key.pem', 'localhost.pem'],
    ['lan', 'lan-key.pem', 'lan.pem'],
  ]
  for (const [name, keyFile, certFile] of entries) {
    const keyPath = path.join(certDir, keyFile)
    const certPath = path.join(certDir, certFile)
    if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
      out[name] = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
        context: tls.createSecureContext({
          key: fs.readFileSync(keyPath),
          cert: fs.readFileSync(certPath),
        })
      }
    }
  }
  if (!out.localhost && !out.lan) {
    throw new Error('No certificates found. Please create certs in ./cert (see server.js header).')
  }
  return out
}

app.prepare().then(() => {
  const certs = loadAllCerts()
  // Default to localhost cert if available, else LAN cert
  const defaultCreds = certs.localhost || certs.lan
  const server = https.createServer({
    key: defaultCreds.key,
    cert: defaultCreds.cert,
    SNICallback: (servername, cb) => {
      try {
        const host = (servername || '').toLowerCase()
        // If hostname looks like an IPv4 address, prefer LAN cert if present
        const isIPv4 = /^\d+\.\d+\.\d+\.\d+$/.test(host)
        if ((host.includes('localhost') || host === '127.0.0.1') && certs.localhost) {
          return cb(null, certs.localhost.context)
        }
        if (isIPv4 && certs.lan) {
          return cb(null, certs.lan.context)
        }
        // Fallback
        return cb(null, defaultCreds.context)
      } catch (e) {
        // On error, use default context
        return cb(null, defaultCreds.context)
      }
    }
  }, (req, res) => {
    const parsedUrl = parse(req.url, true)
    handle(req, res, parsedUrl)
  })

  server.listen(3002, '0.0.0.0', (err) => {
    if (err) throw err
    console.log('✔ HTTPS dev server ready on https://0.0.0.0:3002')
  })

  // Forward WebSocket upgrade (HMR, dev overlay) to Next's upgrade handler
  const upgradeHandler = app.getUpgradeHandler()
  server.on('upgrade', (req, socket, head) => {
    try {
      const parsedUrl = parse(req.url, true)
      upgradeHandler(req, socket, head, parsedUrl)
    } catch (e) {
      try { socket.destroy() } catch {}
    }
  })
}).catch((err) => {
  console.error(err)
  process.exit(1)
})
