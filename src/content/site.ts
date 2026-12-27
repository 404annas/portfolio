/** Every word and fact on the site lives here. Edit this file to change copy. */
export const site = {
  name: "Muhammad Annas Khan",
  role: "Software engineer",
  city: "Karachi, Pakistan",
  email: "m.annaskhan.601@gmail.com",
  github: "https://github.com/404annas",
  linkedin: "https://www.linkedin.com/in/muhammad-annaskhan",
  intro:
    "I build AI-powered products and full-stack applications, from first idea to live deployment. I help startups and businesses automate manual work, get answers from their own data, and launch web and mobile apps.",
  description:
    "Muhammad Annas Khan is a software engineer building AI-powered products, full-stack web and mobile apps, and Microsoft business solutions for startups and businesses.",
};

/** Choices in the contact form. */
export const topics = ["AI", "Web or mobile", "Microsoft", "A role"];

export const sections = [
  { id: "skills", label: "What I do" },
  { id: "work", label: "Work" },
  { id: "process", label: "How I work" },
  { id: "experience", label: "Experience" },
];

/** The paragraph under each section heading. */
export const lead = {
  work: "Live booking, shared finance, online retail and task management. Products I built from the ground up to solve everyday problems.",
  repos: "More of my work across AI, mobile and web, from retrieval pipelines to community apps. The code for most of it is open to read.",
  process: "This is how I approach every product. I use Claude and Cursor throughout, but I never just prompt and hope the system holds together. I decide the architecture, the database and the tests first, and AI builds inside that plan.",
  experience: "Professional and freelance work across the full product cycle, from understanding the requirement to releasing and improving the finished software.",
  tools: "The languages, frameworks and platforms I use to design, build, test and release software.",
  contact: "Tell me about your project or the role you are hiring for. I am available for freelance, remote and long-term work.",
};

/** `form` is the index of the 3D formation shown beside the text. */
export const capabilities = [
  {
    form: 2,
    title: "AI that answers from your own data",
    body: "Retrieval pipelines that find the right passage before the model speaks, LLM features inside products you already run, and n8n workflows that take over the repetitive steps.",
    tools: "LangChain, LangGraph, RAG, embeddings, pgvector, n8n",
  },
  {
    form: 3,
    title: "Full-stack products, every layer",
    body: "Interface, API and database built to fit each other. SaaS platforms, dashboards and cross-platform mobile apps, with sign-in, payments and live updates handled.",
    tools: "Next.js, React Native, Node.js, NestJS, Python, PostgreSQL, MongoDB",
  },
  {
    form: 4,
    title: "Business apps on Microsoft",
    body: "Custom apps for teams that already live in Microsoft, so records, approvals and reporting sit in one system instead of a folder of spreadsheets.",
    tools: "Power Apps Code Apps, Power Platform, Dataverse, Dynamics 365",
  },
  {
    form: 5,
    title: "Delivery that keeps moving",
    body: "Containers, automated tests and pipelines, so a merged change reaches production the same way every time.",
    tools: "Docker, GitHub Actions, Playwright, AWS, Linode, Infomaniak, Vercel",
  },
];

/** How a product gets made. The habits beside each step are in Process.tsx, matched by `id`. */
export const process = [
  { id: "plan", title: "I plan before I code", body: "I start every project with a README and an implementation plan. The client reads it and agrees before any code exists." },
  { id: "data", title: "I pick the database for the data", body: "Each project gets the database that suits it, not the one I used last. I decide the type, the number and the hosting before writing a query." },
  { id: "schema", title: "I draw the schema first", body: "I prefer to find mistakes in an ERD, where fixing them means moving a line. After launch it means moving real data." },
  { id: "system", title: "I design the whole system", body: "Caching, load balancing, image and icon sizes, build time and page speed are part of the design, not repairs for later." },
  { id: "build", title: "I build one feature at a time", body: "I believe in agile. Claude and Cursor get the plan, the schema and a single feature. I review the code, test it and show it to the client. The next feature starts after approval." },
  { id: "test", title: "I test in three ways", body: "Automated tests catch what breaks, manual testing catches what feels wrong, and load testing shows how much the system can take." },
  { id: "ship", title: "I ship without surprises", body: "By launch day every part has already been approved and tested, so going live is a routine step." },
] as const;

export type DemoId = "seats" | "ledger" | "shop" | "board";

export const projects: {
  name: string;
  line: string;
  body: string;
  stack: string;
  href?: string;
  demo: DemoId;
  tone: "amber" | "paper" | "teal" | "mist";
}[] = [
  {
    name: "MTS Webinar",
    line: "Seats that update for everyone at once",
    body: "A raffle and webinar platform for premium gear. Players reserve seats live and upload payment proof; admins approve it from their own dashboard. Covered by Playwright and API tests.",
    stack: "Next.js, TypeScript, Express, MongoDB, Redis, Pusher",
    demo: "seats",
    tone: "amber",
  },
  {
    name: "Finantic",
    line: "One set of books, shared safely",
    body: "A finance manager for groups. Each person gets a role that decides what they can change, scheduled payments run on their own, and the API is validated and rate limited.",
    stack: "React, Express, MongoDB, TanStack Query, Node-Cron",
    href: "https://finantic-manager.vercel.app/",
    demo: "ledger",
    tone: "paper",
  },
  {
    name: "Dairy Drop",
    line: "A dairy shop from shelf to doorstep",
    body: "An online store with catalog, cart, orders and reviews. Customers pay by card or cash on delivery, and staff run products, stock and customers from an admin dashboard.",
    stack: "React, Node.js, MongoDB, Stripe, WebSockets, Linode",
    href: "https://dairy-drop-ecom.vercel.app/",
    demo: "shop",
    tone: "teal",
  },
  {
    name: "LifeFlow",
    line: "The same tasks, seen three ways",
    body: "A task manager where list, Kanban board and calendar all read from one source. Includes onboarding, multiple roles and an admin area.",
    stack: "Next.js, PostgreSQL, Supabase, TanStack Query",
    href: "https://lifeflow-tasks.vercel.app/",
    demo: "board",
    tone: "mist",
  },
];

export const repos = [
  { name: "RAG pipelines", what: "Hybrid search, reranking and history-aware answers", tech: "Python, LangChain", href: "https://github.com/404annas/rag-langchain" },
  { name: "RoohSpace", what: "Community map of nearby places to pray", tech: "TypeScript, React", href: "https://github.com/404annas/rooh-space-frontend" },
  { name: "MacroZone", what: "Daily meal tracker for phones", tech: "React Native, Expo", href: "https://github.com/404annas/macrozone" },
  { name: "Open Sense", what: "Site for a film production company", tech: "Next.js", href: "https://open-senses.vercel.app" },
  { name: "Islamic Global Institute", what: "Backend for a learning platform", tech: "Node.js", href: "https://github.com/404annas/islamic-global-backend" },
];

export const experience = [
  {
    company: "Techxudo",
    role: "Junior Software Engineer",
    when: "Mar 2025 – now",
    body: "Joined as an associate and moved up in June 2025. I build features across Next.js, NestJS and PostgreSQL, write the Playwright suites, and automate releases with GitHub Actions. Code optimizations raised Lighthouse performance scores by 20%.",
  },
  {
    company: "Freelance",
    role: "Full-stack developer",
    when: "Jan 2024 – now",
    body: "More than five full-stack projects taken from client brief to live deployment, including authentication, Sanity CMS and Stripe payments.",
  },
  { company: "CodeAlpha", role: "Web developer", when: "Jan – Mar 2025", body: "" },
  { company: "Prodigy InfoTech", role: "Back-end developer", when: "Dec 2024 – Jan 2025", body: "" },
];

export const education = {
  degree: "BS Computer Science",
  school: "UBIT, University of Karachi",
  when: "2023 – 2026, graduated",
  certificates: ["Google AI Certificate", "Web Forces, Procom ’26", "Web Nexus"],
};

/** Keycaps. `icon` is a file in /public/icons; Microsoft tools have no free icon. */
export const keys: { label: string; icon?: string; wide?: boolean }[] = [
  { label: "React", icon: "react" },
  { label: "Next.js", icon: "nextdotjs" },
  { label: "TypeScript", icon: "typescript" },
  { label: "Tailwind", icon: "tailwindcss" },
  { label: "Node.js", icon: "nodedotjs" },
  { label: "NestJS", icon: "nestjs" },
  { label: "Express", icon: "express" },
  { label: "Python", icon: "python" },
  { label: "FastAPI", icon: "fastapi" },
  { label: "LangChain", icon: "langchain" },
  { label: "LangGraph", icon: "langgraph" },
  { label: "n8n", icon: "n8n" },
  { label: "Claude", icon: "claude" },
  { label: "Cursor", icon: "cursor" },
  { label: "PostgreSQL", icon: "postgresql" },
  { label: "MongoDB", icon: "mongodb" },
  { label: "Prisma", icon: "prisma" },
  { label: "Supabase", icon: "supabase" },
  { label: "Power Platform", icon: "powerapps", wide: true },
  { label: "Dataverse", icon: "dataverse" },
  { label: "Dynamics 365", icon: "dynamics365", wide: true },
  { label: "Redis", icon: "redis" },
  { label: "Docker", icon: "docker" },
  { label: "Playwright", icon: "playwright" },
  { label: "Actions", icon: "githubactions" },
  { label: "Vercel", icon: "vercel" },
  { label: "Linode", icon: "akamai" },
  { label: "Stripe", icon: "stripe" },
];
