import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { privacyNoticeUrl } from "../src/login/ui/privacyNotice";

const EN = "https://www.example.com/privacy";
const IT = "https://www.example.com/it/privacy?v=2#top";
const notice = (urls: unknown, language: unknown = "en") => JSON.stringify({ default: language, urls });

test("the page's language decides, then the language without its region, then the default", () => {
    const both = notice({ en: EN, it: IT });
    assert.equal(privacyNoticeUrl(both, "en"), EN);
    assert.equal(privacyNoticeUrl(both, "it"), IT);
    assert.equal(privacyNoticeUrl(both, "it-CH"), IT);
    assert.equal(privacyNoticeUrl(both, "de"), EN);
    assert.equal(privacyNoticeUrl(notice({ en: EN, it: IT }, "it"), "de"), IT);
    assert.equal(privacyNoticeUrl(notice({ pt: EN, "pt-BR": IT }, "pt"), "pt-BR"), IT);
});

test("no attribute, or one in another form, is no link", () => {
    for (const attribute of [undefined, null, "", " ", "{}", "[]", "null", "1", '"x"', "{", EN, 7, {}, notice(null), notice([EN]), notice({})]) {
        assert.equal(privacyNoticeUrl(attribute, "en"), undefined, JSON.stringify(attribute));
    }
    assert.equal(privacyNoticeUrl(notice({ it: IT }, "de"), "en"), undefined, "a default without an address");
    assert.equal(privacyNoticeUrl(notice({ it: IT }, 5), "en"), undefined);
    // names every object has are no languages
    for (const name of ["constructor", "toString", "__proto__"]) assert.equal(privacyNoticeUrl(notice({ it: IT }, name), name), undefined, name);
});

test("only an https address is a link", () => {
    const refused = [
        "http://www.example.com/privacy",
        "javascript:alert(1)",
        " javascript:alert(1)",
        "java\nscript:alert(1)",
        "JaVaScRiPt://www.example.com/%0aalert(1)",
        "data:text/html,<script>alert(1)</script>",
        "blob:https://www.example.com/1",
        "vbscript:x",
        "//www.example.com/privacy",
        "/privacy",
        "https://",
        "https://someone@www.example.com/",
        "https://www.example.com:secret@other.example.com/",
        "",
        5,
        null,
        [EN]
    ];
    for (const url of refused) assert.equal(privacyNoticeUrl(notice({ en: url }), "en"), undefined, JSON.stringify(url));
    // a refused address of the page's language leaves the default one
    assert.equal(privacyNoticeUrl(notice({ en: EN, it: "javascript:alert(1)" }), "it"), EN);
    // what the link opens is the address as the browser reads it: no quote and no angle bracket is left
    assert.equal(privacyNoticeUrl(notice({ en: 'https://www.example.com/"><script>' }), "en"), "https://www.example.com/%22%3E%3Cscript%3E");
});

test("the page's data and the page read the same attribute", () => {
    const ftl = readFileSync("keycloakify/privacy-notice.ftl", "utf8");
    assert.ok(ftl.includes('realm.getAttribute("krateoPrivacyNotice")'));
    assert.ok(ftl.includes('\'"krateoPrivacyNotice": "\' + privacyNotice?js_string'));
    // Keycloakify puts the file in with String.replace, where $&, $', $` and $$ mean something else
    assert.doesNotMatch(ftl, /\$[&'`$0-9<]/);
    assert.ok(readFileSync("vite.config.ts", "utf8").includes('kcContextExclusionsFtl: "keycloakify/privacy-notice.ftl"'));
});
