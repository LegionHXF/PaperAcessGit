import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import { HEARTBEAT_MS, type C2S, type S2C } from '@paperacess/shared';

const PORT = Number(process.env.PORT ?? 8787);

const app = Fastify({ logger: true });
await app.register(websocket);

app.get('/api/health', async () => ({ ok: true, heartbeatMs: HEARTBEAT_MS }));

// M0 占位：只回应心跳。房间、在线状态和广播在 M2 实现（技术方案第 6 节）
app.get('/ws', { websocket: true }, (socket) => {
  const send = (msg: S2C): void => socket.send(JSON.stringify(msg));

  socket.on('message', (raw: Buffer) => {
    let msg: C2S;
    try {
      msg = JSON.parse(raw.toString()) as C2S;
    } catch {
      send({ t: 'error', code: 'bad_json' });
      return;
    }
    if (msg.t === 'ping') send({ t: 'pong' });
    else send({ t: 'error', code: 'not_implemented' });
  });
});

await app.listen({ port: PORT, host: '0.0.0.0' });
