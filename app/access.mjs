export function allowed(email, list = process.env.ALLOWED_EMAILS) {
  if (typeof email !== "string" || !email.trim() || !list) return false;
  return list
    .split(",")
    .some((entry) => entry.trim().toLowerCase() === email.trim().toLowerCase());
}

export function approvedGoogleAccount({ account, profile }) {
  return (
    account?.provider === "google" &&
    profile?.email_verified === true &&
    allowed(profile.email)
  );
}
