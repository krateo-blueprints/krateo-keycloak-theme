import assert from "node:assert/strict";
import { test } from "node:test";

import { totp } from "../e2e/totp";

test("TOTP matches the RFC 6238 SHA-1 vectors (8 digits, then the 6-digit tail)", () => {
    const secret = "12345678901234567890";
    assert.equal(totp(secret, 59_000, 8), "94287082");
    assert.equal(totp(secret, 1_111_111_109_000, 8), "07081804");
    assert.equal(totp(secret, 59_000, 6), "287082");
});
