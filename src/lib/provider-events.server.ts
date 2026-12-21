import { z } from "zod";

const TOKEN_LIFETIME_MS = 60 * 60 * 1000;
const MAX_TOKEN_LENGTH = 2048;

const tokenPayloadSchema = z.object({
  version: z.literal(1),
  providerId: z.string().trim().min(1).max(200),
  expiresAt: z.number().int().positive(),
  nonce: z.string().uuid(),
}).strict();

export type ProviderEventType = "profile_view" | "call_click";

function encodeBase64Url(value: string | Uint8Array): string {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function decodeBase64Url(value: string): Uint8Array {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function hmacKey(): Promise<CryptoKey> {
  const secret = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!secret) throw new Error("Provider event signing is unavailable.");
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

async function sign(value: string): Promise<string> {
  const signature = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(),
    new TextEncoder().encode(value),
  );
  return encodeBase64Url(new Uint8Array(signature));
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function issueProviderEventToken(providerId: string): Promise<string> {
  const payload = encodeBase64Url(JSON.stringify({
    version: 1,
    providerId,
    expiresAt: Date.now() + TOKEN_LIFETIME_MS,
    nonce: crypto.randomUUID(),
  }));
  return `${payload}.${await sign(payload)}`;
}

export async function attachProviderEventTokens<T extends { id: string }>(
  providers: readonly T[],
): Promise<Array<T & { trackingToken: string }>> {
  return Promise.all(providers.map(async (provider) => ({
    ...provider,
    trackingToken: await issueProviderEventToken(provider.id),
  })));
}

export async function verifyProviderEventToken(
  token: string,
  eventType: ProviderEventType,
): Promise<{ providerId: string; eventHash: string } | null> {
  if (token.length > MAX_TOKEN_LENGTH) return null;
  const [payload, suppliedSignature, extra] = token.split(".");
  if (!payload || !suppliedSignature || extra) return null;

  const expectedSignature = await sign(payload);
  if (suppliedSignature !== expectedSignature) return null;

  try {
    const parsed = tokenPayloadSchema.parse(JSON.parse(new TextDecoder().decode(decodeBase64Url(payload))));
    if (parsed.expiresAt <= Date.now()) return null;
    return {
      providerId: parsed.providerId,
      eventHash: await sha256(`${token}:${eventType}`),
    };
  } catch {
    return null;
  }
}
