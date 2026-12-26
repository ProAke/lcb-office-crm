import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import PublicSiteLayout from "@/components/PublicSiteLayout";
import AboutPage from "./(public)/about/page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Laem Chabang Inter Auto Tire | ดูแลรถครบวงจร" };

export default async function Home() {
  const session = await getSession();
  if (session) redirect("/dashboard");
  return <PublicSiteLayout><AboutPage /></PublicSiteLayout>;
}
