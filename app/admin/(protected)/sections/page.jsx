import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { listedWhere } from "@/lib/catalog";
import { readLayout } from "@/lib/home-layout";
import { prisma } from "@/lib/prisma";
import AccessDenied from "@/components/admin/AccessDenied";
import { Heading } from "@/components/admin/Panel";
import HomeLayoutManager from "@/components/admin/HomeLayoutManager";

export const metadata = { title: "Home sections" };
export const dynamic = "force-dynamic";

/** Homepage Layout Manager. Takes the place of the generic table for the "sections" resource:
 * the homepage's order and visibility, including each product rail, are arranged here. */
export default async function HomeSectionsPage() {
  const { access, allowed } = await pageGate("sections.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="home sections" />;
  const items = await readLayout(prisma, { listed: await listedWhere() });
  return (
    <>
      <Heading
        eyebrow="Operations / Publishing"
        title="Home sections"
        description="Arrange the homepage: drag sections into any order, switch them on or off, then save."
      />
      <HomeLayoutManager initial={items} canEdit={can(access, "sections.edit")} />
    </>
  );
}
