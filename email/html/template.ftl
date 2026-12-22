<#-- The Krateo email frame: the brand band carrying the logo, then a card. Light only, and every style
     is inline and literal (mail clients drop <style> blocks and custom properties). The values come
     from the portal's tokens at build time (scripts/gen.ts fills the {{ }} holes). Table layout, because
     mail clients do not lay out flex. -->
<#-- The installation's name is the realm's display name (the email data model has no realm object, only realmName: the
     display name, or the capitalised realm name when none is set; the realm's own name is in url.loginUrl). It is a name
     only when it says something the realm's name does not. -->
<#assign installation = "">
<#if url??>
  <#assign rawRealm = url.loginUrl?replace(".*/realms/([^/]+)/.*", "$1", "r")>
  <#assign shownRealm = (realmName!"")?trim>
  <#if shownRealm?has_content && shownRealm != rawRealm && shownRealm != rawRealm?cap_first>
    <#assign installation = shownRealm>
  </#if>
</#if>

<#macro chip text>
<span style="font-family: {{typography.mono}}; font-size: 13px; padding: 2px 6px; border-radius: {{radius.md}}px; background: {{palette.lightgray}}; border: 1px solid {{palette.line}}; white-space: nowrap;">${text}</span>
</#macro>

<#macro title text>
<h1 style="margin: 0 0 16px; font-family: {{typography.display}}; font-size: {{text.h3}}; line-height: 1.2; font-weight: {{typography.weight.bolder}}; letter-spacing: -0.01em; color: {{palette.text}};">${text}</h1>
</#macro>

<#-- The account the mail is about: "Account: <username>". The username is a person's own text, so it is escaped by the
     HTML output format, and it may be long: it breaks anywhere rather than push the card wider than a phone. -->
<#macro account>
<#if (user.username)?has_content>
<p data-krateo-email="account" style="margin: 0 0 24px; font-size: {{text.body}}; line-height: 24px; color: {{palette.text}};"><#assign parts = msg("krateoAccount", "@@user@@")?split("@@user@@")>${parts[0]}<strong data-krateo-email="username" style="font-weight: 600; word-break: break-all; overflow-wrap: anywhere;">${user.username}</strong>${(parts[1])!""}</p>
</#if>
</#macro>

<#macro paragraph bottom=24>
<p style="margin: 0 0 ${bottom}px; font-size: {{text.body}}; line-height: 24px; color: {{palette.text}};"><#nested></p>
</#macro>

<#macro button href label>
<a href="${href}" data-krateo-email="button" style="display: inline-block; padding: 6px 20px; border-radius: {{radius.md}}px; background: {{palette.primary}}; color: {{derived.onPrimary}}; text-decoration: none; font-size: 14px; line-height: 20px; font-weight: {{typography.weight.bold}};">${label}</a>
</#macro>

<#macro note>
<p style="margin: 16px 0 24px; font-size: {{text.body-sm}}; line-height: 20px; color: {{palette.gray}};"><#nested></p>
<div style="height: 1px; background: {{palette.line}}; margin-bottom: 16px; line-height: 1px; font-size: 1px;">&nbsp;</div>
</#macro>

<#macro footnote>
<p style="margin: 0; font-size: {{text.body-sm}}; line-height: 20px; color: {{palette.gray}};"><#nested></p>
</#macro>

<#macro emailLayout>
<!DOCTYPE html>
<html lang="${(locale.language)!'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
</head>
<body style="margin: 0; padding: 0; background: {{palette.background}}; font-family: {{typography.family}}; color: {{palette.text}};">
<table role="presentation" data-krateo-email="frame" width="100%" cellpadding="0" cellspacing="0" border="0" style="background: {{palette.background}};">
<tr><td align="center" style="padding: 40px 16px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 600px; background: {{palette.panelbg}}; border: 1px solid {{palette.line}}; border-radius: {{radius.xl}}px; border-collapse: separate; overflow: hidden;">
    <tr><td data-krateo-email="band" height="{{layout.headerHeight}}" style="height: {{layout.headerHeight}}px; padding: 0 32px; background-color: {{palette.menubgstart}}; background-image: linear-gradient(90deg, {{palette.menubgstart}}, {{palette.menubgend}});">
      <#if url??>
      <img src="${url.resourcesUrl}/img/logo.png" alt="Krateo | PlatformOps" height="24" style="display: block; height: 24px; width: auto; border: 0;">
      <#else>
      <span style="font-size: 16px; font-weight: {{typography.weight.bold}}; color: {{palette.onmenubg}};">Krateo | PlatformOps</span>
      </#if>
    </td></tr>
    <tr><td style="padding: 28px 32px 32px;">
      <#nested>
    </td></tr>
  </table>
  <p style="margin: 16px 0 0; text-align: center; font-size: {{text.caption}}; line-height: 20px; color: {{palette.gray}};"><#if installation?has_content><#assign sentBy = msg("krateoSentByFor", "@@who@@")?split("@@who@@")>${sentBy[0]}<@chip text=installation/>${(sentBy[1])!""}<#else>${msg("krateoSentBy")}</#if></p>
</td></tr>
</table>
</body>
</html>
</#macro>
