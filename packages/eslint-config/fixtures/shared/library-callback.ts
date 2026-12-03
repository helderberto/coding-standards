interface Prices {
  factor: number;
}

export function total(this: Prices, prices: number[], tax: number) {
  return prices.reduce((sum, price, index) => sum + price * (index + 1) * this.factor, tax);
}

export function bookFor({ business, client }: { business: string; client: string }) {
  return `${business}:${client}`;
}
