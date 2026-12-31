/**
 * The address of the installation's privacy notice, from the realm attribute `krateoPrivacyNotice` (keycloakify/privacy-notice.ftl hands it to the
 * pages). The realm chart writes it as JSON: {"default": "en", "urls": {"en": "https://…", "it": "https://…"}}.
 *
 * The page's language decides, then the language without its region ("pt" for "pt-BR"), then the default. Whatever is missing, not in this form or
 * not an https address is no address: the page then shows no link.
 */
export function privacyNoticeUrl(attribute: unknown, language: string): string | undefined {
    if (typeof attribute !== "string") return undefined;
    let notice: unknown;
    try {
        notice = JSON.parse(attribute);
    } catch {
        return undefined;
    }
    if (!isObject(notice) || !isObject(notice.urls)) return undefined;
    const urls = new Map(Object.entries(notice.urls));
    for (const tag of [language, language.split("-")[0], notice.default]) {
        const url = httpsUrl(typeof tag === "string" ? urls.get(tag) : undefined);
        if (url !== undefined) return url;
    }
    return undefined;
}

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

/** The address as the browser reads it, so what is checked is what the link opens. */
function httpsUrl(value: unknown): string | undefined {
    if (typeof value !== "string" || !URL.canParse(value)) return undefined;
    const url = new URL(value);
    return url.protocol === "https:" && url.username === "" && url.password === "" ? url.href : undefined;
}
