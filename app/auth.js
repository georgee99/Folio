import Google from "next-auth/providers/google";
import { allowed, approvedGoogleAccount } from "./access.mjs";

export function configured() {
  return Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() &&
    process.env.AUTH_GOOGLE_SECRET?.trim() &&
    process.env.AUTH_SECRET?.trim() &&
    process.env.ALLOWED_EMAILS?.trim(),
  );
}

export const options = {
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: { scope: "openid email profile", prompt: "select_account" },
      },
      checks: ["pkce", "state"],
    }),
  ],
  pages: { signIn: "/login", error: "/access-denied" },
  callbacks: {
    signIn: approvedGoogleAccount,
    jwt({ token, account, profile }) {
      if (account) {
        token.approved = approvedGoogleAccount({ account, profile });
        token.email = profile?.email;
      }
      if (!token.approved || !allowed(token.email)) return {};
      return token;
    },
    session({ session, token }) {
      if (!token.approved) return {};
      return { user: { email: token.email }, expires: session.expires };
    },
  },
};
