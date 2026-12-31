<#-- Keycloakify copies this into the function that writes the page's data, once per key (option kcContextExclusionsFtl in vite.config.ts).
     It leaves the realm's attributes out; this hands the pages the one they read (src/login/ui/privacyNotice.ts). It is written next to the
     realm's name, the one realm key every page has, the error page included. A realm without the attribute adds nothing to the page. -->
<#if key == "name" && areSamePath(path, ["realm"])>
    <#attempt>
        <#local privacyNotice = realm.getAttribute("krateoPrivacyNotice")!"">
        <#if privacyNotice?has_content>
            <#local outSeq += ['"krateoPrivacyNotice": "' + privacyNotice?js_string + '",']>
        </#if>
    <#recover>
    </#attempt>
</#if>
