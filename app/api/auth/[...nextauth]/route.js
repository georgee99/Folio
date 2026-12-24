import NextAuth from "next-auth";
import { configured, options } from "../../../auth";
const auth = NextAuth(options);
async function handler(request, context) {
  if (!configured())
    return Response.json({ error: "Configuration" }, { status: 503 });
  return auth(request, context);
}
export { handler as GET, handler as POST };
