<#import "template.ftl" as layout>
<#-- event.date is the server's time as a Date: it is shown in a fixed form with its zone, so it cannot be misread. -->
<#setting locale="en_US">
<#setting time_zone="UTC">
<#assign when = event.date?datetime?string("d MMMM yyyy, HH:mm") + " UTC">
<#assign first = ((user.firstName)!"")?trim>
<#assign kinds = {"password": msg("krateoKindPassword"), "otp": msg("krateoKindAuthenticatorApp"), "webauthn": msg("krateoKindSecurityKey"), "webauthn-passwordless": msg("krateoKindSecurityKey"), "recovery-authn-codes": msg("krateoKindRecoveryCodes")}>
<#assign kind = kinds[event.getDetail("credential_type")!"unknown"]!msg("krateoKindOther")>
<@layout.emailLayout>
<@layout.title text=msg("krateoNoticeUpdateTitle")/>
<@layout.paragraph bottom=12><#if first?has_content>${msg("krateoGreetingNamed", first)}<#else>${msg("krateoGreeting")}</#if></@layout.paragraph>
<@layout.paragraph bottom=12>${msg("krateoNoticeUpdateBody", kind)}</@layout.paragraph>
<@layout.paragraph bottom=12>${msg("krateoNoticeWhen", when, event.ipAddress)}</@layout.paragraph>
<@layout.account/>
<@layout.paragraph><strong data-krateo-email="warning" style="font-weight: 600;">${msg("krateoNoticeWarning")}</strong></@layout.paragraph>
</@layout.emailLayout>
