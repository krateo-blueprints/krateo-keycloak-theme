import { createHmac } from "node:crypto";

/** RFC 6238 TOTP (HMAC-SHA1) over the raw secret bytes, as Keycloak computes it for an OTP credential. */
export function totp(secret: string, nowMs = Date.now(), digits = 6, periodSeconds = 30): string {
    const counter = Math.floor(nowMs / 1000 / periodSeconds);
    const message = Buffer.alloc(8);
    message.writeBigUInt64BE(BigInt(counter));
    const hmac = createHmac("sha1", Buffer.from(secret, "utf8")).update(message).digest();
    const offset = hmac[hmac.length - 1]! & 0x0f;
    const binary = ((hmac[offset]! & 0x7f) << 24) | (hmac[offset + 1]! << 16) | (hmac[offset + 2]! << 8) | hmac[offset + 3]!;
    return String(binary % 10 ** digits).padStart(digits, "0");
}
