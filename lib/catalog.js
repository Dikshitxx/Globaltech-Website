/** Shared filter for public catalogue products. */
export async function listedWhere() {
  return { status: "ACTIVE", deletedAt: null };
}
