<#ftl output_format="plainText">
<#setting locale="en_US">
<#setting time_zone="UTC">
<#assign when = event.date?datetime?string("d MMMM yyyy, HH:mm") + " UTC">
<#assign first = ((user.firstName)!"")?trim>
<#assign kinds = {"password": msg("krateoKindPassword"), "otp": msg("krateoKindAuthenticatorApp"), "webauthn": msg("krateoKindSecurityKey"), "webauthn-passwordless": msg("krateoKindSecurityKey"), "recovery-authn-codes": msg("krateoKindRecoveryCodes")}>
<#assign kind = kinds[event.getDetail("credential_type")!"unknown"]!msg("krateoKindOther")>
${msg("krateoNoticeRemoveTitle")}

<#if first?has_content>${msg("krateoGreetingNamed", first)}<#else>${msg("krateoGreeting")}</#if>

${msg("krateoNoticeRemoveBody", kind)}
${msg("krateoNoticeWhen", when, event.ipAddress)}

<#if (user.username)?has_content>${msg("krateoAccount", user.username)}

</#if>${msg("krateoNoticeWarning")}
