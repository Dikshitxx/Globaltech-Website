import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/validation/formValidation";

/** Update the name and phone fields allowed by the signed-in user's profile form. */
export async function saveProfile(userId, input) {
  const phone = normalizePhone(input.countryCode, input.number);
  return prisma.user.update({
    where: { id: userId },
    data: {
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      countryCode: input.countryCode,
      number: phone.slice(input.countryCode.length),
      phone,
    },
  });
}
