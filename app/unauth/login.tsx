import { LoginPage } from "@/components/auth/login";
import { Bg } from "@/components/common/bg";

export default function Login() {
  return (
    <Bg className="flex-1">
      <LoginPage />
    </Bg>
  );
}
