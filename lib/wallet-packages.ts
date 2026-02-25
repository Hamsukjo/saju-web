export type CoinPackage = {
  id: string;
  name: string;
  coins: number;
  bonusCoins: number;
  priceKrw: number;
};

export const COIN_PACKAGES: CoinPackage[] = [
  { id: "starter", name: "스타터", coins: 10, bonusCoins: 0, priceKrw: 990 },
  { id: "value", name: "밸류", coins: 30, bonusCoins: 3, priceKrw: 2900 },
  { id: "pro", name: "프로", coins: 50, bonusCoins: 8, priceKrw: 4900 },
];

export function getCoinPackageById(id: string): CoinPackage | undefined {
  return COIN_PACKAGES.find((pkg) => pkg.id === id);
}
