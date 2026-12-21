const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function formatUsd(value: number): string {
  if (!Number.isFinite(value)) {
    throw new RangeError("USD amount must be a finite number.");
  }

  return usdFormatter.format(value);
}
