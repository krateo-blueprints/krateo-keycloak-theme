import { useEffect } from "react";
import { Alert } from "antd";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { TemplateProps } from "keycloakify/login/TemplateProps";
import { useInitialize } from "keycloakify/login/Template.useInitialize";

import faviconUrl from "../generated/favicon.svg";
import type { I18n } from "./i18n";
import type { KcContext } from "./KcContext";
import { BrandBand, InstallationLine } from "./ui/Brand";
import { installationNameOf } from "./ui/installation";
import { PopupCancel } from "./ui/PopupCancel";

const signInPages: ReadonlySet<string> = new Set(["login.ftl", "register.ftl", "login-reset-password.ftl"]);

/** A line of next steps under a standard page whose own text leaves a person with nothing to do (a key that is not at hand, a set-up that cannot be done now). */
const hints = {
    "webauthn-authenticate.ftl": "krateoKeyHintAuthenticate",
    "webauthn-register.ftl": "krateoKeyHintRegister",
    "login-config-totp.ftl": "krateoTotpHint"
} as const;

const alertTypes = { success: "success", warning: "warning", error: "error", info: "info" } as const;

/**
 * The Krateo frame every login page sits in: the sign-in card of the portal (band, heading, the
 * "to Krateo PlatformOps" line), then the page's own content.
 */
export default function Template(props: TemplateProps<KcContext, I18n>) {
    const {
        displayInfo = false,
        displayMessage = true,
        displayRequiredFields = false,
        headerNode,
        socialProvidersNode = null,
        infoNode = null,
        documentTitle,
        kcContext,
        i18n,
        doUseDefaultCss,
        children
    } = props;

    const { msg, msgStr, enabledLanguages } = i18n;
    const { realm, auth, url, message, isAppInitiatedAction } = kcContext;

    useEffect(() => {
        document.title = documentTitle ?? msgStr("loginTitle", realm.displayName || realm.name);

        let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
        if (link === null) {
            link = document.createElement("link");
            link.rel = "icon";
            document.head.appendChild(link);
        }
        link.type = "image/svg+xml";
        link.href = faviconUrl;
        // Once, on mount: the title is set when the page is drawn, as Keycloak's own template does.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const { isReadyToRender } = useInitialize({ kcContext, doUseDefaultCss });
    if (!isReadyToRender) {
        return null;
    }

    // The one-time-code page is the portal's step-up popup as well: the approved design has no username row
    // and no "restart login" there, so it is left out of that page.
    // "to Krateo PlatformOps" belongs to the sign-in type of page only.
    const showProductLine = signInPages.has(kcContext.pageId);

    const showAttemptedUsername = auth !== undefined && auth.showUsername && !auth.showResetCredentials && kcContext.pageId !== "login-otp.ftl";

    return (
        <div className="krateo-page" data-krateo-theme="krateo" data-krateo-page={kcContext.pageId}>
            <div className="krateo-card" data-krateo="card">
                <BrandBand />
                <div className="krateo-body" id="kc-content">
                    {/* App-initiated actions should not see warning messages about the need to complete the action during login. */}
                    {displayMessage && message !== undefined && (message.type !== "warning" || !isAppInitiatedAction) && (
                        <Alert
                            className="krateo-banner"
                            data-krateo="alert"
                            data-krateo-alert-type={message.type}
                            role={message.type === "error" ? "alert" : undefined}
                            type={alertTypes[message.type]}
                            showIcon
                            title={<span dangerouslySetInnerHTML={{ __html: kcSanitize(message.summary) }} />}
                        />
                    )}
                    {kcContext.pageId === "login-otp.ftl" && <p className="krateo-eyebrow">{msg("krateoOtpStep")}</p>}
                    <h1 className={showProductLine ? "krateo-title" : "krateo-title krateo-title--alone"} id="kc-page-title">
                        {headerNode}
                    </h1>
                    {showProductLine && <InstallationLine i18n={i18n} installationName={installationNameOf(realm)} />}
                    {displayRequiredFields && (
                        <p className="krateo-small krateo-small--start">
                            <span aria-hidden="true">* </span>
                            {msg("requiredFields")}
                        </p>
                    )}
                    {showAttemptedUsername && (
                        <div className="krateo-attempted" id="kc-username">
                            <span id="kc-attempted-username">{auth.attemptedUsername}</span>
                            <a className="krateo-link" id="reset-login" href={url.loginRestartFlowUrl}>
                                {msg("restartLoginTooltip")}
                            </a>
                        </div>
                    )}
                    <div id="kc-content-wrapper">
                        {children}
                        {kcContext.pageId in hints && (
                            <p className="krateo-small krateo-small--start" data-krateo="hint">
                                {msg(hints[kcContext.pageId as keyof typeof hints])}
                            </p>
                        )}
                        {auth !== undefined && auth.showTryAnotherWayLink && (
                            <form id="kc-select-try-another-way-form" action={url.loginAction} method="post">
                                <input type="hidden" name="tryAnotherWay" value="on" />
                                <p className="krateo-small">
                                    <a
                                        className="krateo-link"
                                        href="#"
                                        id="try-another-way"
                                        onClick={event => {
                                            (document.forms["kc-select-try-another-way-form" as never] as HTMLFormElement).requestSubmit();
                                            event.preventDefault();
                                            return false;
                                        }}
                                    >
                                        {msg("doTryAnotherWay")}
                                    </a>
                                </p>
                            </form>
                        )}
                        {socialProvidersNode}
                        {displayInfo && (
                            <div className="krateo-small" id="kc-info">
                                <div id="kc-info-wrapper">{infoNode}</div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {kcContext.pageId === "login-otp.ftl" && <PopupCancel i18n={i18n} />}
            {enabledLanguages.length > 1 && (
                <nav className="krateo-locales" id="kc-locale" aria-label={msgStr("languages")}>
                    {enabledLanguages.map(({ languageTag, label, href }) => (
                        <a className="krateo-link" key={languageTag} href={href} lang={languageTag}>
                            {label}
                        </a>
                    ))}
                </nav>
            )}
        </div>
    );
}
