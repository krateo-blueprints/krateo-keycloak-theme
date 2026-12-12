<#ftl output_format="plainText">
<#assign requiredActionsText><#if requiredActions??><#list requiredActions><#items as reqActionItem>${msg("requiredAction.${reqActionItem}")}<#sep>, </#sep></#items></#list></#if></#assign>
<#assign actions = requiredActions![]>
<#assign verify = actions?seq_contains("VERIFY_EMAIL")>
<#assign setPassword = actions?seq_contains("UPDATE_PASSWORD")>
<#assign variant = (verify && setPassword)?then("Both", verify?then("Verify", setPassword?then("Password", "Other")))>
<#assign first = ((user.firstName)!"")?trim>
<#assign installation = (properties.KRATEO_INSTALLATION_NAME!"")?trim>
<#assign who = installation?has_content?then(installation, realmName)>
<#if variant == "Other">${msg("krateoActionsOtherTitle")}<#else>${msg("krateoActionsApprovedTitle")}</#if>

<#if first?has_content>${msg("krateoGreetingNamed", first)}<#else>${msg("krateoGreeting")}</#if>

<#if variant == "Other">${msg("krateoActionsOtherBody", who, requiredActionsText)}<#else>${msg("krateoActions${variant}Body", who)}</#if>

${msg("krateoActions${variant}Button")}: ${link}

${msg("krateoExpiresIn", linkExpirationFormatter(linkExpiration))}<#if variant != "Other"> ${msg("krateoYourUsername", user.username)}</#if>

<#if variant == "Other">${msg("krateoActionsOtherIgnore")}<#else>${msg("krateoActionsIgnore")}</#if>
