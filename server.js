// Relay for the portal ball. Run: node server.js  → open http://<laptop-ip>:8000 on every device.
// Server-Sent Events down, POST up. No deps. There is exactly one ball; `owner` is the device that has it.
const http = require('http'), fs = require('fs'), path = require('path');
const clients = new Map(); // id -> SSE response, insertion order = portal ring order
let owner = null;

const send = (res, ev, data) => res.write(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`);
const announce = () => { const ids = [...clients.keys()].sort((a, b) => a - b); for (const r of clients.values()) send(r, 'peers', ids); };
const give = id => { owner = id ?? null; if (owner !== null) send(clients.get(owner), 'spawn', 1); };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/events') {
    // ?n=3 asks for ring position 3; otherwise (or if taken) the lowest free number. Ring order = ascending id.
    let id = parseInt(url.searchParams.get('n'));
    if (!(id > 0 && id < 1e6) || clients.has(id)) { id = 1; while (clients.has(id)) id++; }
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    clients.set(id, res);
    send(res, 'hello', id);
    if (owner === null) give(id);
    announce();
    req.on('close', () => {
      clients.delete(id);
      if (owner === id) give(clients.keys().next().value); // ball holder left, hand the ball to someone else
      announce();
    });
    return;
  }
  if (req.method === 'POST' && req.url === '/ball') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 1000) req.destroy(); });
    req.on('end', () => {
      try {
        const { to, ball: b } = JSON.parse(body);
        const ball = { port: b.port, u: +b.u, vin: +b.vin, vt: +b.vt };
        if (!['blue', 'orange'].includes(ball.port) || ![ball.u, ball.vin, ball.vt].every(Number.isFinite)) throw 0;
        const r = clients.get(to);
        if (r) { send(r, 'ball', ball); owner = to; }
        res.end(r ? 'ok' : 'gone');
      } catch { res.writeHead(400); res.end(); }
    });
    return;
  }
  fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
    res.writeHead(err ? 500 : 200, { 'Content-Type': 'text/html' });
    res.end(data);
  });
}).listen(8000, '0.0.0.0', () => console.log('ball portal server on :8000'));
