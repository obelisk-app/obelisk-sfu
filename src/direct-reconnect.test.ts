import assert from 'node:assert/strict';
import test from 'node:test';
import { MediasoupRoom } from './room-mediasoup.js';

test('late socket close preserves the replacement session but not a disconnected second device', () => {
  const room = new MediasoupRoom({} as ConstructorParameters<typeof MediasoupRoom>[0]);
  const user = 'a'.repeat(64);
  const dropped: string[] = [];
  // Stand in for live transports without starting a native media worker.
  Object.assign(room, {
    peers: new Map([[`${user}|phone`, 'phone'], [`${user}|laptop`, 'laptop']]),
    dropStalePeer: (device: string) => dropped.push(device),
  });
  const old = room.registerDirectSession(user, 'phone', () => {});
  const replacement = room.registerDirectSession(user, 'phone', () => {});
  const laptop = room.registerDirectSession(user, 'laptop', () => {});
  old();
  room.handleDirectDisconnect(user, 'phone');
  assert.deepEqual(dropped, []);
  laptop();
  room.handleDirectDisconnect(user, 'laptop');
  assert.deepEqual(dropped, ['laptop']);
  replacement();
  room.handleDirectDisconnect(user, 'phone');
  assert.deepEqual(dropped, ['laptop', 'phone']);
});
