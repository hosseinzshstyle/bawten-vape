import "server-only";
import {
  createHmac,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import { normalizeDigits } from "@/lib/format";
import { readJson, writeJson } from "@/lib/store";

const SESSION_COOKIE = "bawten_session";
const ADMIN_COOKIE = "bawten_admin";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // ۳۰ روز

export type Account = {
  id: string;
  name: string;
  username: string;
  phone: string;
  passwordHash: string;
  createdAt: string;
};

type AdminRecord = {
  passwordHash: string;
  createdAt: string;
};

type TokenData = { kind: "user" | "admin"; id: string };

let secretPromise: Promise<string> | null = null;

async function getSecret(): Promise<string> {
  if (!secretPromise) {
    secretPromise = (async () => {
      const existing = await readJson<string | null>("secret.txt", null);

      if (existing) {
        return existing;
      }

      const secret = randomBytes(32).toString("hex");
      await writeJson("secret.txt", secret);

      return secret;
    })();
  }

  return secretPromise;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");

  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");

  if (!salt || !hash) {
    return false;
  }

  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");

  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

async function makeToken(data: TokenData): Promise<string> {
  const exp = Date.now() + SESSION_MAX_AGE * 1000;
  const payload = `${data.kind}.${data.id}.${exp}`;

  return `${payload}.${sign(payload, await getSecret())}`;
}

async function readToken(token: string | undefined): Promise<TokenData | null> {
  if (!token) {
    return null;
  }

  const macIndex = token.lastIndexOf(".");

  if (macIndex <= 0) {
    return null;
  }

  const payload = token.slice(0, macIndex);
  const received = Buffer.from(token.slice(macIndex + 1), "hex");
  const expected = Buffer.from(sign(payload, await getSecret()), "hex");

  if (
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    return null;
  }

  const [kind, id, exp] = payload.split(".");

  if (!kind || !id || !exp) {
    return null;
  }

  if (kind !== "user" && kind !== "admin") {
    return null;
  }

  if (!Number.isFinite(Number(exp)) || Number(exp) < Date.now()) {
    return null;
  }

  return { kind, id };
}

async function setSessionCookie(name: string, value: string) {
  (await cookies()).set(name, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

async function getAccounts(): Promise<Account[]> {
  const list = await readJson<Account[]>("users.json", []);

  return Array.isArray(list) ? list : [];
}

/** ایدی کاربر با حروف لاتین کوچک و بدون فاصله نگه داشته می‌شود. */
export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export const USERNAME_PATTERN = /^[a-z0-9_]{3,32}$/;

export async function createAccount(
  rawName: string,
  rawUsername: string,
  rawPhone: string,
  password: string,
): Promise<Account> {
  const name = rawName.trim();
  const username = normalizeUsername(rawUsername);
  const phone = normalizeDigits(rawPhone).replace(/\D/g, "");
  const accounts = await getAccounts();

  if (!USERNAME_PATTERN.test(username)) {
    throw new Error("ایدی باید ۳ تا ۳۲ نویسه و فقط حروف لاتین کوچک، عدد یا _ باشد.");
  }

  if (accounts.some((account) => account.username === username)) {
    throw new Error("این ایدی قبلاً برداشته شده است؛ ایدی دیگری انتخاب کنید.");
  }

  if (accounts.some((account) => account.phone === phone)) {
    throw new Error("این شماره قبلاً ثبت شده است. وارد شوید.");
  }

  const account: Account = {
    id: randomUUID(),
    name,
    username,
    phone,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  accounts.push(account);
  await writeJson("users.json", accounts);

  return account;
}

/** ورود با ایدی؛ شماره‌ی تماس هم پذیرفته می‌شود تا حساب‌های قدیمی‌تر قفل نشوند. */
export async function authenticateAccount(
  rawIdentifier: string,
  password: string,
): Promise<Account | null> {
  const identifier = normalizeUsername(rawIdentifier);
  const digits = normalizeDigits(identifier).replace(/\D/g, "");
  const accounts = await getAccounts();
  const account = accounts.find(
    (item) =>
      (item.username ?? "").toLowerCase() === identifier ||
      (digits.length >= 10 && item.phone === digits),
  );

  if (!account || !verifyPassword(password, account.passwordHash)) {
    return null;
  }

  return account;
}

export async function isAdminConfigured(): Promise<boolean> {
  return Boolean(await readJson<AdminRecord | null>("admin.json", null));
}

export async function setupAdmin(password: string) {
  if (await isAdminConfigured()) {
    throw new Error("رمز مدیریت قبلاً تنظیم شده است.");
  }

  await writeJson("admin.json", {
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  } satisfies AdminRecord);
}

export async function authenticateAdmin(password: string): Promise<boolean> {
  const record = await readJson<AdminRecord | null>("admin.json", null);

  if (!record) {
    return false;
  }

  return verifyPassword(password, record.passwordHash);
}

export async function startUserSession(account: Account) {
  await setSessionCookie(SESSION_COOKIE, await makeToken({ kind: "user", id: account.id }));
}

export async function endUserSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function getSessionAccount(): Promise<Account | null> {
  const data = await readToken((await cookies()).get(SESSION_COOKIE)?.value);

  if (!data || data.kind !== "user") {
    return null;
  }

  const accounts = await getAccounts();

  return accounts.find((account) => account.id === data.id) ?? null;
}

export async function startAdminSession() {
  await setSessionCookie(ADMIN_COOKIE, await makeToken({ kind: "admin", id: "-" }));
}

export async function endAdminSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const data = await readToken((await cookies()).get(ADMIN_COOKIE)?.value);

  return data?.kind === "admin";
}
