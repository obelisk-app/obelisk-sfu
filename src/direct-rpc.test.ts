import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import test from 'node:test';
import { finalizeEvent, generateSecretKey, getPublicKey } from 'nostr-tools';
import { attachDirectRpc, type DirectRpcDeps } from './direct-rpc.js';

test('signed direct RPC accepts the exact NIP-29 channel slug', { timeout: 5000 }, async t => {
  const key = generateSecretKey();
  const server = createServer();
  const id = 'qa17-Reunion';
  const room = { registerDirectSession: () => () => {} };
  attachDirectRpc(server, {
    cfg: { allowedPubkeys: new Set([getPublicKey(key)]) },
    rooms: { get: (channel: string) => channel === id ? room : undefined },
  } as unknown as DirectRpcDeps);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert(address && typeof address !== 'string');
  const socket = new WebSocket(`ws://127.0.0.1:${address.port}/rpc?channelId=${id}`);
  t.after(() => { socket.close(); server.close(); });
  const receive = () => new Promise<string>(resolve => { socket.onmessage = e => resolve(String(e.data)); });
  const challenge = JSON.parse(await receive());
  assert.equal(challenge.channelId, id);
  const event = finalizeEvent({ kind: 22242, created_at: Math.floor(Date.now()/1000), content: '',
    tags: [['challenge', challenge.challenge], ['e', id], ['relay', challenge.relay]] }, key);
  socket.send(JSON.stringify({ type: 'auth', event, clientId: 'desktop' }));
  assert.equal(JSON.parse(await receive()).type, 'auth_ok');
});
