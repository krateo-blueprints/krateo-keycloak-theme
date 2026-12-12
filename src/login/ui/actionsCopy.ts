/** The plain-English phrase for a required action; any other alias takes Keycloak's own label. */
export const friendlyActionKeys = {
    VERIFY_EMAIL: "krateoActionVerifyEmail",
    UPDATE_PASSWORD: "krateoActionUpdatePassword",
    CONFIGURE_TOTP: "krateoActionConfigureTotp",
    UPDATE_PROFILE: "krateoActionUpdateProfile"
} as const;

type Messages = {
    /** a message of this theme, by key */
    msgStr: (key: never, ...args: string[]) => string;
    advancedMsgStr: (key: string, ...args: string[]) => string;
};

/** "a", "a and b", "a, b and c" */
export function joinWithAnd(items: string[], and: string): string {
    if (items.length <= 1) return items.join("");
    return `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`;
}

/** The sentence after "Next: " for the actions a link asks for. */
export function actionsSentence(requiredActions: string[], { msgStr, advancedMsgStr }: Messages): string {
    const phrases = requiredActions.map(alias =>
        alias in friendlyActionKeys
            ? msgStr(friendlyActionKeys[alias as keyof typeof friendlyActionKeys] as never)
            : advancedMsgStr(`requiredAction.${alias}`)
    );
    return joinWithAnd(phrases, msgStr("krateoActionsAnd" as never));
}
