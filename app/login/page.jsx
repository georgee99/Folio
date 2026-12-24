import SignIn from "../SignIn";
import { configured } from "../auth";
export const dynamic = "force-dynamic";
export default function Login() {
  return <SignIn unavailable={!configured()} />;
}
