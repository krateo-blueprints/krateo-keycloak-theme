import logoUrl from "../../generated/logo_big.svg";
import type { I18n } from "../i18n";

export const LOGO_ALT = "Krateo | PlatformOps";

/** The 64px brand gradient band carrying the logo (the portal's BrandBand). */
export function BrandBand() {
    return (
        <div className="krateo-band" data-krateo="band">
            <img alt={LOGO_ALT} src={logoUrl} />
        </div>
    );
}

/** "to Krateo PlatformOps", then the installation's name when the install sets one (the portal's InstallationLine). */
export function InstallationLine(props: { i18n: I18n; installationName: string | undefined }) {
    const { i18n, installationName } = props;
    return (
        <p className="krateo-to" data-krateo="installation-line">
            {i18n.msg("krateoToProduct")}
            {installationName !== undefined && (
                <>
                    {" "}
                    · <span className="krateo-installation">{installationName}</span>
                </>
            )}
        </p>
    );
}
