/**
 * Company details. This is the one file to edit when they change.
 * Anything left empty stays off the site; nothing shows as a blank.
 */
export const site = {
  name: "OaKDuO Technologies",
  shortName: "OaKDuO",
  tagline: "Solid software. Room to grow.",
  description:
    "OaKDuO Technologies designs and builds custom software, ERP systems, websites, mobile apps and games around the way your company works.",
  email: "",
  phone: "",
  address: "",
  social: [] as { label: string; href: string }[],
};

function resolveUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const siteUrl = resolveUrl().replace(/\/$/, "");
