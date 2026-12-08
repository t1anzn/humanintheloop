import "server-only";
import { EncryptJWT, jwtDecrypt } from "jose";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { config } from "./config";

const SESSION_COOKIE = "hitl_session";
const STATE_COOKIE = "hitl_oauth_state";
const MAX_AGE = 8 * 60 * 60;

export type Session = { login: string; avatarUrl: string; token: string };

function key(): Uint8Array {
  if (!config.sessionSecret) throw new Error("SESSION_SECRET is not set");
  return createHash("sha256").update(config.sessionSecret).digest();
}

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export async function setSession(session: Session) {
  const jwt = await new EncryptJWT({ ...session })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .encrypt(key());
  (await cookies()).set(SESSION_COOKIE, jwt, { ...cookieOptions, maxAge: MAX_AGE });
}

export async function getSession(): Promise<Session | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw || !config.sessionSecret) return null;
  try {
    const { payload } = await jwtDecrypt(raw, key());
    const { login, avatarUrl, token } = payload as Partial<Session>;
    if (typeof login !== "string" || typeof token !== "string") return null;
    return { login, avatarUrl: typeof avatarUrl === "string" ? avatarUrl : "", token };
  } catch {
    return null;
  }
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** CSRF state for the GitHub redirect round trip. */
export async function issueState(): Promise<string> {
  const state = crypto.randomUUID();
  (await cookies()).set(STATE_COOKIE, state, { ...cookieOptions, maxAge: 15 * 60 });
  return state;
}

export async function consumeState(received: string | null): Promise<boolean> {
  const jar = await cookies();
  const expected = jar.get(STATE_COOKIE)?.value;
  jar.delete(STATE_COOKIE);
  return Boolean(expected && received && expected === received);
}
