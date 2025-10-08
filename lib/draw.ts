import type { Assignment, Participant } from "./types";

const shuffle = <T>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const isDerangement = (participants: Participant[], receivers: Participant[]) =>
  participants.every((participant, index) => participant.id !== receivers[index]?.id);

export const createAssignments = (
  participants: Participant[]
): Assignment[] | null => {
  if (participants.length < 2) {
    return null;
  }

  const givers = [...participants];
  let receivers = shuffle(participants);
  let attempts = 0;

  while (!isDerangement(givers, receivers) && attempts < 1000) {
    receivers = shuffle(participants);
    attempts += 1;
  }

  if (!isDerangement(givers, receivers)) {
    return null;
  }

  return givers.map((giver, index) => ({
    giverId: giver.id,
    receiverId: receivers[index]?.id ?? ""
  }));
};
