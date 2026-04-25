'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function TotpPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [setupMode, setSetupMode] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [secretText, setSecretText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    // Check if TOTP setup is needed
    fetch('/api/auth/totp-setup')
      .then(r => r.json())
      .then(data => {
        if (data.qrDataUrl) {
          setSetupMode(true);
          setQrDataUrl(data.qrDataUrl);
          setSecretText(data.secret);
        }
      })
      .catch(() => {}); // already set up — normal login flow
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/totp-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Código inválido.');
        setToken('');
        inputRef.current?.focus();
        return;
      }

      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-10 text-center">
          <h1 className="font-display font-black text-3xl tracking-tight">
            rasta<span className="text-muted font-light">.admin</span>
          </h1>
          <p className="text-xs text-muted tracking-widest uppercase mt-2">
            {setupMode ? 'Configurar Autenticador' : 'Verificação em 2 etapas'}
          </p>
        </div>

        {setupMode && qrDataUrl && (
          <div className="card p-6 mb-6 text-center space-y-4">
            <p className="text-sm text-light-muted leading-relaxed">
              Escaneie o QR Code abaixo com o <strong className="text-white">Google Authenticator</strong> para configurar o segundo fator.
            </p>
            <div className="flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrDataUrl} alt="QR Code TOTP" className="w-48 h-48" />
            </div>
            {secretText && (
              <p className="text-xs text-muted">
                Chave manual: <code className="text-light font-mono">{secretText}</code>
              </p>
            )}
            <p className="text-xs text-muted">
              Após escanear, insira o código de 6 dígitos abaixo para confirmar.
            </p>
          </div>
        )}

        {!setupMode && (
          <p className="text-sm text-light-muted mb-6 text-center">
            Insira o código de 6 dígitos do seu Google Authenticator.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Código de verificação</label>
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              className="input-base text-center text-2xl tracking-[0.5em] font-mono"
              value={token}
              onChange={e => setToken(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              required
            />
          </div>

          {error && <p className="text-danger text-sm">{error}</p>}

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading || token.length !== 6}
          >
            {loading ? 'Verificando…' : 'Verificar'}
          </button>
        </form>

        <button
          onClick={async () => {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/login');
          }}
          className="mt-6 text-xs text-muted hover:text-white transition-colors w-full text-center"
        >
          ← Voltar ao login
        </button>
      </div>
    </div>
  );
}
