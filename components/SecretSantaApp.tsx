"use client";

import { useMemo, useState } from "react";
import ParticipantForm from "@/components/ParticipantForm";
import ParticipantList from "@/components/ParticipantList";
import ShareLinks, { type ShareableLink } from "@/components/ShareLinks";
import { createAssignments } from "@/lib/draw";
import {
  encryptPayload,
  exportKey,
  generateSymmetricKey
} from "@/lib/encryption";
import type { Participant } from "@/lib/types";

const createParticipant = (name: string, email?: string): Participant => ({
  id:
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2),
  name,
  email
});

export default function SecretSantaApp() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [links, setLinks] = useState<ShareableLink[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const canDraw = participants.length >= 2;
  const hasResults = links.length > 0;

  const sortedParticipants = useMemo(
    () =>
      [...participants].sort((a, b) =>
        a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" })
      ),
    [participants]
  );

  const handleAddParticipant = (name: string, email?: string) => {
    setParticipants((prev) => [...prev, createParticipant(name, email)]);
    setError(null);
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((participant) => participant.id !== id));
    setLinks([]);
    setError(null);
  };

  const handleReset = () => {
    setLinks([]);
    setError(null);
  };

  const handleDraw = async () => {
    if (!canDraw) {
      setError("Cadastre pelo menos dois participantes para sortear.");
      return;
    }

    const assignments = createAssignments(participants);

    if (!assignments) {
      setError(
        "Não foi possível gerar um sorteio sem repetições. Tente novamente."
      );
      return;
    }

    setIsDrawing(true);

    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

      const generatedLinks: ShareableLink[] = [];

      for (const assignment of assignments) {
        const giver = participants.find(
          (participant) => participant.id === assignment.giverId
        );
        const receiver = participants.find(
          (participant) => participant.id === assignment.receiverId
        );

        if (!giver || !receiver) {
          continue;
        }

        const key = await generateSymmetricKey();
        const keySerialized = await exportKey(key);
        const payload = await encryptPayload(
          {
            receiverName: receiver.name,
            receiverEmail: receiver.email ?? null
          },
          key
        );

        const url = `${origin}/reveal?data=${encodeURIComponent(
          payload
        )}#key=${keySerialized}`;

        generatedLinks.push({
          participantName: giver.name,
          receiverName: receiver.name,
          url
        });
      }

      setLinks(generatedLinks);
      setError(null);
    } catch (drawError) {
      console.error(drawError);
      setError("Algo deu errado ao gerar os links. Tente novamente.");
    } finally {
      setIsDrawing(false);
    }
  };

  return (
    <section className="space-y-8">
      <ParticipantForm onAdd={handleAddParticipant} />

      <ParticipantList
        participants={sortedParticipants}
        onRemove={handleRemoveParticipant}
      />

      <div className="flex flex-wrap items-center justify-end gap-3">
        {error ? (
          <span className="text-sm font-medium text-rose-600">{error}</span>
        ) : null}
        <button
          type="button"
          onClick={handleDraw}
          disabled={!canDraw || isDrawing}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
        >
          {isDrawing ? "Gerando links..." : "Sortear"}
        </button>
      </div>

      {hasResults ? <ShareLinks links={links} onReset={handleReset} /> : null}
    </section>
  );
}
