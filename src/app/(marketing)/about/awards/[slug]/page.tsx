import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AwardDetail from "@/components/about/AwardDetail";
import { getAboutContent, getAwardBySlug } from "@/server/cms/aboutContent";

type Props = { params: Promise<{ slug: string }> };

/* Awards are CMS items, so one added after the build still resolves on demand;
   an unknown address is a 404. */
export async function generateStaticParams() {
  return (await getAboutContent()).awards.items.filter((a) => a.slug).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getAwardBySlug((await params).slug);
  return found ? { title: found.award.title, description: found.award.text || undefined } : {};
}

export default async function AwardPage({ params }: Props) {
  const found = await getAwardBySlug((await params).slug);
  if (!found) notFound();
  return <AwardDetail award={found.award} />;
}
