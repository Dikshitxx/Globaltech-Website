"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { compatibilityProducts, type ProductSlug } from "@/data/products";
import { savePublicInquiry } from "@/lib/contact-messages";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { getPublishedProducts } from "@/lib/products";

export type DemoFieldName = "products" | "name" | "email" | "phone";

export type DemoFormValues = {
  products: ProductSlug[];
  name: string;
  email: string;
  phone: string;
  company: string;
  preferredTime: string;
  note: string;
  submissionToken: string;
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
  const submittedProducts = formData.getAll("products").filter((value): value is string => typeof value === "string");
  let publishedProducts;
  try {
    publishedProducts = await getPublishedProducts();
  } catch (error) {
    console.error("Demo product options could not be loaded.", {
      code: error && typeof error === "object" && "code" in error && typeof error.code === "string" ? error.code.slice(0, 20) : "unknown",
    });
    return errorState("We couldn't process your request. Please try again shortly.", {
      products: [...new Set(submittedProducts)].filter((slug): slug is ProductSlug =>
        compatibilityProducts.some((product) => product.slug === slug),
      ),
      name: getText(formData, "name").slice(0, 120),
      email: getText(formData, "email").slice(0, 254),
      phone: getText(formData, "phone").slice(0, 40),
      company: getText(formData, "company").slice(0, 160),
      preferredTime: getText(formData, "preferredTime").slice(0, 80),
      note: getText(formData, "note").slice(0, 3000),
      submissionToken: getText(formData, "submissionToken"),
    });
  }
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
    submissionToken: getText(formData, "submissionToken"),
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
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(values.submissionToken)) {
    return errorState("Refresh the page and try sending your request again.", values);
  }

  const selectedProducts = values.products
    .map((slug) => availableProducts.find((product) => product.slug === slug))
    .filter((product): product is (typeof availableProducts)[number] => Boolean(product));
  const productNames = selectedProducts.map((product) => product.name);
  const productIds = new Map(publishedProducts.map((product) => [product.slug, Number(product.id)]));
  const message = [
    "Products requested:",
    ...selectedProducts.map((product) => `- ${product.name}: ${product.description}`),
    `Company: ${values.company || "Not provided"}`,
    `Preferred time: ${values.preferredTime || "Not provided"}`,
    "",
    "Note:",
    values.note || "Not provided",
  ].join("\n");

  try {
    const requestHeaders = await headers();
    await enforceRateLimit(rateLimitKey(`public-contact:${clientIp({ headers: requestHeaders })}`), 5, 15 * 60 * 1000);
    await savePublicInquiry({
      submissionToken: values.submissionToken,
      source: "demo",
      name: values.name,
      email: values.email,
      phone: values.phone || null,
      subject: `Demo request: ${productNames[0] ?? "Products"}`.slice(0, 191),
      message,
      productId: productIds.get(values.products[0]) ?? null,
      additionalNotificationEmail: process.env.CONTACT_EMAIL_SALES?.trim() || null,
    });
  } catch (error) {
    const rateLimited = error && typeof error === "object" && "status" in error && error.status === 429;
    if (rateLimited) return errorState("Too many requests. Please wait a few minutes and try again.", values);
    console.error("Demo request could not be saved.", {
      code: error && typeof error === "object" && "code" in error && typeof error.code === "string" ? error.code.slice(0, 20) : "unknown",
    });
    return errorState("We couldn't save your request. Please try again shortly.", values);
  }

  return {
    status: "success",
    message: "Your demo request was received.",
    fieldErrors: {},
    values: { ...values, submissionToken: randomUUID() },
  };
}
