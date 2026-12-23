// The demo's authenticator app secret, which a person adds to an authenticator app to type the shop's codes. The demo
// server gives it (server/approval/totp.ts): a real site gives each account its own secret once, at enrolment.

import { useEffect, useRef, useState } from 'react';

export function DemoTotpSecret() {
  const [secret, setSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/approval/totp', { signal: controller.signal })
      .then((response) => response.json() as Promise<{ secret: string }>)
      .then(({ secret: given }) => setSecret(given), () => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => () => {
    if (copyTimer.current !== null) {
      clearTimeout(copyTimer.current);
    }
  }, []);
  if (!secret) {
    return null;
  }

  const copySecret = async () => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      if (copyTimer.current !== null) {
        clearTimeout(copyTimer.current);
      }
      copyTimer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="playground-secret">
      <span>Authenticator setup key</span>
      <button type="button" className="playground-secret-copy" onClick={copySecret}
        aria-label={copied ? 'Authenticator setup key copied' : 'Copy authenticator setup key'}>
        <code dir="ltr">{secret}</code>
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
}
