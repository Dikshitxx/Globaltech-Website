import { z } from "zod";
import { parse } from "@/lib/api";
import { idSchema, resources } from "./policies.js";
import { resourcePermission } from "./permissions.js";

/** Requirement that nobody meets (unknown resource/operation). */
const NOBODY = { any: [] };
const resourceOf = async (ctx) => parse(z.enum(resources), (await ctx.params).resource);
const keyOf = async (ctx) =>
  parse(z.object({ resource: z.enum(resources), id: idSchema }), await ctx.params);
export const listNeed = async (_req, ctx) => resourcePermission(await resourceOf(ctx), "list") ?? NOBODY;
export const readNeed = async (_req, ctx) => resourcePermission((await keyOf(ctx)).resource, "read") ?? NOBODY;
export const deleteNeed = async (_req, ctx) => resourcePermission((await keyOf(ctx)).resource, "delete") ?? NOBODY;

export async function createNeed(_req, ctx) {
  return resourcePermission(await resourceOf(ctx), "create") ?? NOBODY;
}

export async function updateNeed(_req, ctx) {
  return resourcePermission((await keyOf(ctx)).resource, "edit") ?? NOBODY;
}
