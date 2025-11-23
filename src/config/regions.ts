import type { Region, RegionAggregates, RegionId, ElementKey } from "../types";
import { ELEMENT_KEYS } from "../types";
import { ELEMENT_MODEL } from "./elements";

export const REGIONS: Region[] = [
  {
    id: "ru_siberia",
    country: "Россия",
    name: "Сибирь",
    exampleCity: "Новосибирск",
  },
  {
    id: "ru_moscow",
    country: "Россия",
    name: "Центральный регион",
    exampleCity: "Москва",
  },
  {
    id: "eu_central",
    country: "Европа",
    name: "Центральная Европа",
    exampleCity: "Берлин",
  },
  {
    id: "us_east",
    country: "США",
    name: "Восточное побережье",
    exampleCity: "Нью-Йорк",
  },
];

export function createInitialAggregates(): RegionAggregates {
  const agg: Partial<RegionAggregates> = {};
  REGIONS.forEach((r) => {
    const byElem: Partial<Record<ElementKey, any>> = {};
    ELEMENT_KEYS.forEach((el) => {
      const trendAdjust = ELEMENT_MODEL[el].regionAdjust[r.id as RegionId] ?? 0;
      if (trendAdjust < 0) {
        byElem[el] = { low: 5, normal: 3, high: 2 };
      } else if (trendAdjust > 0) {
        byElem[el] = { low: 2, normal: 3, high: 5 };
      } else {
        byElem[el] = { low: 3, normal: 4, high: 3 };
      }
    });
    agg[r.id] = byElem as any;
  });
  return agg as RegionAggregates;
}
