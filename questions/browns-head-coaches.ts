import { defineQuestion } from "../scripts/lib/spec";
import { headCoaches } from "../scripts/lib/queries";

export default defineQuestion({
  id: "browns-head-coaches",
  prompt: "Name a Browns head coach since 1999",
  category: "Coaches",
  note: "Interim coaches count. 1999 to present.",
  candidates: () => headCoaches(["CLE"]),
});
