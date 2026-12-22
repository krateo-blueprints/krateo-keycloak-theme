<#ftl output_format="plainText">
${msg("krateoVerifyTitle")}

${msg("krateoGreeting")}

${msg("krateoVerifyBody")}

<#if (user.username)?has_content>${msg("krateoAccount", user.username)}

</#if>${msg("krateoVerifyButton")}: ${link}

${msg("krateoVerifyExpiry", linkExpirationFormatter(linkExpiration))}

${msg("krateoVerifyIgnore")}
