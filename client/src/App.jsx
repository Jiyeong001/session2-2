import { useEffect, useRef, useState } from 'react';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';
const SPORTS = [
  { key: 'baseball',  label: '야구' },
  { key: 'basketball',label: '농구' },
  { key: 'hockey',    label: '하키' },
  { key: 'rugby',     label: '럭비' },
  { key: 'soccer',    label: '축구' },
];

export default function App() {
  const [tally, setTally] = useState({
    baseball:0, basketball:0, hockey:0, rugby:0, soccer:0
  });
  const [status, setStatus] = useState('DISCONNECTED');
  const wsRef = useRef(null);

  useEffect(() => {
    const connect = () => {
      setStatus('CONNECTING');
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => setStatus('CONNECTED');
      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data.type === 'state' && data.tally) setTally(data.tally);
        } catch {}
      };
      ws.onclose = () => setStatus('DISCONNECTED');
      ws.onerror = () => ws.close();
    };

    connect();
    return () => wsRef.current?.close();
  }, []);

  const vote = (sport) => {
    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'vote', sport }));
    }
  };

  const reset = () => {
    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'reset' }));
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={{marginBottom:6}}>실시간 투표 (WebSocket)</h1>
        <div style={{opacity:.7,fontSize:12,marginBottom:14}}>
          상태: {status} | 서버: {WS_URL}
        </div>

        {/* 집계 */}
        <div style={styles.grid}>
          {SPORTS.map(({ key, label }) => (
            <div key={key} style={styles.tile}>
              <div style={styles.label}>{label}</div>
              <div style={styles.count}>{tally[key] ?? 0}</div>
            </div>
          ))}
        </div>

        {/* 투표 버튼 */}
        <div style={styles.grid}>
          {SPORTS.map(({ key, label }) => (
            <button key={key} onClick={() => vote(key)} style={styles.btn}>
              {label} 투표
            </button>
          ))}
        </div>

        <div style={{marginTop:12, textAlign:'right'}}>
          <button onClick={reset} style={{...styles.btn, background:'#ef4444'}}>전체 리셋</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight:'100vh', display:'grid', placeItems:'center',
    background:'#0b0f19', color:'#fff', fontFamily:'ui-sans-serif, system-ui'
  },
  card: {
    width:'100%', maxWidth:720, background:'#0f172a',
    border:'1px solid #1f2937', borderRadius:16, padding:20
  },
  grid: { display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:12 },
  tile: {
    background:'#111827', border:'1px solid #1f2937',
    borderRadius:12, padding:12, textAlign:'center'
  },
  label: { fontSize:13, opacity:.8, marginBottom:6 },
  count: { fontSize:28, fontWeight:800 },
  btn: {
    background:'#2563eb', border:0, color:'#fff', padding:'10px 12px',
    borderRadius:10, fontWeight:700, cursor:'pointer'
  }
};
