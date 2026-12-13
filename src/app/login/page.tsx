import { redirect } from "next/navigation";

// Static redirect stub retained so bookmarked /login URLs land cleanly on /courses without middleware.
export default function LoginPage() {
  redirect("/courses");
}
