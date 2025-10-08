"use client";

import { useState } from "react";

export interface ShareableLink {
  participantName: string;
  receiverName: string;
  url: string;
}

interface ShareLinksProps {
  links: ShareableLink[];
  onReset: () => void;
}

export default function ShareLinks({ links, onReset }: ShareLinksProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (url: string, index: number) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      setCopiedIndex(null);
    }
  };

  return (
    <section className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
      <header>
        <h2 className="text-lg font-semibold text-slate-900">
          Links gerados
        </h2>
        <p className="text-sm text-slate-500">
          Compartilhe cada link apenas com o participante correspondente. O
          sorteado será revelado localmente no navegador de quem abrir.
        </p>
      </header>

      <div className="space-y-3">
        {links.map((link, index) => (
          <article
            key={link.participantName}
            className="flex flex-col gap-2 rounded-md border border-slate-200 p-4 text-sm text-slate-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold text-slate-900">
                {link.participantName}
              </p>
              <p className="text-xs text-slate-500">
                Sorteado: {link.receiverName}
              </p>
              <p className="mt-1 break-all font-mono text-xs text-slate-500">
                {link.url}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleCopy(link.url, index)}
                className="rounded-md border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-600 transition hover:border-indigo-300 hover:text-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                {copiedIndex === index ? "Copiado!" : "Copiar link"}
              </button>
            </div>
          </article>
        ))}
      </div>

      <footer className="flex justify-end">
        <button
          type="button"
          onClick={onReset}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
        >
          Refazer sorteio
        </button>
      </footer>
    </section>
  );
}
