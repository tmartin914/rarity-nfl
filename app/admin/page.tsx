import { Admin } from "@/components/Admin";
import { readIndex } from "@/lib/data";

export const metadata = { title: "Admin · Rarity NFL", robots: { index: false, follow: false } };

export default function Page() {
  return <Admin index={readIndex()} />;
}
