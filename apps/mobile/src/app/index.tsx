import { authClient } from "@/lib/auth-client";
import { PersonalLedger } from "@/features/ledger/screen";

export default function HomeScreen() {
  const { data: session } = authClient.useSession();
  return session ? (
    <PersonalLedger key={session.user.id} user={session.user} />
  ) : null;
}
