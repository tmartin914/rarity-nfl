import { notFound } from "next/navigation";
import { Play } from "@/components/Play";
import { readIndex, readQuestion } from "@/lib/data";

export function generateStaticParams() {
  return readIndex().questions.map((q) => ({ id: q.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const q = readQuestion((await params).id);
  return { title: q ? `${q.prompt} · Rarity NFL` : "Rarity NFL" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const question = readQuestion((await params).id);
  if (!question) notFound();
  return <Play question={question} />;
}
