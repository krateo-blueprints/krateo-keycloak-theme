<#import "template.ftl" as layout>
<#assign first = ((user.firstName)!"")?trim>
<@layout.emailLayout>
<@layout.title text=msg("krateoLinkMailTitle")/>
<@layout.paragraph bottom=12><#if first?has_content>${msg("krateoGreetingNamed", first)}<#else>${msg("krateoGreeting")}</#if></@layout.paragraph>
<@layout.paragraph bottom=12>${msg("krateoLinkMailBody", identityProviderDisplayName)}</@layout.paragraph>
<@layout.account/>
<@layout.button href=link label=msg("krateoLinkMailButton")/>
<@layout.note>${msg("krateoExpiresIn", linkExpirationFormatter(linkExpiration))}</@layout.note>
<@layout.footnote>${msg("krateoLinkMailIgnore")}</@layout.footnote>
</@layout.emailLayout>
