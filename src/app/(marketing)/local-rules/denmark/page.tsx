import { LocalRulesPage, localRulesMetadata } from "@/components/local-rules-page";

export const metadata = localRulesMetadata("denmark");

export default function Page() {
  return <LocalRulesPage slug="denmark" />;
}
