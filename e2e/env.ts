/** Where the Keycloak under test and the SMTP sink are (the CI job starts both). */
export const KC = process.env.KC_URL ?? "http://localhost:8080";
export const KC_MANAGEMENT = process.env.KC_MANAGEMENT_URL ?? "http://localhost:9000";
export const MAILPIT = process.env.MAILPIT_URL ?? "http://localhost:8025";
export const REALM = "e2e";
export const ADMIN = { username: process.env.KC_ADMIN ?? "admin", password: process.env.KC_ADMIN_PASSWORD ?? "admin-e2e" };
export const CALLBACK = "http://localhost:3000/cb";
