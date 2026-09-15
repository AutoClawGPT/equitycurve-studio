import { readFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "configs");
const files = readdirSync(dir).filter((f) => f.endsWith(".dbc.json"));

let failed = 0;
for (const f of files) {
  const raw = readFileSync(join(dir, f), "utf8");
  const j = JSON.parse(raw);
  const errs = [];
  if (!j.quoteMint) errs.push("missing quoteMint");
  if (!j.quoteSymbol) errs.push("missing quoteSymbol");
  if (!j.dbcConfig) errs.push("missing dbcConfig");
  else {
    if (j.dbcConfig.migration?.migrationOption !== 1)
      errs.push("migrationOption must be 1 (DAMM v2)");
    if (j.dbcConfig.token?.tokenQuoteDecimal !== 8)
      errs.push("tokenQuoteDecimal expected 8 for xStocks");
    const ld = j.dbcConfig.liquidityDistribution || {};
    const lock =
      (ld.partnerPermanentLockedLiquidityPercentage || 0) +
      (ld.creatorPermanentLockedLiquidityPercentage || 0);
    if (lock < 10) errs.push(`permanent lock ${lock}% < 10%`);
    if (!j.dbcConfig.requiresTokenBadge)
      errs.push("requiresTokenBadge should be true for stock quotes");
  }
  if (errs.length) {
    console.error(`FAIL ${f}:`, errs.join("; "));
    failed++;
  } else {
    console.log(`OK   ${f}`);
  }
}
if (!files.length) {
  console.error("No configs found");
  process.exit(1);
}
process.exit(failed ? 1 : 0);
