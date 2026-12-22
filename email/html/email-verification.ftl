<#import "template.ftl" as layout>
<@layout.emailLayout>
<@layout.title text=msg("krateoVerifyTitle")/>
<@layout.paragraph bottom=12>${msg("krateoGreeting")}</@layout.paragraph>
<@layout.paragraph>${msg("krateoVerifyBody")}</@layout.paragraph>
<@layout.account/>
<@layout.button href=link label=msg("krateoVerifyButton")/>
<@layout.note>${msg("krateoVerifyExpiry", linkExpirationFormatter(linkExpiration))}</@layout.note>
<@layout.footnote>${msg("krateoVerifyIgnore")}</@layout.footnote>
</@layout.emailLayout>
