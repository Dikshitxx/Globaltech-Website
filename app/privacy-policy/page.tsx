import type { Metadata } from "next";
import Footer from "@/components/layout/footer";
import LegalDocument from "@/components/legal/LegalDocument";

export const metadata: Metadata = {
  title: "Privacy Policy | GlobalTech",
  description: "Draft information about personal information handled through the GlobalTech website.",
};

const sections = [
  {
    id: "information-collected",
    title: "Information collected",
    content: <>
      <p>We receive information you choose to submit through website forms, including contact and consultation requests, newsletter subscriptions, and testimonials. Depending on the form, this may include your name, optional testimonial acknowledgement email, phone number, company, role, selected service or product, message, testimonial, and uploaded photo or company logo. A testimonial email address is used only to send its submission acknowledgement; it is not published or added to the newsletter.</p>
      <p>Training enrolment details, job application details, technical logs and hosting records: <strong>[TO CONFIRM]</strong>.</p>
    </>,
  },
  {
    id: "contact-forms",
    title: "Contact form submissions",
    content: <p>The contact form can collect your name, email, optional phone number, and the subject and message you submit. Depending on the request, it can also include a company, service, product, role, or consultation preference. The information is used to receive and respond to your request. Access, retention, and the people who may receive a request: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "newsletter",
    title: "Newsletter subscriptions",
    content: <p>The newsletter form collects an email address. A subscription stays inactive until you use the confirmation link sent to that address. The confirmation token is stored as a hash and expires after 24 hours; the confirmation link can be used once. Confirmed subscribers can unsubscribe using the link provided in newsletter email. Newsletter content, frequency, and subscriber retention: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "testimonials",
    title: "Testimonial submissions and uploaded images",
    content: <p>The testimonial form collects your name, company or organization, optional role, testimonial, and optional personal photo and company logo. Submissions require consent and remain private to administrators while pending or rejected. Only an approved, active testimonial can appear publicly. Uploaded JPEG, PNG, and WebP files are checked and converted to WebP for storage. Image retention and withdrawal handling: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "training",
    title: "Training enrolment information",
    content: <p>Public training enrolment fields and the information collected through them: <strong>[TO CONFIRM]</strong>. The website currently links to training service information; the enrollment workflow and its data handling need confirmation before this section is treated as complete.</p>,
  },
  {
    id: "job-applications",
    title: "Job application information",
    content: <p>Application fields, document uploads, access, sharing, and retention for job applications: <strong>[TO CONFIRM]</strong>. A job placement service page exists, but the application process and its data handling need confirmation.</p>,
  },
  {
    id: "hosting",
    title: "Hosting and website-related information",
    content: <p>The application uses PostgreSQL for submitted website content and rate-limit records. IP addresses used for persistent rate limiting are converted into hashes before storage. Hosting provider, server access logs, backups, data locations, and operational retention: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "use-of-information",
    title: "How information is used",
    content: <ul><li>To receive and respond to contact or consultation requests.</li><li>To send a newsletter confirmation and, after confirmation, requested newsletter communications.</li><li>To review testimonial submissions and publish only those approved and activated by an administrator.</li><li>To operate the website and apply rate limits to public forms.</li><li>Other uses or disclosures: <strong>[TO CONFIRM]</strong>.</li></ul>,
  },
  {
    id: "consent-and-lawful-processing",
    title: "Consent and lawful processing",
    content: <>
      <p>The testimonial form asks for consent before submission. Newsletter subscriptions require confirmation from the submitted email address. The legal basis used for other requests, how consent is recorded or withdrawn, and any additional notices: <strong>[TO CONFIRM]</strong>.</p>
      <p>This draft references Nepal&apos;s <a href="https://lawcommission.gov.np/content/12261/the-privacy-act-2075/" rel="noreferrer" target="_blank">Individual Privacy Act, 2075</a> and <a href="https://lawcommission.gov.np/content/12982/12982-personal-privacy-regulation-2/" rel="noreferrer" target="_blank">Individual Privacy Rules, 2077</a>. Their application to GlobalTech&apos;s practices requires review; this reference does not assert compliance.</p>
    </>,
  },
  {
    id: "cookies-analytics",
    title: "Cookies and analytics",
    content: <p>The site uses cookies for administrator authentication. Google reCAPTCHA may be loaded on the testimonial form when enabled. Analytics tools, other cookies, consent controls, and related providers: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "third-parties",
    title: "Third-party services and data sharing",
    content: <p>The site can use an SMTP mail service for website messages and newsletter confirmations, and Google reCAPTCHA when enabled. The service providers, their processing locations, contractual terms, and any other recipients: <strong>[TO CONFIRM]</strong>. We do not claim that providers or transfers have been legally assessed.</p>,
  },
  {
    id: "retention",
    title: "Data retention",
    content: <p>How long contact requests, subscriber records, testimonial records, uploaded images, logs, backups, and job or training records are retained, and how deletion requests are handled: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "security",
    title: "Data security",
    content: <p>Administrative access is permission-checked, public form requests are validated on the server, and uploaded testimonial images are decoded before storage. Security ownership, encryption and backup practices, incident handling, and review schedule: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "user-rights",
    title: "User rights and requests",
    content: <p>How to request access, correction, withdrawal of consent, deletion, or information about sharing, along with response timelines and any applicable exceptions: <strong>[TO CONFIRM]</strong>. Requests can be sent to the contact below while the company finalizes a documented process.</p>,
  },
  {
    id: "contact",
    title: "Contact information",
    content: <p>For privacy questions, contact Globaltech Solution Pvt. Ltd. at <a href="mailto:info@globaltech.com.np">info@globaltech.com.np</a> or Teku, Kathmandu, Nepal. Privacy contact person and the phone number for privacy requests: <strong>[TO CONFIRM]</strong>.</p>,
  },
  {
    id: "updates",
    title: "Updates to this Privacy Policy",
    content: <p>We may update this page when the website or its data practices change. The last updated date at the top should be revised after each approved change. How material changes are communicated: <strong>[TO CONFIRM]</strong>.</p>,
  },
];

export default function PrivacyPolicyPage() {
  return <><LegalDocument title="Privacy Policy" intro="This draft describes personal information that may be handled through the GlobalTech website and identifies practices the company needs to confirm." updatedAt="27 December 2026" sections={sections} /><Footer /></>;
}
