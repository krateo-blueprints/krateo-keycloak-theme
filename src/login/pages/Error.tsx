import { Button } from "antd";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";

/**
 * error.ftl. One of its messages is no error of anybody's: a sign-in page that was left open is used after the sign-in went on in another tab.
 * That one is shown as an expired page with a way to start again, not under "We are sorry".
 */
export default function Error(props: PageProps<Extract<KcContext, { pageId: "error.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { message, client, skipLink } = kcContext;
    const { msg, msgStr } = i18n;
    const stale = message.summary === msgStr("cookieNotFoundMessage");

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={false}
            headerNode={msg(stale ? "krateoExpiredTitle" : "errorTitle")}
        >
            <div id="kc-error-message">
                <p className="krateo-text" dangerouslySetInnerHTML={{ __html: kcSanitize(message.summary) }} />
                {stale && !!client?.baseUrl && (
                    <Button type="primary" block id="backToApplication" href={client.baseUrl}>
                        {msgStr("krateoExpiredRestart")}
                    </Button>
                )}
                {!stale && !skipLink && !!client?.baseUrl && (
                    <p className="krateo-small">
                        <a className="krateo-link" id="backToApplication" href={client.baseUrl}>
                            {msg("backToApplication")}
                        </a>
                    </p>
                )}
            </div>
        </Template>
    );
}
