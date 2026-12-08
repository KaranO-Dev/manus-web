import { redirect } from "next/navigation";
import { PLAY_PATH } from "@/lib/site";

/* The root has no page of its own: it opens the instrument */
export default function Root() {
  redirect(PLAY_PATH);
}
