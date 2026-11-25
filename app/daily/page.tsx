import { Today } from "@/components/Today";
import { readIndex } from "@/lib/data";

export const metadata = { title: "Daily · Rarity NFL" };

export default function Page() {
  return <Today index={readIndex()} />;
}
