/**
 * The installation's name: the realm's display name, which the realm chart sets per install. It is shown only when
 * it is set and says something the realm's own name does not; a blank one, or one equal to the realm name, is no name.
 */
export function installationNameOf(realm: { name: string; displayName?: string | null }): string | undefined {
    const name = realm.displayName?.trim();
    return name === undefined || name === "" || name === realm.name ? undefined : name;
}
