<#ftl output_format="plainText">
<#assign first = ((user.firstName)!"")?trim>
${msg("krateoLinkMailTitle")}

<#if first?has_content>${msg("krateoGreetingNamed", first)}<#else>${msg("krateoGreeting")}</#if>

${msg("krateoLinkMailBody", identityProviderDisplayName)}

<#if (user.username)?has_content>${msg("krateoAccount", user.username)}

</#if>${msg("krateoLinkMailButton")}: ${link}

${msg("krateoExpiresIn", linkExpirationFormatter(linkExpiration))}

${msg("krateoLinkMailIgnore")}
