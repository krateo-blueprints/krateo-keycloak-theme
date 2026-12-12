/**
 * The installation's name: the realm's display name, which the realm chart sets per install. It is shown only when
 * it is set and says something the realm's own name does not; a blank one, or one equal to the realm name ignoring case, is no name.
 */
export function installationNameOf(realm: { name: string; displayName?: string | null }): string | undefined {
    const name = realm.displayName?.trim();
    // Case-insensitive, as the email templates do: Keycloak shows "Krateo" for a realm "krateo" with no display
    // name, and a display name that only re-capitalises the realm's name says nothing more.
    return name === undefined || name === "" || name.toLowerCase() === realm.name.toLowerCase() ? undefined : name;
}
