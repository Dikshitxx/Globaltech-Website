import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "p", "div", "br", "hr", "h2", "h3", "h4", "strong", "b", "em", "i",
  "u", "s", "strike", "del", "ul", "ol", "li", "blockquote", "pre", "code",
  "a", "table", "thead", "tbody", "tr", "th", "td", "img",
];
const BLOCK_STYLES = {
  "text-align": [/^(left|right|center|justify)$/],
  "margin-left": [/^(0|[1-9]\d{0,2}px)$/],
  "margin-right": [/^(0|[1-9]\d{0,2}px)$/],
};

/** Keep local links and the formats the Summernote editor creates. */
export function cleanRichText(input, { allowImages = false } = {}) {
  if (typeof input !== "string") return "";

  const allowedTags = allowImages ? ALLOWED_TAGS : ALLOWED_TAGS.filter((tag) => tag !== "img");
  return sanitizeHtml(input, {
    allowedTags,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      p: ["style"],
      div: ["style"],
      h2: ["style"],
      h3: ["style"],
      h4: ["style"],
      blockquote: ["style"],
      ul: ["style"],
      ol: ["start", "style"],
      li: ["style"],
      th: ["colspan", "rowspan", "style"],
      td: ["colspan", "rowspan", "style"],
      ...(allowImages ? { img: ["src", "alt", "title", "width", "height", "style"] } : {}),
    },
    allowedStyles: {
      p: BLOCK_STYLES,
      div: BLOCK_STYLES,
      h2: BLOCK_STYLES,
      h3: BLOCK_STYLES,
      h4: BLOCK_STYLES,
      blockquote: BLOCK_STYLES,
      ul: { "margin-left": BLOCK_STYLES["margin-left"], "margin-right": BLOCK_STYLES["margin-right"] },
      ol: { "margin-left": BLOCK_STYLES["margin-left"], "margin-right": BLOCK_STYLES["margin-right"] },
      li: { "margin-left": BLOCK_STYLES["margin-left"], "margin-right": BLOCK_STYLES["margin-right"] },
      th: { "text-align": BLOCK_STYLES["text-align"] },
      td: { "text-align": BLOCK_STYLES["text-align"] },
      ...(allowImages
        ? {
            img: {
              width: [/^\d{1,4}(?:px|%)?$/],
              height: [/^\d{1,4}(?:px|%)?$/],
              float: [/^(left|right|none)$/],
            },
          }
        : {}),
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesAppliedToAttributes: ["href", "src"],
    allowProtocolRelative: false,
    exclusiveFilter: (frame) => frame.tag === "img" && !frame.attribs.src,
    transformTags: {
      a: (tagName, attributes) => {
        const target = attributes.target === "_blank" ? "_blank" : undefined;
        return {
          tagName,
          attribs: {
            ...(attributes.href ? { href: attributes.href } : {}),
            ...(target ? { target, rel: "noopener noreferrer" } : {}),
          },
        };
      },
      ...(allowImages
        ? {
            img: (tagName, attributes) => {
              const src = attributes.src || "";
              const safeLocalImage = /^\/(?:media|images)\/[\w./()-]+$/.test(src) && !src.includes("..");
              return {
                tagName,
                attribs: safeLocalImage
                  ? {
                      src,
                      ...(attributes.alt ? { alt: attributes.alt.slice(0, 255) } : {}),
                      ...(attributes.title ? { title: attributes.title.slice(0, 255) } : {}),
                      ...(attributes.width ? { width: attributes.width } : {}),
                      ...(attributes.height ? { height: attributes.height } : {}),
                      ...(attributes.style ? { style: attributes.style } : {}),
                    }
                  : {},
              };
            },
          }
        : {}),
    },
  }).trim();
}
