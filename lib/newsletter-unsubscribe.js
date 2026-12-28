import { HttpError } from "@/lib/api";

export async function consumeNewsletterUnsubscribe(tokenHash, replacementTokenHash, subscribers, unsubscribedAt = new Date()) {
  const result = await subscribers.updateMany({
    where: { unsubscribeTokenHash: tokenHash, unsubscribedAt: null },
    data: {
      unsubscribeTokenHash: replacementTokenHash,
      unsubscribedAt,
      confirmationTokenHash: null,
      confirmationExpiresAt: null,
    },
  });
  if (!result.count) throw new HttpError(400, "This unsubscribe link is invalid or already used.");
}
