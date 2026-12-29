'use client';

import { useActionState, useId, useState } from 'react';
import { autenticar, type EstadoLogin } from '../actions';

const estadoInicial: EstadoLogin = {};

export function FormularioLogin() {
  const [estado, accion, enviando] = useActionState(autenticar, estadoInicial);
  const [verPassword, setVerPassword] = useState(false);
  const emailId = useId();
  const passId = useId();
  const errorId = useId();

  return (
    <form action={accion} className="mt-7 space-y-4">
      <div>
        <label htmlFor={emailId} className="text-[13px] font-semibold text-muted">
          Email
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="username"
          defaultValue={estado.email ?? ''}
          autoFocus
          aria-invalid={estado.error ? true : undefined}
          aria-describedby={estado.error ? errorId : undefined}
          className="mt-1.5 h-14 w-full rounded-xl border border-line bg-surface px-4 text-[16px] outline-none focus:border-olive-400"
        />
      </div>

      <div>
        <label htmlFor={passId} className="text-[13px] font-semibold text-muted">
          Contraseña
        </label>
        <div className="mt-1.5 flex items-center rounded-xl border border-line bg-surface pr-2 focus-within:border-olive-400">
          <input
            id={passId}
            name="password"
            type={verPassword ? 'text' : 'password'}
            required
            autoComplete="current-password"
            aria-invalid={estado.error ? true : undefined}
            aria-describedby={estado.error ? errorId : undefined}
            className="h-14 flex-1 bg-transparent px-4 text-[16px] outline-none celular:min-w-0"
          />
          <button
            type="button"
            onClick={() => setVerPassword((v) => !v)}
            aria-pressed={verPassword}
            aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="grid h-10 w-10 place-items-center rounded-lg text-muted"
          >
            {verPassword ? (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden
              >
                <path d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.4 5.2A9.4 9.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.1 6.1A17 17 0 0 0 2 12s3.5 7 10 7a9.4 9.4 0 0 0 2.6-.4" />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {estado.error ? (
        <p id={errorId} role="alert" className="text-[13px] font-medium text-red-600">
          {estado.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={enviando}
        className="h-14 w-full rounded-xl bg-olive-600 font-display text-[17px] font-bold text-cream transition active:scale-[.99] disabled:opacity-60"
      >
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
