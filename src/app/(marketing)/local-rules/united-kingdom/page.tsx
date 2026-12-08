import { LocalRulesPage, localRulesMetadata } from "@/components/local-rules-page";

export const metadata = localRulesMetadata("united-kingdom");

export default function Page() {
  return <LocalRulesPage slug="united-kingdom" />;
}
