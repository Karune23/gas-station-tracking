export interface FuelType {
  code: string;
  label: string;
}

/** Codes carburant utilisés par carbu.com. */
export const FUEL_TYPES: FuelType[] = [
  { code: "E10", label: "Super 95 (E10)" },
  { code: "SP98", label: "Super 98 (E5)" },
  { code: "E10_98", label: "Super 98 (E10)" },
  { code: "GO", label: "Diesel (B7)" },
  { code: "DB10", label: "Diesel (B10)" },
  { code: "DXTL", label: "Diesel (XTL)" },
  { code: "GO_plus", label: "Diesel+" },
  { code: "GPL", label: "LPG" },
  { code: "CNG", label: "CNG" },
];

export function isFuelCode(code: string): boolean {
  return FUEL_TYPES.some((fuel) => fuel.code === code);
}
