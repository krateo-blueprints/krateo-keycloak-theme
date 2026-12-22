<#ftl output_format="plainText">
<#assign first = ((user.firstName)!"")?trim>
${msg("krateoResetTitle")}

<#if first?has_content>${msg("krateoGreetingNamed", first)}<#else>${msg("krateoGreeting")}</#if>

${msg("krateoResetBody")}

${msg("krateoAccount", user.username)}

${msg("krateoResetButton")}: ${link}

${msg("krateoResetExpiry", linkExpirationFormatter(linkExpiration))}

${msg("krateoResetIgnore")}
