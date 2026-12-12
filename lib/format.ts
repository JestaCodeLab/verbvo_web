/** An amount in the currency's smallest unit (cents) as text: $153, or 153 GHS for other currencies. */
export function formatAmount(minor: number, currency: string) {
  const major = minor / 100;
  const text = major.toLocaleString("en-US", {
    minimumFractionDigits: major % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return currency === "USD" ? `$${text}` : `${text} ${currency}`;
}
