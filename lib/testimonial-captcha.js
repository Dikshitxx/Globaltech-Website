import { HttpError } from "@/lib/api";

export async function verifyRecaptchaToken(token, secret, setting, requestFetch = fetch) {
  if (!token || !secret) throw new HttpError(422, "Complete the CAPTCHA challenge.");
  let result;
  try {
    const response = await requestFetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("CAPTCHA provider returned an error.");
    result = await response.json();
  } catch {
    throw new HttpError(503, "CAPTCHA verification is temporarily unavailable.");
  }
  if (!result.success || (setting.recaptchaVersion === "v3" && (result.action !== "testimonial_submit" || Number(result.score) < setting.recaptchaMinScore))) {
    throw new HttpError(422, "CAPTCHA verification failed. Please try again.");
  }
}
