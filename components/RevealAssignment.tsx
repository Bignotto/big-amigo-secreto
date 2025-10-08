"use client";

import { useEffect, useState } from "react";
import { decryptPayload, importKey } from "@/lib/encryption";

interface RevealAssignmentProps {
  encryptedData: string;
}

interface RevealPayload {
  receiverName: string;
  receiverEmail: string | null;
}

type Status = "idle" | "decrypting" | "done" | "error";

export default function RevealAssignment({
  encryptedData
}: RevealAssignmentProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [payload, setPayload] = useState<RevealPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const tryDecrypt = async () => {
    if (!encryptedData) {
      setError("O link está incompleto. Verifique com o organizador.");
      setStatus("error");
      return;
    }

    if (typeof window === "undefined") {
      return;
    }

    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const serializedKey = hashParams.get("key");

    if (!serializedKey) {
      setError("A chave de descriptografia não foi encontrada no link.");
      setStatus("error");
      return;
    }

    try {
      setStatus("decrypting");
      const key = await importKey(serializedKey);
      const decodedData = decodeURIComponent(encryptedData);
      const decrypted = await decryptPayload<RevealPayload>(decodedData, key);
      setPayload(decrypted);
      setStatus("done");
      setError(null);
    } catch (decryptError) {
      console.error(decryptError);
      setPayload(null);
      setStatus("error");
      setError("Não foi possível abrir o sorteio. Solicite um novo link.");
    }
  };

  useEffect(() => {
    void tryDecrypt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encryptedData]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center gap-6 px-4 py-12 text-center">
      <section className="space-y-4 rounded-lg bg-white px-6 py-10 shadow-md">
        {status === "decrypting" ? (
          <>
            <h1 className="text-2xl font-semibold text-slate-900">
              Descriptografando...
            </h1>
            <p className="text-sm text-slate-500">
              Estamos abrindo seu resultado. Isso pode levar alguns instantes.
            </p>
          </>
        ) : null}

        {status === "done" && payload ? (
          <div className="space-y-4">
            <h1 className="text-3xl font-bold text-emerald-600">
              Seu sorteado é:
            </h1>
            <p className="text-2xl font-semibold text-slate-900">
              {payload.receiverName}
            </p>
            {payload.receiverEmail ? (
              <p className="text-sm text-slate-500">
                Email: {payload.receiverEmail}
              </p>
            ) : null}
            <p className="text-xs text-slate-400">
              Guarde essa informação com cuidado — ela não será salva em
              nenhum servidor.
            </p>
          </div>
        ) : null}

        {status === "error" && error ? (
          <div className="space-y-3">
            <h1 className="text-2xl font-semibold text-rose-600">
              Algo deu errado
            </h1>
            <p className="text-sm text-slate-500">{error}</p>
            <button
              type="button"
              onClick={() => void tryDecrypt()}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Tentar novamente
            </button>
          </div>
        ) : null}

        {status === "idle" ? (
          <>
            <h1 className="text-2xl font-semibold text-slate-900">
              Abra o resultado
            </h1>
            <p className="text-sm text-slate-500">
              Clique no botão abaixo para revelar seu sorteado.
            </p>
            <button
              type="button"
              onClick={() => void tryDecrypt()}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Revelar agora
            </button>
          </>
        ) : null}
      </section>
    </main>
  );
}
