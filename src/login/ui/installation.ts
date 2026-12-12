/** The installation name from the KRATEO_INSTALLATION_NAME environment variable; unset or blank is no name. */
export function installationNameOf(properties: Record<string, string | undefined>): string | undefined {
    const name = properties.KRATEO_INSTALLATION_NAME?.trim();
    return name === undefined || name === "" ? undefined : name;
}
