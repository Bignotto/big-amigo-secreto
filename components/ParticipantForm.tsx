"use client";

import { useState } from "react";

interface ParticipantFormProps {
  onAdd: (name: string, email?: string) => void;
}

export default function ParticipantForm({ onAdd }: ParticipantFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      return;
    }

    onAdd(trimmedName, email.trim() || undefined);
    setName("");
    setEmail("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-4 rounded-lg bg-white p-6 shadow-sm sm:grid-cols-[2fr,2fr,auto]"
    >
      <div className="flex flex-col gap-1 sm:col-span-1">
        <label htmlFor="participant-name" className="text-sm font-medium">
          Nome
        </label>
        <input
          id="participant-name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Maria Silva"
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-0 transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
        />
      </div>

      <div className="flex flex-col gap-1 sm:col-span-1">
        <label htmlFor="participant-email" className="text-sm font-medium">
          E-mail (opcional)
        </label>
        <input
          id="participant-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="maria@email.com"
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-0 transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
        />
      </div>

      <div className="flex items-end">
        <button
          type="submit"
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          Adicionar
        </button>
      </div>
    </form>
  );
}
