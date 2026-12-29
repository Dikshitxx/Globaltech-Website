import Link from "next/link";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { prisma } from "@/lib/prisma";
import { readContactSettings, readRecaptchaSettings, readSmtpSettings } from "@/lib/site-settings";
import AccessDenied from "@/components/admin/AccessDenied";
import { Heading } from "@/components/admin/Panel";
import { ContactSettingsForm, RecaptchaSettingsForm, SmtpSettingsForm } from "@/components/admin/SiteSettingsForms";

export const metadata = { title: "Site settings" };
export const dynamic = "force-dynamic";

const TABS = [
  ["contact", "Contact details", "settings.contact"],
  ["smtp", "SMTP email", "settings.smtp"],
  ["recaptcha", "Security & Spam Protection", "settings.recaptcha"],
];

export default async function SiteSettingsPage({ searchParams }) {
  const { access, allowed } = await pageGate("settings.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="site settings" />;
  const requested = (await searchParams)?.tab;
  const tab = TABS.some(([key]) => key === requested) ? requested : "contact";
  const canEdit = can(access, TABS.find(([key]) => key === tab)[2]);

  let body;
  if (tab === "contact") body = <ContactSettingsForm initial={await readContactSettings(prisma)} canEdit={canEdit} />;
  else if (tab === "smtp") body = <SmtpSettingsForm initial={await readSmtpSettings(prisma)} canEdit={canEdit} />;
  else body = <RecaptchaSettingsForm initial={await readRecaptchaSettings(prisma)} canEdit={canEdit} />;

  return (
    <>
      <Heading
        eyebrow="Administration / settings"
        title="Site settings"
        description={
          canEdit
            ? "Public contact details, SMTP email delivery and reCAPTCHA protection. Mail and reCAPTCHA passwords are stored encrypted and never shown again."
            : "You can view these settings, but not change them. Secret keys are never shown."
        }
      />
      <nav className="ops-segment ops-segment-plain" aria-label="Settings section">
        {TABS.map(([key, label]) => (
          <Link key={key} href={`/admin/settings?tab=${key}`} aria-current={key === tab ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      {body}
    </>
  );
}
