import { HttpError } from "@/lib/api";

const MODULE_PERMISSIONS = {
  products: { create: "products.create", edit: "products.edit" },
  services: { create: "services.create", edit: "services.edit" },
  categories: { create: "categories.create", edit: "categories.edit" },
  banners: { create: "banners.create", edit: "banners.edit" },
  clients: { create: "clients.create", edit: "clients.edit" },
  pages: { create: "pages.create", edit: "pages.edit" },
  blog: { create: "blog.create", edit: "blog.edit" },
  staff: { create: "staff.create", edit: "staff.edit" },
};

/** Resolve a validated module upload to the permission that protects its create or edit form. */
export function adminImageUploadPermission(module, mode) {
  if (module === "profile") {
    if (mode !== null) throw new HttpError(422, "Profile uploads don't accept a create or edit mode.");
    return null;
  }

  const permissions = MODULE_PERMISSIONS[module];
  if (!permissions) throw new HttpError(422, "Choose a supported upload module.");
  if (mode !== "create" && mode !== "edit") throw new HttpError(422, "Choose whether you are creating or editing this record.");
  return permissions[mode];
}
