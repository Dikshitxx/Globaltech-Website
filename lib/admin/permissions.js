/** The single admin permission catalog. The database mirrors it, APIs enforce it, and the admin
 * UI renders it. Add new admin operations here first. */

const crud = (many) => [
  ["view", `View ${many}`],
  ["create", `Create ${many}`],
  ["edit", `Edit ${many}`],
  ["delete", `Delete ${many}`],
];

const MODULES = [
  ["dashboard", "Dashboard", [["view", "View dashboard", "Content management overview."]]],
  ["products", "Products", crud("products")],
  ["product", "Product publishing", [["publish", "Publish / unpublish products"]]],
  ["services", "Services", [...crud("services"), ["publish", "Publish / unpublish services"], ["taxonomy", "Manage service categories"]]],
  ["clients", "Clients", [...crud("clients"), ["status", "Activate / deactivate clients", "Control whether client logos appear on the public website.", ["clients.edit"]]]],
  ["team", "Team members", [...crud("team members"), ["publish", "Publish / unpublish team members"]]],
  ["testimonials", "Testimonials", [...crud("testimonials"), ["publish", "Publish / unpublish testimonials"], ["review", "Approve / reject testimonials"]]],
  ["categories", "Categories", crud("categories")],
  ["sections", "Home sections", crud("home sections")],
  ["banners", "Homepage banners", crud("homepage banners")],
  ["pages", "Website pages", [...crud("pages"), ["publish", "Publish / unpublish pages"]]],
  ["blog", "Blog", [...crud("blog posts"), ["publish", "Publish / unpublish posts"], ["taxonomy", "Manage blog categories and tags"]]],
  ["faqs", "FAQs", [...crud("FAQs"), ["publish", "Publish / unpublish FAQs"]]],
  ["reviews", "Reviews", [...crud("reviews"), ["moderate", "Approve / reject reviews"]]],
  [
    "messages",
    "Contact messages",
    [
      ["view", "View contact messages", "Read the inbox and mark messages read or unread."],
      ["reply", "Reply to messages", "Send an email reply from the admin."],
      ["delete", "Delete messages"],
    ],
  ],
  ["newsletters", "Newsletter subscribers", [["view", "View newsletter subscribers", "Search, review and export newsletter subscription records."]]],
  [
    "settings",
    "Site settings",
    [
      ["view", "View site settings", "Contact details, email and reCAPTCHA configuration."],
      ["contact", "Edit contact details"],
      ["smtp", "Edit email (SMTP) settings"],
      ["recaptcha", "Edit reCAPTCHA settings"],
    ],
  ],
  [
    "staff",
    "Admin staff",
    [
      ["view", "View admin staff"],
      ["create", "Create admin staff"],
      ["edit", "Edit admin staff"],
      ["status", "Activate / deactivate staff"],
    ],
  ],
  [
    "roles",
    "Roles",
    [
      ["view", "View roles"],
      ["create", "Create roles"],
      ["edit", "Edit roles"],
      ["delete", "Delete roles"],
      ["permissions", "Manage role permissions"],
    ],
  ],
  [
    "assignments",
    "Role assignment",
    [
      ["view", "View role assignments"],
      ["assign", "Assign roles"],
      ["change", "Change assigned roles"],
      ["remove", "Remove assigned roles"],
    ],
  ],
];

/** @typedef {{key:string, module:string, action:string, label:string, description:string, requires:string[], position:number}} Permission */
/** @type {{key:string, label:string, permissions:Permission[]}[]} */
export const PERMISSION_GROUPS = MODULES.map(([module, label, actions], m) => ({
  key: module,
  label,
  permissions: actions.map(([action, text, description = "", extra = []], a) => ({
    key: `${module}.${action}`,
    module,
    action,
    label: text,
    description,
    requires: [...new Set([...(action === "view" ? [] : [`${module}.view`]), ...extra])],
    position: m * 100 + a,
  })),
}));
/** @type {Permission[]} */
export const PERMISSIONS = PERMISSION_GROUPS.flatMap((g) => g.permissions);
export const PERMISSION_KEYS = PERMISSIONS.map((p) => p.key);
const BY_KEY = new Map(PERMISSIONS.map((p) => [p.key, p]));

/** Self-service actions every active staff account has; they are not part of any role. */
export const SELF_SERVICE = ["View own profile", "Edit own profile and photo", "Change own password"];

const RESERVED = new Set(["superadmin", "superadministrator"]);
export const isReservedRoleName = (name) => RESERVED.has(String(name).toLowerCase().replace(/[^a-z]/g, ""));

/** @param {Iterable<string>} keys */
export function withPrerequisites(keys) {
  const out = new Set();
  const visit = (key) => {
    if (out.has(key) || !BY_KEY.has(key)) return;
    out.add(key);
    BY_KEY.get(key).requires.forEach(visit);
  };
  [...keys].forEach(visit);
  return out;
}

/** @param {string} key */
export function dependents(key) {
  const out = new Set();
  const visit = (current) => {
    for (const permission of PERMISSIONS)
      if (permission.requires.includes(current) && !out.has(permission.key)) {
        out.add(permission.key);
        visit(permission.key);
      }
  };
  visit(key);
  return out;
}

/** @param {Iterable<string>} keys */
export function missingPrerequisites(keys) {
  const set = new Set(keys);
  return [...set].flatMap((key) =>
    (BY_KEY.get(key)?.requires || []).filter((required) => !set.has(required)).map((required) => [key, required]),
  );
}

/** Drop unknown keys and any key whose prerequisites are absent. */
export function effective(keys) {
  const set = new Set([...keys].filter((key) => BY_KEY.has(key)));
  for (let changed = true; changed; ) {
    changed = false;
    for (const key of set)
      if (BY_KEY.get(key).requires.some((required) => !set.has(required))) {
        set.delete(key);
        changed = true;
      }
  }
  return set;
}

const RESOURCE_MODULE = {
  products: "products",
  services: "services",
  categories: "categories",
  banners: "banners",
};

/** @param {string} resource @param {'list'|'read'|'create'|'edit'|'delete'} operation */
export function resourcePermission(resource, operation) {
  const moduleName = RESOURCE_MODULE[resource];
  if (!moduleName) return null;
  return operation === "list" || operation === "read" ? `${moduleName}.view` : `${moduleName}.${operation}`;
}

/** Look up a permission definition by its persisted key. */
export const permissionOf = (key) => BY_KEY.get(key) ?? null;

/** @param {{superAdmin:boolean, permissions:string[]}} access @param {string} key */
export const can = (access, key) => Boolean(access && (access.superAdmin || access.permissions.includes(key)));
