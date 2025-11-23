import type { Lab } from "../types";

export const LABS: Lab[] = [
  {
    id: "lab1",
    name: "Лаборатория микроэлементного профиля №1",
    city: "Новосибирск",
    regionId: "ru_siberia",
    turnaround: "3–5 дней",
  },
  {
    id: "lab2",
    name: "Центр элементного анализа",
    city: "Москва",
    regionId: "ru_moscow",
    turnaround: "4–6 дней",
  },
  {
    id: "lab3",
    name: "Европейский центр нутриентного статуса",
    city: "Берлин",
    regionId: "eu_central",
    turnaround: "3–5 дней",
  },
  {
    id: "lab4",
    name: "Atlantic Trace Elements Lab",
    city: "Нью-Йорк",
    regionId: "us_east",
    turnaround: "5–7 дней",
  },
];
