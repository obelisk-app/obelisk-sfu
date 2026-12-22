import type { LoginAccount } from '@nostr-wot/ui'
import { getEventHash, verifyEvent } from 'nostr-tools'
import { api } from './api'

export const NIP46_RELAYS = [
  'wss://public.obelisk.ar',
  'wss://relay.damus.io',
  'wss://nos.lol',
  'wss://relay.primal.net',
]

/** The dialog owns the signer. Only the SFU's HttpOnly session survives it. */
export async function authenticate({ signer, pubkey, signal }: LoginAccount) {
  signal.throwIfAborted()
  const template = {
    pubkey, kind: 27235, created_at: Math.floor(Date.now() / 1000), content: '',
    tags: [['u', window.location.origin + '/admin/session'], ['method', 'POST']],
  }
  const expected = getEventHash(template)
  const event = await Promise.race([signer.signEvent(template), new Promise<never>((_, reject) => {
    AbortSignal.timeout(30_000).addEventListener('abort', () => reject(new Error('Signer timed out.')), { once: true })
  })])
  signal.throwIfAborted()
  if (event.pubkey !== pubkey || getEventHash(event) !== expected || !verifyEvent(event)) {
    throw new Error('The signer did not sign this request with the chosen account.')
  }
  const session = await api.login('Nostr ' + btoa(JSON.stringify(event)), signal)
  signal.throwIfAborted()
  if (!session.authed || session.pubkey !== pubkey) throw new Error('Operator identity mismatch.')
  return session
}
