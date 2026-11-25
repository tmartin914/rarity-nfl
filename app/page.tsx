import { Today } from "@/components/Today";
import { readIndex } from "@/lib/data";

export default function Page() {
  return <Today index={readIndex()} />;
}
