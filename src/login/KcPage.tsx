import { Suspense, lazy } from "react";
import type { ClassKey } from "keycloakify/login";
import DefaultPage from "keycloakify/login/DefaultPage";

import "./fonts";
import "../generated/tokens.css";
import "./theme.css";
import type { KcContext } from "./KcContext";
import { useI18n } from "./i18n";
import Template from "./Template";
import { ThemeProvider } from "./ui/ThemeProvider";

const UserProfileFormFields = lazy(() => import("keycloakify/login/UserProfileFormFields"));
const Login = lazy(() => import("./pages/Login"));
const LoginOtp = lazy(() => import("./pages/LoginOtp"));
const LoginUpdatePassword = lazy(() => import("./pages/LoginUpdatePassword"));
const LogoutConfirm = lazy(() => import("./pages/LogoutConfirm"));
const LoginResetPassword = lazy(() => import("./pages/LoginResetPassword"));
const Error = lazy(() => import("./pages/Error"));
const Info = lazy(() => import("./pages/Info"));
const LoginVerifyEmail = lazy(() => import("./pages/LoginVerifyEmail"));

export default function KcPage(props: { kcContext: KcContext }) {
    const { kcContext } = props;
    const { i18n } = useI18n({ kcContext });

    // The pages this theme draws itself use none of Keycloak's PatternFly CSS. Every other page is
    // Keycloakify's DefaultPage, which does, inside the same Krateo frame.
    const own = { kcContext, i18n, classes, Template, doUseDefaultCss: false } as const;

    return (
        <ThemeProvider>
            <Suspense>
                {(() => {
                    switch (kcContext.pageId) {
                        case "login.ftl":
                            return <Login {...own} kcContext={kcContext} />;
                        case "login-otp.ftl":
                            return <LoginOtp {...own} kcContext={kcContext} />;
                        case "login-update-password.ftl":
                            return <LoginUpdatePassword {...own} kcContext={kcContext} />;
                        case "logout-confirm.ftl":
                            return <LogoutConfirm {...own} kcContext={kcContext} />;
                        case "login-reset-password.ftl":
                            return <LoginResetPassword {...own} kcContext={kcContext} />;
                        case "error.ftl":
                            return <Error {...own} kcContext={kcContext} />;
                        case "info.ftl":
                            return <Info {...own} kcContext={kcContext} />;
                        case "login-verify-email.ftl":
                            return <LoginVerifyEmail {...own} kcContext={kcContext} />;
                        default:
                            return (
                                <DefaultPage
                                    kcContext={kcContext}
                                    i18n={i18n}
                                    classes={classes}
                                    Template={Template}
                                    doUseDefaultCss={true}
                                    UserProfileFormFields={UserProfileFormFields}
                                    doMakeUserConfirmPassword={true}
                                />
                            );
                    }
                })()}
            </Suspense>
        </ThemeProvider>
    );
}

const classes = {} satisfies { [key in ClassKey]?: string };
