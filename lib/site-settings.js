const contactDefaults = {
  email: "",
  phone: "",
  whatsapp: "",
  hours: "",
  address: "",
  mapUrl: "",
  mapEmbed: "",
  instagram: "",
  facebook: "",
  tiktok: "",
  youtube: "",
  formEnabled: true,
  autoReply: false,
  notifyEmail: "",
};

export async function readContactSettings() {
  return { ...contactDefaults };
}

export async function readSmtpSettings() {
  return {
    enabled: false,
    host: "",
    port: "587",
    encryption: "tls",
    username: "",
    password: "",
    clearPassword: false,
    fromName: "",
    fromEmail: "",
    hasPassword: false,
    passwordUnreadable: false,
  };
}

export async function readRecaptchaSettings() {
  return {
    enabled: false,
    version: "v2",
    siteKey: "",
    secretKey: "",
    minScore: 0.5,
    forms: { contact: false, demo: false, review: false },
    hasSecret: false,
    secretUnreadable: false,
  };
}
