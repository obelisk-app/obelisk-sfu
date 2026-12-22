import { useState } from 'preact/hooks'
import { GuidedLoginModal } from '@nostr-wot/ui'
import { NIP46_RELAYS, authenticate } from '../auth'
import { LOGIN_METHOD_ICONS } from './loginIcons'
import { Icon } from './ui'
import type { Session } from '../api'
import { Logo } from './Logo'

export function Login({ onLogin }: { onLogin: (s: Session) => void }) {
  const [open, setOpen] = useState(false)
  const title = 'Sign in to Obelisk SFU'

  return (
    <div class="min-h-screen lc-grid-bg relative overflow-hidden flex items-center justify-center px-4 py-10">
      <div class="lc-orb" style="top:-10%;left:-10%" />
      <div class="lc-orb lc-orb-2" style="bottom:-20%;right:-10%" />

      <div class="relative w-full max-w-5xl grid lg:grid-cols-[1.1fr_1fr] gap-10 items-center">
        <div class="animate-fade-in-up hidden lg:block">
          <Logo size={56} glow class="mb-6" />
          <h1 class="text-5xl font-extrabold tracking-tight leading-[1.05]">
            Obelisk <span class="text-lc-green lc-glow-text">SFU</span>
          </h1>
          <p class="text-lc-muted text-lg mt-4 max-w-md">
            Operator console for the mediasoup media server behind Obelisk voice and video rooms —
            Nostr-signaled, allow-listed, operator-run.
          </p>
          <ul class="mt-8 space-y-3 text-sm">
            {[
              ['Live health', 'rooms, relay subscriptions and advertising at a glance'],
              ['Access', 'who may start calls — people, follow lists, test bypass'],
              ['Test peers', 'spawn synthetic callers into any voice channel'],
            ].map(([title, text]) => (
              <li key={title} class="flex items-start gap-3">
                <span class="lc-check">✓</span>
                <span><span class="font-semibold text-lc-white">{title}</span>
                  <span class="text-lc-muted"> — {text}</span></span>
              </li>
            ))}
          </ul>
        </div>

        <div class="lc-card lc-glow p-8 w-full max-w-md mx-auto animate-fade-in-up">
          <div class="lg:hidden text-center mb-6">
            <Logo size={56} glow class="mx-auto mb-3" />
            <h1 class="text-2xl font-extrabold">Obelisk <span class="text-lc-green">SFU</span></h1>
          </div>
          <h2 class="text-xl font-bold">Operator sign-in</h2>
          <p class="text-sm text-lc-muted mt-1 mb-6">
            Sign once with your Nostr identity to open a 12-hour session. Only this SFU's operator
            and admin keys get in; your key never leaves your signer.
          </p>

          <button class="lc-pill-primary w-full !py-3 text-base gap-2" onClick={() => setOpen(true)}>
            <Icon.bolt /> Sign in with Nostr
          </button>
        </div>
      </div>

      <div class="obelisk-login">
        <GuidedLoginModal
          open={open}
          onClose={() => setOpen(false)}
          title={title}
          subtitle={window.location.host}
          methods={['nip07', 'nip46']}
          methodIcons={LOGIN_METHOD_ICONS}
          hideUnavailableNip07 noExtensionCta={false}
          nip46Perms="sign_event:27235"
          nip46Mode="qr"
          nip46Relays={NIP46_RELAYS}
          nip46Metadata={{
            name: 'Obelisk SFU Admin',
            url: window.location.origin,
            description: 'Operator sign-in for the Obelisk SFU',
          }}
          guide={{
            methods: {
              nip07: { label: 'Browser extension', hint: 'Use your Nostr extension' },
              nip46: { label: 'Signer app', hint: 'Scan a QR code or paste a bunker link' },
              import: { label: '', hint: '' }, generate: { label: '', hint: '' },
            },
            dialogLabel: title, closeLabel: 'Close', fileIcon: null, setup: () => null,
            translate: text => text,
            errorMessage: () => 'Sign-in failed. Check your operator account and approve the session request to try again.',
            stepHeader: (_, back) => <button type="button" class="nui-back" onClick={back}>Back</button>,
          }}
          onComplete={async account => {
            const session = await authenticate(account)
            if (!account.signal.aborted) onLogin(session)
          }}
        />
      </div>
    </div>
  )
}
