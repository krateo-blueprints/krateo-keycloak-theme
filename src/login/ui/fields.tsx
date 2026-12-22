import { type ReactNode, useState } from "react";
import { Button, Input } from "antd";
import { EyeInvisibleOutlined, EyeOutlined } from "@ant-design/icons";
import type { InputProps } from "antd";
import { kcSanitize } from "keycloakify/lib/kcSanitize";

import type { I18n } from "../i18n";

/** A label over a control, with Keycloak's error for the field under it. */
export function Field(props: { id: string; label: ReactNode; error?: string; tight?: boolean; children: ReactNode }) {
    const { id, label, error, tight = false, children } = props;
    return (
        <div className={tight ? "krateo-field krateo-field--tight" : "krateo-field"}>
            <label htmlFor={id}>{label}</label>
            {children}
            {error !== undefined && error !== "" && (
                <span id={`${id}-error`} className="krateo-field-error" aria-live="polite" dangerouslySetInnerHTML={{ __html: kcSanitize(error) }} />
            )}
        </div>
    );
}

export function TextInput(props: InputProps & { invalid?: boolean }) {
    const { invalid = false, ...rest } = props;
    return <Input {...rest} status={invalid ? "error" : undefined} aria-invalid={invalid} />;
}

export function PasswordInput(props: InputProps & { i18n: I18n; invalid?: boolean }) {
    const { i18n, invalid = false, ...rest } = props;
    return (
        <Input.Password
            {...rest}
            status={invalid ? "error" : undefined}
            aria-invalid={invalid}
            iconRender={visible =>
                visible ? <EyeOutlined aria-label={i18n.msgStr("hidePassword")} /> : <EyeInvisibleOutlined aria-label={i18n.msgStr("showPassword")} />
            }
        />
    );
}

/** The primary submit: full width, 32px. `loading` stops a second press without dropping the button's own name and value from the post. */
export function SubmitButton(props: { label: string; id?: string; name?: string; value?: string; loading?: boolean; disabled?: boolean }) {
    const { label, id, name, value, loading, disabled } = props;
    return (
        <Button type="primary" htmlType="submit" block id={id} name={name} value={value} loading={loading} disabled={disabled}>
            {label}
        </Button>
    );
}

/** For a form's onSubmit: `submitting` feeds the submit button's `loading`. */
export function useSubmitting() {
    const [submitting, setSubmitting] = useState(false);
    return { submitting, onSubmit: () => setSubmitting(true) };
}

/** The secondary button of a form: full width, 32px, under the primary one. `name` and `value` post with the form (Keycloak's "cancel-aia"). */
export function SecondaryButton(props: {
    label: string;
    id?: string;
    name?: string;
    value?: string;
    htmlType?: "submit" | "button";
    onClick?: () => void;
}) {
    const { label, id, name, value, htmlType = "submit", onClick } = props;
    return (
        <Button htmlType={htmlType} block id={id} name={name} value={value} onClick={onClick} style={{ marginTop: 8 }}>
            {label}
        </Button>
    );
}

/** The primary button of a destructive step (removing a factor): same size and place as the primary submit, in the error colour. */
export function DangerButton(props: { label: string; id?: string; name?: string; value?: string }) {
    const { label, id, name, value } = props;
    return (
        <Button type="primary" danger htmlType="submit" block id={id} name={name} value={value}>
            {label}
        </Button>
    );
}

/** The primary button that is not a submit: it starts a browser step (the security key ceremony) or posts a form by script. */
export function ActionButton(props: { label: string; id: string; onClick?: () => void }) {
    const { label, id, onClick } = props;
    return (
        <Button type="primary" htmlType="button" block id={id} onClick={onClick}>
            {label}
        </Button>
    );
}
