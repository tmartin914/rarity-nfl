import { Home } from "@/components/Home";
import { readIndex } from "@/lib/data";

export default function Page() {
  return <Home index={readIndex()} />;
}
