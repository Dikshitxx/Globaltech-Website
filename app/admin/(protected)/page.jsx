import { pageGate } from "@/lib/admin/access";
import Welcome from "@/components/admin/Welcome";

export default async function Overview() {
  const { user, access } = await pageGate("dashboard.view");
  return <Welcome user={user} access={access} />;
}
