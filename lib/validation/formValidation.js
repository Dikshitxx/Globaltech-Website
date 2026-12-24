import { isValidPhoneNumber, parsePhoneNumberFromString } from "libphonenumber-js/max";
import { z } from "zod";

export const passwordRules = [
  { message: "Password needs at least 12 characters", test: (value) => value.length >= 12 },
  { message: "Password needs a lowercase letter", test: (value) => /[a-z]/.test(value) },
  { message: "Password needs an uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { message: "Password needs a number", test: (value) => /\d/.test(value) },
  { message: "Password needs a symbol", test: (value) => /[^A-Za-z0-9]/.test(value) },
  { message: "Password cannot exceed 64 characters", test: (value) => value.length <= 64 },
];

const name = z.string().trim().min(1, "Enter a name.").max(60);
const email = z.string().trim().email("Enter a valid email address.").max(191);
const countryCode = z.string().trim().regex(/^\+[1-9]\d{0,3}$/, "Choose a valid country code.");
const phoneNumber = z.string().trim().min(4, "Enter a valid phone number.").max(24);
const avatarUrl = z.string().max(255).nullable().optional();
const password = z.string().min(1, "Enter a password.").max(64).refine((value) => passwordRules.every((rule) => rule.test(value)), "Password does not meet the requirements.");

const personFields = { firstName: name, lastName: name, email, countryCode, number: phoneNumber };
const phoneIssue = (value) => {
  const full = `${value.countryCode || ""}${String(value.number || "").replace(/[\s()-]/g, "")}`;
  return isValidPhoneNumber(full) ? null : { path: ["number"], message: "Enter a valid phone number for this country code." };
};
const withPhoneCheck = (schema) =>
  schema.superRefine((value, ctx) => {
    const issue = phoneIssue(value);
    if (issue) ctx.addIssue({ code: "custom", ...issue });
  });

const profileSchema = withPhoneCheck(z.object({ ...personFields, avatarUrl }));
const registerSchema = withPhoneCheck(
  z
    .object({
      ...personFields,
      avatarUrl,
      password,
      confirmPassword: z.string().max(64),
      active: z.boolean(),
    })
    .superRefine((value, ctx) => {
      if (value.password !== value.confirmPassword)
        ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "Passwords do not match." });
    }),
);
const resetSchema = z
  .object({ currentPassword: z.string().max(64).optional(), password, confirmPassword: z.string().max(64) })
  .superRefine((value, ctx) => {
    if (value.password !== value.confirmPassword)
      ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "Passwords do not match." });
  });

function validate(schema, input) {
  const result = schema.safeParse(input);
  if (result.success) return { valid: true, errors: {}, data: result.data };
  const errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "_form";
    (errors[key] ||= []).push(issue.message);
  }
  return { valid: false, errors };
}

export const formValidation = {
  profile: { validate: (input) => validate(profileSchema, input) },
  register: { validate: (input) => validate(registerSchema, input) },
  reset: { validate: (input) => validate(resetSchema, input) },
};

export function capitalizeName(value) {
  return String(value ?? "")
    .trim()
    .toLocaleLowerCase()
    .replace(/(^|[\s'-])\p{L}/gu, (letter) => letter.toLocaleUpperCase());
}

export function normalizePhone(code, number) {
  const full = `${String(code ?? "").trim()}${String(number ?? "").replace(/[\s()-]/g, "")}`;
  const parsed = parsePhoneNumberFromString(full);
  return parsed?.isValid() ? parsed.number : full;
}
