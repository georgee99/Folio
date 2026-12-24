import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { configured, options } from "./auth";
import { allowed } from "./access.mjs";
import Editor from "./PdfEditor";

export const dynamic = "force-dynamic";
export default async function Home() {
  if (!configured()) redirect("/login");
  const session = await getServerSession(options);
  if (!session) redirect("/login");
  if (!allowed(session.user?.email)) redirect("/access-denied");
  return <Editor />;
}
