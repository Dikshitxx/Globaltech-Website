import "server-only";

type ResendEmail = {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
};

export type ResendEmailResult = "sent" | "sender-not-configured" | "failed";

export async function sendResendEmail({ to, replyTo, subject, text }: ResendEmail): Promise<ResendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();

  if (!apiKey || !from || /[\r\n]/.test(from)) return "sender-not-configured";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], reply_to: [replyTo], subject, text }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });

    return response.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
