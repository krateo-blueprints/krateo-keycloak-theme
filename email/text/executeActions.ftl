<#ftl output_format="plainText">
<#assign requiredActionsText><#if requiredActions??><#list requiredActions><#items as reqActionItem>${msg("requiredAction.${reqActionItem}")}<#sep>, </#sep></#items></#list></#if></#assign>
<#assign actions = requiredActions![]>
<#assign verify = actions?seq_contains("VERIFY_EMAIL")>
<#assign setPassword = actions?seq_contains("UPDATE_PASSWORD")>
<#-- An authenticator app to set up as well: one added sentence, and the button says it is the whole set-up. -->
<#assign totp = actions?seq_contains("CONFIGURE_TOTP") && (verify || setPassword)>
<#assign variant = (verify && setPassword)?then("Both", verify?then("Verify", setPassword?then("Password", "Other")))>
<#assign first = ((user.firstName)!"")?trim>
<#assign installation = "">
<#if url??>
  <#assign rawRealm = url.loginUrl?replace(".*/realms/([^/]+)/.*", "$1", "r")>
  <#assign shownRealm = (realmName!"")?trim>
  <#if shownRealm?has_content && shownRealm != rawRealm && shownRealm != rawRealm?cap_first>
    <#assign installation = shownRealm>
  </#if>
</#if>
<#assign who = installation?has_content?then(installation, "Krateo PlatformOps")>
<#if variant == "Other">${msg("krateoActionsOtherTitle")}<#else>${msg("krateoActionsTitle")}</#if>

<#if first?has_content>${msg("krateoGreetingNamed", first)}<#else>${msg("krateoGreeting")}</#if>

<#if variant == "Other">${msg("krateoActionsOtherBody", who, requiredActionsText)}<#else>${msg("krateoActions${variant}Body", who)}<#if totp> ${msg("krateoActionsTotpExtra")}</#if></#if>

${msg("krateoAccount", user.username)}

${msg(totp?then("krateoActionsSetupButton", "krateoActions${variant}Button"))}: ${link}

${msg("krateoExpiresIn", linkExpirationFormatter(linkExpiration))}

<#if variant == "Other">${msg("krateoActionsOtherIgnore")}<#else>${msg("krateoActionsIgnore")}</#if>
