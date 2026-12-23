import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LoopPage } from "@/components/LoopPage";
import { findLoop, loops } from "@/lib/loops";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => loops.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const loop = findLoop((await params).slug);
  return loop ? { title: `${loop.name}, ${loop.genre} drum loop at ${loop.bpm} BPM`, description: loop.about } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!findLoop(slug)) notFound();
  return <LoopPage slug={slug} />;
}
