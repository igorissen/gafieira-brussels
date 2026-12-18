import { getDictionary } from "../content/dictionary";
import { PRICES } from "../content/pricing";
import type { Locale } from "../content/types";
import { formatMoney } from "../lib/formatMoney";

/** Composes the prototype's price sentence from copy and structured amounts. */
export function PriceLine({ locale }: { readonly locale: Locale }) {
  const { price } = getDictionary(locale).dates;

  return (
    <p>
      {price.label}{" "}
      <strong>
        {formatMoney(PRICES.perHour.withSubscription, locale, PRICES.currency)}
        {price.unit}
      </strong>{" "}
      {price.withSubscription} ·{" "}
      <strong>
        {formatMoney(
          PRICES.perHour.withoutSubscription,
          locale,
          PRICES.currency,
        )}
        {price.unit}
      </strong>{" "}
      {price.withoutSubscription}
    </p>
  );
}
