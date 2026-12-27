import type { Metadata } from "next";
import Footer from "@/components/layout/footer";
import LegalDocument from "@/components/legal/LegalDocument";

export const metadata: Metadata = {
  title: "Terms of Service | GlobalTech",
  description: "Draft terms for using the GlobalTech website and services, pending company review.",
};

const sections = [
  {
    id: "website-use",
    title: "Website use",
    content: <p>Use this website lawfully and do not interfere with its operation, security, or other visitors&apos; access. Additional acceptable-use rules for the website: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "service-agreements",
    title: "Service agreements",
    content: <p>Project scope, deliverables, timelines, support, and any service commitments should be set out in a separate written proposal or agreement. The applicable standard agreement and order of precedence: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "payments",
    title: "Payments and invoicing",
    content: <p>Payment schedules, accepted payment methods, taxes, late-payment handling, and invoicing terms depend on the applicable agreement. Company payment and invoicing policy: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "refunds",
    title: "Refunds and cancellations",
    content: <p>Refund eligibility, cancellation procedures, notice periods, and any fees: <strong>[TO CONFIRM]</strong>. No refund period or cancellation guarantee is stated in this draft.</p>,
  },
  {
    id: "intellectual-property",
    title: "Intellectual property",
    content: <p>Ownership and permitted use of website materials, software, deliverables, and materials supplied by a customer must follow the relevant written agreement. GlobalTech&apos;s standard ownership, licence, and permitted-use terms: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "testimonials",
    title: "Testimonial submissions and permissions",
    content: <p>When submitting a testimonial, you confirm that you have permission to share it and that it may be published after review. Submissions stay unpublished while pending or rejected; an administrator must approve and activate a testimonial before public display. How a contributor can withdraw permission or request an update: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "hosting-acceptable-use",
    title: "Hosting acceptable-use policy",
    content: <p>Customer hosting limits, prohibited uses, backup and restoration terms, availability, support response, and any service levels: <strong>[TO CONFIRM]</strong>. This draft does not promise a hosting guarantee or warranty.</p>,
  },
  {
    id: "job-placement",
    title: "Job placement limitations",
    content: <p>Job placement support does not guarantee an interview, offer, or employment. Any eligibility criteria, employer relationship, placement service scope, or other conditions: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "liability",
    title: "Liability and limitations",
    content: <p>Any allocation or limitation of liability must be reviewed and stated in the applicable written agreement. The company&apos;s intended liability terms and any required exceptions: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "suspension",
    title: "Suspension and termination",
    content: <p>Conditions for suspending or ending access to a service, notice requirements, data handling after termination, and any appeal process: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "changes",
    title: "Changes to these terms",
    content: <p>We may update this page when the website or service terms change. The last updated date should be revised after an approved change. How users will be notified of material changes: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "governing-law",
    title: "Nepal governing law",
    content: <p>These website terms are intended to be governed by the laws of Nepal, subject to legal review. The appropriate court, venue, dispute process, and relationship to any signed customer agreement: <strong>[TO CONFIRM]</strong>.</p>,
  },
];

export default function TermsOfServicePage() {
  return <><LegalDocument title="Terms of Service" intro="This draft covers use of the GlobalTech website and identifies company-specific terms that require review before publication." updatedAt="27 December 2026" sections={sections} /><Footer /></>;
}
