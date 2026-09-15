import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export function TokenBadgeBanner({
  required = true,
  present = null,
}: {
  required?: boolean;
  present?: boolean | null;
}) {
  if (!required) return null;

  if (present === true) {
    return (
      <Alert variant="success" className="flex items-start gap-3">
        <Badge variant="success">Token Badge</Badge>
        <span>
          DBC Token Badge detected for this stock quote mint. Safe to proceed with createConfig / createPool (pass tokenBadge remaining accounts).
        </span>
      </Alert>
    );
  }

  if (present === false) {
    return (
      <Alert variant="danger" className="flex items-start gap-3">
        <Badge variant="danger">Badge required</Badge>
        <span>
          No DBC Token Badge found for this Token-2022 stock quote. Contact Meteora before mainnet pool create — do not fail opaquely.
        </span>
      </Alert>
    );
  }

  return (
    <Alert variant="warn" className="flex items-start gap-3">
      <Badge variant="warn">Token Badge awareness</Badge>
      <span>
        Stock quotes (xStocks) often need a DBC Token Badge. Verify via{" "}
        <code className="text-amber-100">deriveTokenBadgeAddress</code> /{" "}
        <code className="text-amber-100">client.state.getTokenBadge</code> before
        submitting. Migration keepers require ~$750 USD equivalent. DAMM v2 only
        — no RateLimiter.
      </span>
    </Alert>
  );
}
