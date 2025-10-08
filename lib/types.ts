export interface Participant {
  id: string;
  name: string;
  email?: string;
  note?: string;
}

export interface Assignment {
  giverId: string;
  receiverId: string;
}

export interface SecretLink {
  participantId: string;
  url: string;
}
