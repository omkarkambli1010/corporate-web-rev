import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CsrDetail from "@/components/about/CsrDetail";
import { getAboutContent, getActivityBySlug } from "@/server/cms/aboutContent";

type Props = { params: Promise<{ slug: string }> };

/* Activities are CMS items, so one added after the build still resolves on
   demand; an unknown address is a 404. */
export async function generateStaticParams() {
  return (await getAboutContent()).csr.items.map((a) => ({ slug: a.key }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const activity = await getActivityBySlug((await params).slug);
  return activity ? { title: activity.title, description: activity.text || undefined } : {};
}

export default async function CsrPage({ params }: Props) {
  const activity = await getActivityBySlug((await params).slug);
  if (!activity) notFound();
  return <CsrDetail activity={activity} />;
}
