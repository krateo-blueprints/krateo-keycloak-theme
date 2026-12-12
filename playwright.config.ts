import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "e2e",
    testMatch: "*.spec.ts",
    globalSetup: "./e2e/global-setup.ts",
    // One Keycloak, one realm, flows that depend on each other's mail: serial, one worker.
    workers: 1,
    fullyParallel: false,
    retries: 0,
    timeout: 60_000,
    expect: { timeout: 15_000 },
    reporter: [["list"], ["html", { open: "never" }]],
    use: {
        // The portal's popup is 520x680; every page is also drawn at 1280x800 (e2e/helpers.ts).
        viewport: { width: 1280, height: 800 },
        trace: "retain-on-failure",
        screenshot: "only-on-failure"
    },
    projects: [{ name: "chromium", use: { browserName: "chromium" } }]
});
