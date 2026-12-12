import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import { KcPage } from "./kc.gen";

// `npm run dev`, then open /?page=login.ftl (any pageId), and optionally &overrides=<url-encoded JSON>.
// Behind import.meta.env.DEV, so the production bundle carries none of it.
if (import.meta.env.DEV && !window.kcContext) {
    const params = new URLSearchParams(window.location.search);
    const pageId = params.get("page");
    if (pageId !== null) {
        const { getKcContextMock } = await import("./login/KcPageStory");
        window.kcContext = getKcContextMock({
            pageId: pageId as never,
            overrides: JSON.parse(params.get("overrides") ?? "{}")
        });
    }
}

createRoot(document.getElementById("root")!).render(
    <StrictMode>{!window.kcContext ? <h1>No Keycloak Context</h1> : <KcPage kcContext={window.kcContext} />}</StrictMode>
);
