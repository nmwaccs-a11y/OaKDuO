import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Contact } from "@/components/Contact";
import { ServiceHero, ServiceBody, NextService } from "@/components/ServicePage";
import { getService, services } from "@/lib/services";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = getService((await params).slug);
  if (!service) return {};
  const path = `/services/${service.slug}`;
  return {
    title: service.title,
    description: service.intro,
    alternates: { canonical: path },
    openGraph: { title: service.headline.join(" "), description: service.intro, url: path },
    twitter: { title: service.headline.join(" "), description: service.intro },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const index = services.findIndex((s) => s.slug === slug);
  if (index < 0) notFound();
  const service = services[index];
  return (
    <>
      <ServiceHero service={service} />
      <ServiceBody service={service} />
      <NextService service={services[(index + 1) % services.length]} />
      <Contact topic={service.title} heading={service.slug === "games" ? "What do you want to make?" : undefined} />
    </>
  );
}
