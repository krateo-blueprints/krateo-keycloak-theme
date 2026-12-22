<#import "template.ftl" as layout>
<#assign first = ((user.firstName)!"")?trim>
<@layout.emailLayout>
<@layout.title text=msg("krateoResetTitle")/>
<@layout.paragraph bottom=12><#if first?has_content>${msg("krateoGreetingNamed", first)}<#else>${msg("krateoGreeting")}</#if></@layout.paragraph>
<@layout.paragraph>${msg("krateoResetBody")}</@layout.paragraph>
<@layout.account/>
<@layout.button href=link label=msg("krateoResetButton")/>
<@layout.note>${msg("krateoResetExpiry", linkExpirationFormatter(linkExpiration))}</@layout.note>
<@layout.footnote>${msg("krateoResetIgnore")}</@layout.footnote>
</@layout.emailLayout>
