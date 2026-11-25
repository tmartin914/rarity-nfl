import { defineQuestion } from "../scripts/lib/spec";
import { headCoaches } from "../scripts/lib/queries";

export default defineQuestion({
  id: "raiders-head-coaches",
  prompt: "Name a Raiders head coach since 1999",
  category: "Coaches",
  note: "Oakland or Las Vegas. Interim coaches count. 1999 to present.",
  candidates: () => headCoaches(["OAK", "LV"]),
});
