import { LocalRulesPage, localRulesMetadata } from "@/components/local-rules-page";

export const metadata = localRulesMetadata("sweden");

export default function Page() {
  return <LocalRulesPage slug="sweden" />;
}
