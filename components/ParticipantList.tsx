"use client";

import type { Participant } from "@/lib/types";

interface ParticipantListProps {
  participants: Participant[];
  onRemove: (id: string) => void;
}

export default function ParticipantList({
  participants,
  onRemove
}: ParticipantListProps) {
  if (participants.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        Adicione ao menos dois participantes para realizar o sorteio.
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {participants.map((participant) => (
        <li
          key={participant.id}
          className="flex items-center justify-between rounded-lg bg-white p-4 shadow-sm"
        >
          <div className="flex flex-col">
            <span className="text-sm font-medium text-slate-900">
              {participant.name}
            </span>
            {participant.email ? (
              <span className="text-xs text-slate-500">{participant.email}</span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => onRemove(participant.id)}
            className="text-sm font-medium text-rose-600 transition hover:text-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            Remover
          </button>
        </li>
      ))}
    </ul>
  );
}
