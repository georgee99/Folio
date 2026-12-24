export default {
  ...(process.env.VERCEL_ENV === "production"
    ? { env: { NEXTAUTH_URL: "https://folio-steel-ten.vercel.app" } }
    : {}),
  turbopack: { root: import.meta.dirname },
  devIndicators: false,
};
