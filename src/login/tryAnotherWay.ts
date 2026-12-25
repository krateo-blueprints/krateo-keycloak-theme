/**
 * The link "Try another way" is shown only when there is another way to choose: the server's flag is set and at least two ways remain
 * once the entry that is not a way to verify (the identity provider redirector) is left out.
 *
 * A list that is missing, empty or in a form this does not know changes nothing: the flag decides, so nobody who has a real second way
 * is left without the link.
 */

const REDIRECTOR_NAME = "identity-provider-redirector-display-name";

type Auth = { showTryAnotherWayLink?: boolean; authenticationSelections?: unknown } | undefined;

export function showTryAnotherWayLink(auth: Auth): boolean {
    if (auth === undefined || !auth.showTryAnotherWayLink) return false;
    const list = auth.authenticationSelections;
    if (!Array.isArray(list) || list.length === 0) return true;
    const names: string[] = [];
    for (const entry of list) {
        const name = typeof entry === "object" && entry !== null ? (entry as { displayName?: unknown }).displayName : undefined;
        if (typeof name !== "string") return true;
        names.push(name);
    }
    return names.filter(name => name !== REDIRECTOR_NAME).length >= 2;
}

/** The entries of the selection page: without the redirector, unless that would leave nothing to choose. */
export function selectableWays<T extends { displayName: string }>(list: T[]): T[] {
    const rest = list.filter(entry => entry.displayName !== REDIRECTOR_NAME);
    return rest.length > 0 ? rest : list;
}
