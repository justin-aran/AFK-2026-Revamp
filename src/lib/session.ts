import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "afk_organizer";
export const SESSION_SECONDS = 8 * 60 * 60;
const MIN_PASSWORD = 12;

let cached: { password: string; key: Buffer } | undefined;

/** Derived from the password, so changing the password signs everyone out. */
function key(): Buffer | undefined {
  const password = process.env.ORGANIZER_PASSWORD ?? "";
  if (password.length < MIN_PASSWORD) return undefined;
  if (cached?.password !== password) cached = { password, key: derive(password) };
  return cached.key;
}

const derive = (password: string) => scryptSync(password, "afk-organizer-session", 32);
const sign = (secret: Buffer, expires: string) => createHmac("sha256", secret).update(expires).digest();

export const isOrganizerEnabled = () => key() !== undefined;

export function checkPassword(attempt: string): boolean {
  const secret = key();
  return secret !== undefined && timingSafeEqual(derive(attempt), secret);
}

export function createSession(at = Date.now()): string {
  const secret = key();
  if (!secret) throw new Error("ORGANIZER_PASSWORD is not set");
  const expires = String(at + SESSION_SECONDS * 1000);
  return `${expires}.${sign(secret, expires).toString("hex")}`;
}

export function isValidSession(token: string | undefined, at = Date.now()): boolean {
  const secret = key();
  const [expires, signature] = token?.split(".") ?? [];
  if (!secret || !expires || !signature) return false;
  const given = Buffer.from(signature, "hex");
  const expected = sign(secret, expires);
  return given.length === expected.length && timingSafeEqual(given, expected) && Number(expires) > at;
}
