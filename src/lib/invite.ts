import { randomInt } from "node:crypto";

// No 0/O, 1/I/L: codes get read aloud across a poker table.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** An 8-character invite code such as "K7M29XQP". */
export function generateInviteCode(): string {
  let code = "";
  for (let i = 0; i < 8; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return code;
}

/** Accepts "k7m2-9xqp", " K7M2 9XQP " and similar. */
export function normaliseInviteCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Shown with a dash for readability: "K7M2-9XQP". */
export function displayInviteCode(code: string): string {
  return code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}
