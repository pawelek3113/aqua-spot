import type { SpotStatus, WaterType } from "@/types/spot";

export const SPOT_STATUS_LABELS: Record<SpotStatus, string> = {
  working: "Działa",
  broken: "Awaria / Brak wody",
  winter_closed: "Wyłączony na zimę",
};

export const WATER_TYPE_LABELS: Record<WaterType, string> = {
  fountain: "Poidełko miejskie",
  tap: "Kranik / Zdrój",
  spring: "Źródełko naturalne",
};
