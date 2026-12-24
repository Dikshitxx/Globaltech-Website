"use server";

import { footerContact } from "@/data/footer";
import { compatibilityProducts, type ProductSlug } from "@/data/products";
import { getPublishedProducts } from "@/lib/products";
import { sendResendEmail } from "@/lib/send-resend-email";

export type DemoFieldName = "products" | "name" | "email" | "phone";

export type DemoFormValues = {
  products: ProductSlug[];
  name: string;
  email: string;
  phone: string;
  company: string;
  preferredTime: string;
  note: string;
};

export type DemoFormState = {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors: Partial<Record<DemoFieldName, string>>;
  values: DemoFormValues;
};

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function errorState(
  message: string,
  values: DemoFormValues,
  fieldErrors: DemoFormState["fieldErrors"] = {},
): DemoFormState {
  return { status: "error", message, fieldErrors, values };
}

export async function sendDemoRequest(
  _previousState: DemoFormState,
  formData: FormData,
): Promise<DemoFormState> {
  const publishedProducts = await getPublishedProducts();
  const availableProducts = [
    ...publishedProducts.map((product) => ({
      slug: product.slug,
      name: product.name,
      description: product.shortDescription,
    })),
    ...compatibilityProducts.filter(
      (compatibilityProduct) =>
        !publishedProducts.some((product) => product.slug === compatibilityProduct.slug),
    ),
  ];
  const submittedProducts = formData.getAll("products").filter((value): value is string => typeof value === "string");
  const values: DemoFormValues = {
    products: [...new Set(submittedProducts)].filter((slug): slug is ProductSlug =>
      availableProducts.some((product) => product.slug === slug),
    ),
    name: getText(formData, "name").slice(0, 120),
    email: getText(formData, "email").slice(0, 254),
    phone: getText(formData, "phone").slice(0, 40),
    company: getText(formData, "company").slice(0, 160),
    preferredTime: getText(formData, "preferredTime").slice(0, 80),
    note: getText(formData, "note").slice(0, 3000),
  };

  if (getText(formData, "website")) {
    return errorState("We couldn't send that request. Please try again.", values);
  }

  const fieldErrors: DemoFormState["fieldErrors"] = {};
  if (values.products.length === 0) fieldErrors.products = "Choose at least one product.";
  if (values.name.length < 2) fieldErrors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    fieldErrors.email = "Enter a valid email address.";
  }
  if (values.phone && !/^[+0-9().\-\s]{7,40}$/.test(values.phone)) {
    fieldErrors.phone = "Enter a valid phone number, or leave this blank.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return errorState("Please check the highlighted fields.", values, fieldErrors);
  }

  const recipient = process.env.CONTACT_EMAIL_SALES?.trim();
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient) || /[\r\n]/.test(recipient)) {
    return errorState("The sales inbox isn't configured, so this request wasn't sent.", values);
  }

  const productLines = values.products.map((slug) => {
    const product = availableProducts.find((item) => item.slug === slug);
    return `- ${product?.name}: ${product?.description}`;
  });
  const result = await sendResendEmail({
    to: recipient,
    replyTo: values.email,
    subject: "New product demo request",
    text: [
      "Product demo request",
      "",
      "Selected products:",
      ...productLines,
      "",
      `Name: ${values.name}`,
      `Work email: ${values.email}`,
      `Phone: ${values.phone || "Not provided"}`,
      `Company: ${values.company || "Not provided"}`,
      `Preferred time: ${values.preferredTime || "Not provided"}`,
      "",
      "Note:",
      values.note || "Not provided",
    ].join("\n"),
  });

  if (result === "sender-not-configured") {
    return errorState(
      `The email sender isn't configured, so this request wasn't sent. You can email ${footerContact.email} instead.`,
      values,
    );
  }
  if (result === "failed") {
    return errorState(
      `We couldn't send your request. Please try again or email ${footerContact.email}.`,
      values,
    );
  }

  return {
    status: "success",
    message: "Your demo request was sent. Our team will confirm by email.",
    fieldErrors: {},
    values,
  };
}
