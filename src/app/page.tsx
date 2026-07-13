/**
 * Root page — DEMO MODE: middleware already redirects "/" to "/dashboard"
 * before this ever renders. Kept as a fallback redirect only.
 */
import { redirect } from "next/navigation";

export default function RootPage() {
  redirect("/dashboard");
}
