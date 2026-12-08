import { LocalRulesPage, localRulesMetadata } from "@/components/local-rules-page";

export const metadata = localRulesMetadata("germany");

export default function Page() {
  return <LocalRulesPage slug="germany" />;
}
