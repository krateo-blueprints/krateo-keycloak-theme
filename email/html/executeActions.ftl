<#import "template.ftl" as layout>
<#outputformat "plainText">
<#assign requiredActionsText><#if requiredActions??><#list requiredActions><#items as reqActionItem>${msg("requiredAction.${reqActionItem}")}<#sep>, </#sep></#items></#list></#if></#assign>
</#outputformat>
<#assign actions = requiredActions![]>
<#assign verify = actions?seq_contains("VERIFY_EMAIL")>
<#assign setPassword = actions?seq_contains("UPDATE_PASSWORD")>
<#-- An authenticator app to set up as well: one added sentence, and the button says it is the whole set-up. -->
<#assign totp = actions?seq_contains("CONFIGURE_TOTP") && (verify || setPassword)>
<#assign variant = (verify && setPassword)?then("Both", verify?then("Verify", setPassword?then("Password", "Other")))>
<#assign first = ((user.firstName)!"")?trim>
<#assign who = layout.installation?has_content?then(layout.installation, "Krateo PlatformOps")>
<@layout.emailLayout>
<#if variant == "Other">
<@layout.title text=msg("krateoActionsOtherTitle")/>
<#else>
<@layout.title text=msg("krateoActionsTitle")/>
</#if>
<@layout.paragraph bottom=12><#if first?has_content>${msg("krateoGreetingNamed", first)}<#else>${msg("krateoGreeting")}</#if></@layout.paragraph>
<@layout.paragraph><#if variant == "Other">${msg("krateoActionsOtherBody", who, requiredActionsText)}<#else><#assign parts = msg("krateoActions${variant}Body", "@@who@@")?split("@@who@@")>${parts[0]}<#if layout.installation?has_content><@layout.chip text=who/><#else>${who}</#if>${(parts[1])!""}<#if totp> ${msg("krateoActionsTotpExtra")}</#if></#if></@layout.paragraph>
<@layout.account/>
<@layout.button href=link label=msg(totp?then("krateoActionsSetupButton", "krateoActions${variant}Button"))/>
<@layout.note>${msg("krateoExpiresIn", linkExpirationFormatter(linkExpiration))}</@layout.note>
<@layout.footnote><#if variant == "Other">${msg("krateoActionsOtherIgnore")}<#else>${msg("krateoActionsIgnore")}</#if></@layout.footnote>
</@layout.emailLayout>
