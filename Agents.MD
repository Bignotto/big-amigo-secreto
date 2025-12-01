# Big Amigo Secreto — Implementation Guide

This document explains how the app works under the hood: the core flow, security model, and the code paths involved from adding participants to revealing assignments.

## Overview

- Purpose: Manage a Secret Santa draw entirely in the browser, generating unique, shareable links that reveal each participant’s recipient privately.
- Stack: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS.
- Persistence: None. All data lives in memory during a session and in links the app generates. There is no backend server and nothing is stored.

## Core Flow

1. Add participants with optional emails.
2. Perform a draw that guarantees no one draws themselves (a derangement).
3. For each giver→receiver pair, generate an encryption key and ciphertext in the browser and produce a unique link:
   - Ciphertext goes in the query string `?data=...`
   - Encryption key goes in the URL hash `#key=...` (not sent to the server)
4. Share each participant’s link with only that participant.
5. When a participant opens their link, the browser reads the key from the hash and decrypts the payload locally to reveal the assignment.

## Key Files and Responsibilities

- `app/page.tsx`: Home page. Renders the main app UI containing the full flow.
- `components/SecretSantaApp.tsx`: The main client component.
  - Manages participants state and draw orchestration.
  - Generates per-participant encrypted links.
- `components/ParticipantForm.tsx`: Add participant form (name + optional email).
- `components/ParticipantList.tsx`: Renders and removes participants.
- `components/ShareLinks.tsx`: Displays the generated links and provides copy-to-clipboard.
- `app/reveal/page.tsx`: Reveal route that reads `?data=` and renders the decrypt UI.
- `components/RevealAssignment.tsx`: Client component that imports the key from `#key=...`, decrypts, and reveals the assignment.
- `lib/draw.ts`: Implements the derangement logic and mapping from givers to receivers.
- `lib/encryption.ts`: Client-side encryption utilities using Web Crypto API (AES-GCM) and base64url encoding.
- `lib/types.ts`: Shared types (`Participant`, `Assignment`, `SecretLink`).

## Under the Hood

### 1) Participants and Draw

- Participants are kept in React state in memory only.
- Each participant has a generated `id` (via `crypto.randomUUID()` with a safe fallback) plus `name` and optional `email`.
- The draw uses a simple shuffle-until-derangement approach:
  - Shuffle receivers and check if any participant is matched with themselves.
  - Retry up to 1000 times; if no derangement is found, return null (caller shows an error and user can retry).

Why this approach? It’s simple and effective for small/medium groups, with a high probability of finding a derangement quickly.

### 2) Client-Side Encryption Design

- Algorithm: AES-GCM with a 256-bit symmetric key and a 12-byte IV.
- Key generation: `crypto.subtle.generateKey()` in the browser.
- Serialization: Keys are exported “raw” and base64url-encoded for portability inside a URL fragment.
- Payload: JSON with `receiverName` and `receiverEmail` (if provided).
- Ciphertext structure: `[IV || encrypted-bytes]` base64url-encoded for the `?data=` query param.

Security considerations:
- The encryption key lives only in the link’s hash fragment `#key=...`. Browsers do NOT send the hash to servers on HTTP requests; it’s available only to client-side code. This avoids exposing the key in server logs or CDN caches.
- There is no server component; the reveal happens fully client-side, so nothing sensitive leaves the user’s browser while decrypting.
- Anyone with the full URL (including the hash) can decrypt; therefore, links must be shared privately with their intended participant.

### 3) Link Format

- Generated link: `{origin}/reveal?data={ciphertext}#key={exportedKey}`
  - `data`: base64url-encoded `IV + ciphertext`.
  - `key`: base64url-encoded raw AES key found in the URL hash.

### 4) Reveal Flow

- The reveal page reads `searchParams.data` from the query string.
- It reads the AES key from `window.location.hash` (`#key=...`).
- It imports the key using Web Crypto, then decrypts the `data` payload.
- On success, it shows the recipient’s name (and email if provided). Errors surface user-friendly messages and allow retry.

## Step-by-Step Walkthrough

1. Open the app (`/`).
2. Add participants using the form. Each submit appends to the in-memory list.
3. Click “Sortear”:
   - The app builds a derangement (giver→receiver mapping).
   - For each pair:
     - Generate a symmetric key and IV using Web Crypto.
     - Encrypt a small JSON payload: `{ receiverName, receiverEmail | null }`.
     - Export the key and encode as base64url.
     - Construct the link `/reveal?data={ciphertext}#key={key}`.
4. Share each link to the corresponding participant.
5. Participant clicks their link:
   - The client reads `?data=` and `#key=` from the URL.
   - Imports the key and decrypts the payload in-browser.
   - Displays the result without contacting any server.

## Error Handling & Edge Cases

- Too few participants: draw is disabled until there are at least two.
- No derangement after retries: shows an error and allows retry.
- Missing/invalid link parts: the reveal screen shows a clear error (missing `data` or `key`, or decryption failure) and provides a retry action.
- Clipboard failures: copy feedback falls back gracefully.

## Requirements & Compatibility

- Requires a modern browser with Web Crypto SubtleCrypto (AES-GCM) support and clipboard APIs for best UX.
- Works fully offline after initial load if assets are cached (no server calls are needed for the core flow).

## How to Run Locally

- Install deps: `npm install`
- Dev server: `npm run dev` then open `http://localhost:3000`
- Build: `npm run build`; Start: `npm start`

## Notes for Agents

- There is no backend or persistence—do not add server calls or storage unless explicitly requested.
- Security relies on sharing the full link only with the intended participant; do not log or persist the `#key` or `?data` values.
- If you extend features (e.g., exclusions, groups, email sending), keep encryption end-to-end and avoid leaking recipients in clear text.

