export type BlogInlineContent =
  | string
  | {
      label: string;
      href: string;
    };

export type BlogContentBlock =
  | { type: "paragraph"; content: BlogInlineContent[] | string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; ordered?: boolean; items: (BlogInlineContent[] | string)[] }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "code"; code: string; language?: string }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "table"; headers: string[]; rows: string[][] };

export type BlogAuthor = {
  name: string;
  role?: string;
  image?: string;
  imageAlt?: string;
};

export type BlogPost = {
  slug: string;
  status: "draft" | "published";
  demo?: boolean;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  publishedAt: string;
  updatedAt?: string;
  author?: BlogAuthor;
  cover: {
    src: string;
    alt: string;
  };
  featured?: boolean;
  readingTimeMinutes?: number;
  content: BlogContentBlock[];
};

// Add reviewed, published articles here. Drafts remain out of public routes and metadata.
const blogPosts: BlogPost[] = [];

// Demonstration copy is available during local development only. It is excluded from
// production builds unless BLOG_DEMO_CONTENT=true is explicitly set.
const demoBlogPosts: BlogPost[] = [
  {
    slug: "a-practical-guide-to-resilient-digital-workflows",
    status: "published",
    demo: true,
    featured: true,
    title: "A practical guide to building resilient digital workflows",
    excerpt:
      "A considered workflow gives people clear steps, dependable handoffs, and room to respond when the unexpected happens.",
    category: "Technology",
    tags: ["Digital workflows", "Operations", "Planning"],
    publishedAt: "2026-12-14",
    cover: {
      src: "/images/hero/hero-technology.jpg",
      alt: "Abstract blue technology network illustration",
    },
    content: [
      {
        type: "paragraph",
        content:
          "Demo article. A digital workflow is more than a sequence of screens: it describes how work moves between people, decisions, and systems. Mapping that movement makes it easier to spot unclear ownership and repeated effort.",
      },
      { type: "heading", level: 2, text: "Start with the work people do" },
      {
        type: "paragraph",
        content:
          "Begin with one process that matters to the team. Follow a request from its starting point to its finish, and note where information is collected, reviewed, or handed to someone else.",
      },
      {
        type: "list",
        items: [
          "Name the person or team responsible at each step.",
          "Record the information needed to make a decision.",
          "Look for handoffs that depend on memory or repeated entry.",
        ],
      },
      { type: "heading", level: 2, text: "Make the handoffs visible" },
      {
        type: "paragraph",
        content:
          "Useful systems show what is waiting, who owns the next action, and what information is still missing. A simple status vocabulary can make this visible without adding unnecessary complexity.",
      },
      {
        type: "quote",
        text: "A reliable process should make the next useful action clear.",
        attribution: "Demo editorial note",
      },
      { type: "heading", level: 2, text: "Improve one step at a time" },
      {
        type: "paragraph",
        content: [
          "Choose one change, agree on how to evaluate it, and revisit the workflow with the people who use it. For a broader planning framework, see ",
          { label: "the technology roadmap article", href: "/blogs/planning-a-technology-roadmap-in-clear-steps" },
          ".",
        ],
      },
    ],
  },
  {
    slug: "choosing-a-cloud-model-that-fits-the-work",
    status: "published",
    demo: true,
    title: "Choosing a cloud model that fits the work",
    excerpt:
      "Cloud decisions get clearer when teams start with workload needs, operating responsibilities, and the tradeoffs they can support.",
    category: "Technology",
    tags: ["Cloud", "Infrastructure", "Architecture"],
    publishedAt: "2026-12-08",
    cover: {
      src: "/images/cloud-infrastructure.jpg",
      alt: "Digital cloud infrastructure illustration",
    },
    content: [
      {
        type: "paragraph",
        content:
          "Demo article. Cloud is a way to provision and operate technology resources. The useful question is which operating model fits the workload and the team that supports it.",
      },
      { type: "heading", level: 2, text: "Describe the workload first" },
      {
        type: "paragraph",
        content:
          "Write down the workload's access patterns, recovery needs, integrations, and constraints before comparing platforms. This keeps the conversation grounded in what the system has to do.",
      },
      { type: "heading", level: 2, text: "Compare responsibilities" },
      {
        type: "list",
        ordered: true,
        items: [
          "List what the service provider operates and what your team still owns.",
          "Confirm how identity, monitoring, backups, and updates are handled.",
          "Plan how the team will review cost and service needs over time.",
        ],
      },
      { type: "heading", level: 2, text: "Keep a route to change" },
      {
        type: "paragraph",
        content:
          "Document dependencies and export options while the decision is being made. Clear ownership and portable information make later changes easier to plan.",
      },
    ],
  },
  {
    slug: "software-that-stays-maintainable-as-teams-grow",
    status: "published",
    demo: true,
    title: "Software that stays maintainable as teams grow",
    excerpt:
      "Readable code, useful tests, and clear ownership help a product remain understandable as more people contribute.",
    category: "Software Development",
    tags: ["Software quality", "Engineering", "Maintenance"],
    publishedAt: "2026-12-02",
    cover: {
      src: "/images/services/software-development.webp",
      alt: "Glass technology cube with a connected digital network",
    },
    content: [
      {
        type: "paragraph",
        content:
          "Demo article. Maintainability is a shared property of code, documentation, and team habits. It helps the next person understand why a decision was made and how to change it safely.",
      },
      { type: "heading", level: 2, text: "Make intent easy to follow" },
      {
        type: "paragraph",
        content:
          "Prefer names and module boundaries that describe the job being done. Keep comments focused on reasons and constraints that are not obvious from the code itself.",
      },
      { type: "heading", level: 2, text: "Give changes a safety net" },
      {
        type: "list",
        items: [
          "Cover important behavior with tests at the right level.",
          "Keep setup instructions close to the project they describe.",
          "Review changes for a clear purpose and a small enough scope.",
        ],
      },
      { type: "heading", level: 2, text: "Share ownership" },
      {
        type: "paragraph",
        content:
          "Pairing, review, and short decision notes help spread knowledge across a team. When the reason behind a choice is recorded, later contributors have a better starting point.",
      },
    ],
  },
  {
    slug: "the-small-decisions-behind-a-usable-website",
    status: "published",
    demo: true,
    title: "The small decisions behind a usable website",
    excerpt:
      "Clear labels, keyboard-friendly controls, and layouts that adapt to content make everyday web tasks easier to complete.",
    category: "Web Development",
    tags: ["Accessibility", "Responsive design", "User experience"],
    publishedAt: "2026-11-24",
    cover: {
      src: "/images/software-dashboard.jpg",
      alt: "Software dashboard interface on a screen",
    },
    content: [
      {
        type: "paragraph",
        content:
          "Demo article. A usable website lets people understand where they are, what they can do, and what happened after they act. Many of those qualities come from small, consistent decisions.",
      },
      { type: "heading", level: 2, text: "Use labels that explain the result" },
      {
        type: "paragraph",
        content:
          "A button label should tell people what will happen next. Form fields need visible labels, and validation messages should explain how to fix the input.",
      },
      { type: "heading", level: 2, text: "Support more than pointer input" },
      {
        type: "paragraph",
        content:
          "Make interactive controls reachable by keyboard, keep focus visible, and use semantic elements that expose the purpose of each control to assistive technology.",
      },
      { type: "heading", level: 2, text: "Let the layout adapt" },
      {
        type: "paragraph",
        content:
          "Responsive layouts should preserve reading order and useful touch targets as space changes. Test real content lengths so headings, menus, and tables remain usable on narrow screens.",
      },
    ],
  },
  {
    slug: "api-contracts-that-make-integrations-calmer",
    status: "published",
    demo: true,
    title: "API contracts that make integrations calmer",
    excerpt:
      "A clear contract documents expected inputs, outcomes, errors, and ownership so connected systems can change with fewer surprises.",
    category: "Software Development",
    tags: ["APIs", "Integration", "Software design"],
    publishedAt: "2026-11-15",
    cover: {
      src: "/images/services/custom-software.webp",
      alt: "Connected global technology infrastructure around a digital globe",
    },
    content: [
      {
        type: "paragraph",
        content:
          "Demo article. An API contract is an agreement about how one system communicates with another. It should be clear enough for both sides to implement and review independently.",
      },
      { type: "heading", level: 2, text: "Describe requests and responses" },
      {
        type: "paragraph",
        content:
          "Document required fields, optional values, formats, and the meaning of each response. Include a representative example that does not contain private or production data.",
      },
      { type: "heading", level: 2, text: "Make errors useful" },
      {
        type: "code",
        language: "TypeScript",
        code: `type ServiceResult<T> =\n  | { ok: true; value: T }\n  | { ok: false; code: string; message: string };`,
      },
      {
        type: "paragraph",
        content:
          "A predictable error shape helps a client decide whether to show guidance, retry later, or ask a person to review the request.",
      },
      { type: "heading", level: 2, text: "Plan changes explicitly" },
      {
        type: "list",
        items: [
          "Agree on how additions and removals are communicated.",
          "Keep examples and implementation behavior aligned.",
          "Name the team responsible for questions and change review.",
        ],
      },
    ],
  },
  {
    slug: "making-business-reporting-easier-to-act-on",
    status: "published",
    demo: true,
    title: "Making business reporting easier to act on",
    excerpt:
      "Useful reports begin with a decision to support, a shared definition of the data, and a clear next step for the reader.",
    category: "Business & Innovation",
    tags: ["Reporting", "Data", "Decision making"],
    publishedAt: "2026-11-05",
    cover: {
      src: "/images/services/data-analytics.webp",
      alt: "Blue glass bars visualizing business information",
    },
    content: [
      {
        type: "paragraph",
        content:
          "Demo article. A report earns attention when it helps someone answer a question or choose a next action. Start with the decision, then work backward to the information needed.",
      },
      { type: "heading", level: 2, text: "Agree on the question" },
      {
        type: "paragraph",
        content:
          "Clarify the reader, the question, and the time period. A shared definition prevents teams from comparing figures that appear similar but measure different things.",
      },
      { type: "heading", level: 2, text: "Show context alongside values" },
      {
        type: "table",
        headers: ["Report element", "Question it answers"],
        rows: [
          ["Time period", "When was the information collected?"],
          ["Definition", "What does this measure include?"],
          ["Owner", "Who can explain or update the source?"],
        ],
      },
      { type: "heading", level: 2, text: "Make the next step visible" },
      {
        type: "paragraph",
        content:
          "Pair each important view with a short explanation of what deserves attention. If a report has no clear audience or decision, consider whether the information needs a different home.",
      },
    ],
  },
  {
    slug: "everyday-security-habits-for-a-connected-team",
    status: "published",
    demo: true,
    title: "Everyday security habits for a connected team",
    excerpt:
      "Simple, repeatable habits help people notice unusual requests and handle access with care in their daily work.",
    category: "Industry Insights",
    tags: ["Cybersecurity", "Access", "Team practices"],
    publishedAt: "2026-10-28",
    cover: {
      src: "/images/hero/herosecurity.jpg",
      alt: "Blue security shield and connected network elements",
    },
    content: [
      {
        type: "paragraph",
        content:
          "Demo article. Security is part of everyday work, from granting access to checking an unexpected request. Clear processes help people pause and find the right next step.",
      },
      { type: "heading", level: 2, text: "Keep access intentional" },
      {
        type: "paragraph",
        content:
          "Give people the access needed for their responsibilities, review it when those responsibilities change, and remove access when it is no longer needed.",
      },
      { type: "heading", level: 2, text: "Make unusual requests easier to check" },
      {
        type: "list",
        items: [
          "Verify unexpected requests through a known channel.",
          "Use a clear internal path for reporting suspicious activity.",
          "Share short reminders that match the tools people use.",
        ],
      },
      { type: "heading", level: 2, text: "Practice the response" },
      {
        type: "paragraph",
        content:
          "Teams benefit from knowing whom to contact and what information to preserve if something feels wrong. Practice makes those steps easier to recall under pressure.",
      },
    ],
  },
  {
    slug: "planning-a-technology-roadmap-in-clear-steps",
    status: "published",
    demo: true,
    title: "Planning a technology roadmap in clear steps",
    excerpt:
      "A useful roadmap connects business priorities to practical work, visible dependencies, and regular opportunities to adjust.",
    category: "Business & Innovation",
    tags: ["Planning", "Technology", "Business strategy"],
    publishedAt: "2026-10-18",
    cover: {
      src: "/images/hero/herodata.jpg",
      alt: "Blue data visualization and connected technology elements",
    },
    content: [
      {
        type: "paragraph",
        content:
          "Demo article. A technology roadmap is a shared view of priorities and the steps needed to move them forward. It should help people discuss sequence and tradeoffs, not promise certainty.",
      },
      { type: "heading", level: 2, text: "Set the direction" },
      {
        type: "paragraph",
        content:
          "Start with the outcomes the organization wants to support. Gather constraints from the people who operate current systems and from the teams who depend on them.",
      },
      { type: "heading", level: 2, text: "Map dependencies and capacity" },
      {
        type: "list",
        ordered: true,
        items: [
          "Separate essential maintenance from new initiatives.",
          "Identify systems, skills, and decisions each initiative depends on.",
          "Sequence work around the capacity available to deliver and support it.",
        ],
      },
      { type: "heading", level: 2, text: "Review and adapt" },
      {
        type: "paragraph",
        content:
          "Set a regular review point and record why priorities changed. A roadmap stays useful when people can see the assumptions behind it and update them as the situation changes.",
      },
    ],
  },
];

export function getPublishedBlogPosts() {
  const showDemoContent =
    process.env.NODE_ENV !== "production" || process.env.BLOG_DEMO_CONTENT === "true";
  const availablePosts = showDemoContent
    ? [...blogPosts, ...demoBlogPosts]
    : blogPosts;

  return availablePosts
    .filter((post) => post.status === "published")
    .sort((first, second) => second.publishedAt.localeCompare(first.publishedAt));
}

export function getBlogPostBySlug(slug: string) {
  return getPublishedBlogPosts().find((post) => post.slug === slug);
}

export function getBlogCategories(posts = getPublishedBlogPosts()) {
  return [...new Set(posts.map((post) => post.category))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function getFeaturedBlogPost(posts = getPublishedBlogPosts()) {
  return posts.find((post) => post.featured) ?? posts[0];
}

export function getRelatedBlogPosts(post: BlogPost, limit = 3) {
  const categories = new Set([post.category.toLocaleLowerCase()]);
  const tags = new Set(post.tags.map((tag) => tag.toLocaleLowerCase()));

  return getPublishedBlogPosts()
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => {
      const sharedCategory = categories.has(candidate.category.toLocaleLowerCase());
      const sharedTags = candidate.tags.filter((tag) =>
        tags.has(tag.toLocaleLowerCase()),
      ).length;

      return { post: candidate, relevance: Number(sharedCategory) * 2 + sharedTags };
    })
    .filter((candidate) => candidate.relevance > 0)
    .sort(
      (first, second) =>
        second.relevance - first.relevance ||
        second.post.publishedAt.localeCompare(first.post.publishedAt),
    )
    .slice(0, limit)
    .map(({ post: relatedPost }) => relatedPost);
}

export function getReadingTime(post: BlogPost) {
  if (post.readingTimeMinutes) return post.readingTimeMinutes;

  const words = post.content.reduce((total, block) => {
    const inlineText = (content: BlogInlineContent[] | string) =>
      typeof content === "string"
        ? content
        : content.map((part) => (typeof part === "string" ? part : part.label)).join(" ");
    const text =
      block.type === "paragraph"
        ? inlineText(block.content)
        : block.type === "heading" || block.type === "quote"
          ? block.text
          : block.type === "list"
            ? block.items.map(inlineText).join(" ")
            : block.type === "code"
              ? block.code
              : block.type === "table"
                ? [...block.headers, ...block.rows.flat()].join(" ")
                : block.caption ?? "";

    return total + text.trim().split(/\s+/).filter(Boolean).length;
  }, 0);

  return Math.max(1, Math.ceil(words / 220));
}

export function getArticleHeadings(post: BlogPost) {
  const usedIds = new Map<string, number>();

  return post.content.flatMap((block, blockIndex) => {
    if (block.type !== "heading") return [];

    const baseId = block.text
      .toLocaleLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "section";
    const duplicateCount = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, duplicateCount + 1);

    return [
      {
        id: duplicateCount ? `${baseId}-${duplicateCount + 1}` : baseId,
        text: block.text,
        level: block.level,
        blockIndex,
      },
    ];
  });
}

export function formatBlogDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}
