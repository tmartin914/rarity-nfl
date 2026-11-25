import { AllQuestions } from "@/components/AllQuestions";
import { readIndex } from "@/lib/data";

export const metadata = { title: "All Questions · Rarity NFL" };

export default function Page() {
  return <AllQuestions index={readIndex()} />;
}
