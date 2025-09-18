// server/server.js
const WebSocket = require('ws');
const PORT = process.env.PORT || 3001;
const wss = new WebSocket.Server({ port: PORT });

const sports = ['baseball', 'basketball', 'hockey', 'rugby', 'soccer'];
let tally = Object.fromEntries(sports.map(s => [s, 0]));

// 모든 클라이언트에 전송
function broadcast(obj) {
  const msg = JSON.stringify(obj);
  wss.clients.forEach(c => c.readyState === WebSocket.OPEN && c.send(msg));
}

wss.on('connection', (ws) => {
  // 새 접속자에게 현재 상태 전달
  ws.send(JSON.stringify({ type: 'state', tally }));

  ws.on('message', (raw) => {
    try {
      const data = JSON.parse(raw.toString());
      if (data.type === 'vote' && sports.includes(data.sport)) {
        tally[data.sport] += 1;
        broadcast({ type: 'state', tally });
      }
      if (data.type === 'reset') {
        tally = Object.fromEntries(sports.map(s => [s, 0]));
        broadcast({ type: 'state', tally });
      }
    } catch {/* 무시 */}
  });

  // 연결 유지(환경에 따라 유용)
  const ping = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) ws.ping();
  }, 25000);
  ws.on('close', () => clearInterval(ping));
});

console.log(`✅ WebSocket on ws://localhost:${PORT}`);
