import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { getAdminDashboard } from "@/lib/admin/dashboard";
import DashboardOverview from "@/components/admin/DashboardOverview";
import Welcome from "@/components/admin/Welcome";

export default async function Overview() {
  const { user, access, allowed } = await pageGate("dashboard.view");
  if (!allowed) return <Welcome user={user} access={access} />;
  const dashboard = await getAdminDashboard(access);
  return (
    <DashboardOverview
      user={user}
      {...dashboard}
      canCreateBlog={can(access, "blog.create")}
      canCreateProduct={can(access, "products.create")}
    />
  );
}
