import type { ArtName } from "./art";

export type Tone = "canopy" | "leaf" | "night" | "bark" | "ivory";

export type Service = {
  slug: string;
  /** The sculpture for this service, in lib/art.ts. */
  art: ArtName;
  tone: Tone;
  title: string;
  line: string;
  /** One entry per line on screen; joined with spaces everywhere else. */
  headline: string[];
  /** Describes the sculpture for people who can’t see it. */
  alt: string;
  intro: string;
  signs: string[];
  builds: { title: string; text: string }[];
  start: string;
};

export const services: Service[] = [
  {
    slug: "custom-software",
    art: "software",
    tone: "canopy",
    title: "Custom software",
    line: "Tools shaped around how one business works: yours.",
    headline: ["Software shaped", "around one business:", "yours"],
    alt: "Two facing chevrons, like a pair of code brackets: the left one oak, the right one brass",
    intro:
      "Off-the-shelf tools ask you to work their way. We watch how the work really happens, then build the tool that fits it.",
    signs: [
      "The real process lives in one person’s head",
      "Three tools hold three versions of the same number",
      "Your team copies data from one screen to another",
    ],
    builds: [
      { title: "Internal tools", text: "Quotes, jobs, approvals and rotas in one place, with the steps your team already knows." },
      { title: "Customer portals", text: "A place for customers to order, check progress and find documents without calling you." },
      { title: "Connections", text: "The systems you keep, passing data to each other so nobody types it twice." },
    ],
    start: "Show us the task that eats the most time. We’ll start there.",
  },
  {
    slug: "erp",
    art: "erp",
    tone: "leaf",
    title: "ERP systems",
    line: "Stock, orders, accounts and people in one place.",
    headline: ["Stock, orders,", "accounts and people", "in one place"],
    alt: "Three stacked layers split down the middle: oak outlines on the left, solid brass on the right",
    intro:
      "An ERP should match the building it runs in. We put it in one part at a time, so work carries on while it grows.",
    signs: [
      "Stock is counted by hand and wrong by Monday",
      "Month end takes a week",
      "Nobody can say what an order cost without asking around",
    ],
    builds: [
      { title: "Stock and purchasing", text: "What you have, where it is, what is running low and what is already on its way." },
      { title: "Orders and dispatch", text: "One order from quote to delivery, with a status everyone reads the same way." },
      { title: "Accounts and people", text: "Invoices, costs, staff and permissions, joined to the work that caused them." },
    ],
    start: "Pick the part that hurts most. The rest joins when it’s ready.",
  },
  {
    slug: "websites",
    art: "websites",
    tone: "ivory",
    title: "Websites",
    line: "Quick to load, clear to read, easy to change yourself.",
    headline: ["Websites that load", "quickly and say", "it clearly"],
    alt: "A browser window split down the middle: an oak frame on the left, a brass page on the right, on an ivory wall",
    intro:
      "Your website is often the first conversation someone has with you. We make it a good one, on any phone and any connection.",
    signs: [
      "Your site looks fine on a laptop and falls apart on a phone",
      "Changing one sentence means emailing somebody",
      "Visitors arrive and leave without getting in touch",
    ],
    builds: [
      { title: "Company sites", text: "Who you are, what you do and how to reach you, designed around your brand." },
      { title: "Online shops", text: "Products, payment and delivery, tied to the stock you really have." },
      { title: "Web apps", text: "Sign-in, dashboards and bookings, built to the same standard as the front page." },
    ],
    start: "Send us the page you’re least proud of. We’ll tell you what we’d change.",
  },
  {
    slug: "mobile-apps",
    art: "mobile",
    tone: "night",
    title: "Mobile apps",
    line: "For the people who do their work standing up.",
    headline: ["Apps for people", "who work", "standing up"],
    alt: "A phone split down the middle: an oak outline on the left, solid brass on the right",
    intro:
      "Warehouses, vans and shop floors don’t have desks. We build apps that work with one hand, in bad light, on a weak signal.",
    signs: [
      "Paper forms are typed up at the end of the day",
      "Drivers and fitters phone in to ask what’s next",
      "Your customers keep asking whether there’s an app",
    ],
    builds: [
      { title: "Field apps", text: "Jobs, photos, signatures and scans that wait for a signal and then send themselves." },
      { title: "Customer apps", text: "Ordering, booking and tracking on iPhone and Android." },
      { title: "Companion apps", text: "The two or three things from your main system that people need on the move." },
    ],
    start: "Tell us who’ll use it and where they’ll be standing.",
  },
  {
    slug: "games",
    art: "games",
    tone: "bark",
    title: "Games",
    line: "Worlds with deep roots.",
    headline: ["Worlds with", "deep roots"],
    alt: "A game controller split down the middle: oak on the left, brass on the right, on a deep brown wall",
    intro:
      "Games are the hardest software to fake: people stay because it feels good, or they leave. We build them with that in mind from the first prototype.",
    signs: [
      "You have a game idea and need people to build it",
      "You want something playable, not another advert",
      "Your training is accurate and nobody finishes it",
    ],
    builds: [
      { title: "Original games", text: "Characters, levels, art and sound for phones, desktop and the web." },
      { title: "Games for brands", text: "Small, well-made games that run in a browser and are worth a second go." },
      { title: "Learning by playing", text: "Training and simulation that people choose to come back to." },
    ],
    start: "Describe the moment you want players to talk about.",
  },
  {
    slug: "problem-solving",
    art: "solve",
    tone: "ivory",
    title: "Problem solving",
    line: "Not sure what you need? Start here.",
    headline: ["Not sure what", "you need?", "Start here"],
    alt: "A light bulb split down the middle: an oak outline on the left, solid brass on the right, on an ivory wall",
    intro:
      "You don’t have to arrive with a specification. Bring the problem in your own words and we’ll work out whether software is the answer.",
    signs: [
      "You know something is slow but not why",
      "You’ve been quoted for something you don’t understand",
      "The last system never quite worked",
    ],
    builds: [
      { title: "A clear look", text: "We follow the work from start to finish and write down where it gets stuck." },
      { title: "A plain plan", text: "What to build, what to leave alone and what to do first, without the jargon." },
      { title: "A small proof", text: "A working piece you can try before you commit to the whole thing." },
    ],
    start: "Describe the problem in a sentence or two. That’s enough to begin.",
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
