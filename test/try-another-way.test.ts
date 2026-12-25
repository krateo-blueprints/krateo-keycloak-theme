import assert from "node:assert/strict";
import { test } from "node:test";

import { selectableWays, showTryAnotherWayLink } from "../src/login/tryAnotherWay";

const way = (displayName: string) => ({
    displayName,
    helpText: displayName.replace("display-name", "help-text"),
    iconCssClass: "x",
    authExecId: displayName
});
const OTP = way("otp-display-name");
const KEY = way("webauthn-display-name");
const REDIRECTOR = way("identity-provider-redirector-display-name");
const auth = (list: unknown, flag = true) => ({ showTryAnotherWayLink: flag, authenticationSelections: list });

test("the link is shown only when there is another way to choose", () => {
    assert.equal(showTryAnotherWayLink(auth([OTP, REDIRECTOR])), false, "a code and the redirector: one way");
    assert.equal(showTryAnotherWayLink(auth([KEY, REDIRECTOR])), false, "a key and the redirector: one way");
    assert.equal(showTryAnotherWayLink(auth([OTP, KEY])), true);
    assert.equal(showTryAnotherWayLink(auth([OTP, KEY, REDIRECTOR])), true);
    assert.equal(showTryAnotherWayLink(auth([REDIRECTOR, KEY, OTP])), true, "the order does not matter");
});

test("without the server's flag there is no link", () => {
    assert.equal(showTryAnotherWayLink(undefined), false);
    assert.equal(showTryAnotherWayLink(auth([OTP, KEY], false)), false);
});

test("a list that is missing or in an unknown form: the flag decides", () => {
    assert.equal(showTryAnotherWayLink(auth(undefined)), true);
    assert.equal(showTryAnotherWayLink(auth(null)), true);
    assert.equal(showTryAnotherWayLink(auth("a string")), true);
    assert.equal(showTryAnotherWayLink(auth([])), true);
    assert.equal(showTryAnotherWayLink(auth([OTP, { name: "other form" }])), true);
    assert.equal(showTryAnotherWayLink(auth([OTP, null])), true);
    assert.equal(showTryAnotherWayLink({ showTryAnotherWayLink: true }), true);
});

test("the selection page does not list the redirector, and never lists nothing", () => {
    assert.deepEqual(selectableWays([OTP, REDIRECTOR, KEY]), [OTP, KEY]);
    assert.deepEqual(selectableWays([OTP, REDIRECTOR]), [OTP]);
    assert.deepEqual(selectableWays([REDIRECTOR]), [REDIRECTOR]);
});
