import test from "node:test";
import assert from "node:assert/strict";
import { allowed, approvedGoogleAccount } from "../app/access.mjs";

test("exact addresses only, ignoring case and surrounding whitespace", () => {
  const list = "one@example.org, Two@Example.org, ";
  assert.ok(allowed("two@example.org", list));
  for (const email of [
    "",
    undefined,
    "one@example.org.evil",
    "someone@example.org",
  ]) {
    assert.equal(allowed(email, list), false);
  }
  assert.equal(allowed("one@example.org", ""), false);
});
test("require a verified Google email on the current list", () => {
  process.env.ALLOWED_EMAILS = "one@example.org";
  const profile = { email: "one@example.org", email_verified: true };
  const account = { provider: "google" };
  assert.ok(approvedGoogleAccount({ profile, account }));
  for (const email_verified of [false, "true", undefined]) {
    assert.equal(
      approvedGoogleAccount({
        profile: { ...profile, email_verified },
        account,
      }),
      false,
    );
  }
  assert.equal(
    approvedGoogleAccount({ profile, account: { provider: "other" } }),
    false,
  );
  delete process.env.ALLOWED_EMAILS;
  assert.equal(approvedGoogleAccount({ profile, account }), false);
});
