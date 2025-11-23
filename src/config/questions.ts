import type { Question } from "../types";

export const QUESTIONS: Question[] = [
  // Питание
  {
    id: "food_fish",
    group: "Питание",
    text: "Как часто вы едите рыбу и морепродукты?",
    options: [
      { id: "never", label: "Почти никогда" },
      { id: "rare", label: "1 раз в неделю или реже" },
      { id: "often", label: "2–3 раза в неделю" },
      { id: "very_often", label: "4+ раз в неделю" },
    ],
  },
  {
    id: "food_red_meat",
    group: "Питание",
    text: "Как часто вы едите красное мясо?",
    options: [
      { id: "never", label: "Почти никогда" },
      { id: "rare", label: "1 раз в неделю" },
      { id: "often", label: "2–3 раза в неделю" },
      { id: "very_often", label: "4+ раз в неделю" },
    ],
  },
  {
    id: "food_dairy",
    group: "Питание",
    text: "Как часто вы употребляете молочные продукты?",
    options: [
      { id: "never", label: "Почти никогда" },
      { id: "rare", label: "1–2 раза в неделю" },
      { id: "regular", label: "3–5 раз в неделю" },
      { id: "daily", label: "Ежедневно" },
    ],
  },
  {
    id: "food_veggies",
    group: "Питание",
    text: "Как часто в вашем рационе есть овощи?",
    options: [
      { id: "rare", label: "Реже 1 раза в день" },
      { id: "sometimes", label: "1 раз в день" },
      { id: "often", label: "2–3 раза в день" },
      { id: "very_often", label: "Практически в каждом приёме пищи" },
    ],
  },
  {
    id: "food_nuts",
    group: "Питание",
    text: "Как часто вы едите орехи и семена?",
    options: [
      { id: "never", label: "Почти никогда" },
      { id: "rare", label: "1–2 раза в неделю" },
      { id: "often", label: "3–5 раз в неделю" },
      { id: "very_often", label: "Ежедневно" },
    ],
  },
  {
    id: "food_grains",
    group: "Питание",
    text: "Как часто вы едите крупы и цельные злаки?",
    options: [
      { id: "rare", label: "Реже 1 раза в неделю" },
      { id: "sometimes", label: "1–2 раза в неделю" },
      { id: "often", label: "3–5 раз в неделю" },
      { id: "very_often", label: "Ежедневно" },
    ],
  },
  {
    id: "food_sweets",
    group: "Питание",
    text: "Как часто вы употребляете сладости и фастфуд?",
    options: [
      { id: "rare", label: "Редко" },
      { id: "sometimes", label: "1–2 раза в неделю" },
      { id: "often", label: "3–5 раз в неделю" },
      { id: "daily", label: "Практически каждый день" },
    ],
  },
  // Напитки и привычки
  {
    id: "drinks_caffeine",
    group: "Напитки и привычки",
    text: "Сколько чашек кофе/чая/энергетиков вы пьёте в день?",
    options: [
      { id: "0", label: "0" },
      { id: "1", label: "1" },
      { id: "2_3", label: "2–3" },
      { id: "4_plus", label: "4 и более" },
    ],
  },
  {
    id: "drinks_alcohol",
    group: "Напитки и привычки",
    text: "Как часто вы употребляете алкоголь?",
    options: [
      { id: "never", label: "Никогда" },
      { id: "rare", label: "Редко" },
      { id: "weekly", label: "1–2 раза в неделю" },
      { id: "often", label: "Чаще" },
    ],
  },
  {
    id: "smoking",
    group: "Напитки и привычки",
    text: "Курите ли вы?",
    options: [
      { id: "no", label: "Нет" },
      { id: "yes", label: "Да" },
    ],
  },
  // Образ жизни
  {
    id: "lifestyle_stress",
    group: "Образ жизни",
    text: "Как вы оцениваете свой уровень стресса?",
    options: [
      { id: "low", label: "Низкий" },
      { id: "medium", label: "Средний" },
      { id: "high", label: "Высокий" },
    ],
  },
  {
    id: "lifestyle_activity",
    group: "Образ жизни",
    text: "Как часто вы занимаетесь физической активностью?",
    options: [
      { id: "none", label: "Практически нет" },
      { id: "1_2", label: "1–2 раза в неделю" },
      { id: "3_5", label: "3–5 раз в неделю" },
      { id: "daily", label: "Ежедневно" },
    ],
  },
  {
    id: "lifestyle_sleep",
    group: "Образ жизни",
    text: "Сколько часов сна вы получаете в среднем?",
    options: [
      { id: "less_6", label: "Менее 6 часов" },
      { id: "6_7", label: "6–7 часов" },
      { id: "7_8", label: "7–8 часов" },
      { id: "more_8", label: "Более 8 часов" },
    ],
  },
  // Самочувствие
  {
    id: "symptoms_fatigue",
    group: "Самочувствие",
    text: "Часто ли вы чувствуете усталость или слабость?",
    options: [
      { id: "no", label: "Редко" },
      { id: "sometimes", label: "Иногда" },
      { id: "often", label: "Часто" },
    ],
  },
  {
    id: "symptoms_hair_loss",
    group: "Самочувствие",
    text: "Есть ли выраженное выпадение волос?",
    options: [
      { id: "no", label: "Нет" },
      { id: "yes", label: "Да" },
    ],
  },
  {
    id: "symptoms_nails",
    group: "Самочувствие",
    text: "Есть ли ломкость ногтей?",
    options: [
      { id: "no", label: "Нет" },
      { id: "yes", label: "Да" },
    ],
  },
  {
    id: "symptoms_cramps",
    group: "Самочувствие",
    text: "Бывают ли судороги или подёргивания мышц?",
    options: [
      { id: "no", label: "Практически нет" },
      { id: "sometimes", label: "Иногда" },
      { id: "often", label: "Часто" },
    ],
  },
  {
    id: "symptoms_mood",
    group: "Самочувствие",
    text: "Бывают ли раздражительность или перепады настроения?",
    options: [
      { id: "no", label: "Редко" },
      { id: "sometimes", label: "Иногда" },
      { id: "often", label: "Часто" },
    ],
  },
];
