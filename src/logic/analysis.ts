import type {
    AnalysisResult,
    ElementKey,
    ElementStatus,
    RegionElementCounts,
    RegionId,
} from "../types";

import { ELEMENT_KEYS } from "../types";
import { ELEMENT_MODEL } from "../config/elements";
import { ELEMENT_RECOMMENDATIONS } from "../config/recommendations";

export function statusFromScore(
    score: number,
    thresholds: { low: number; high: number }
): ElementStatus {
    if (score <= thresholds.low) return "low";
    if (score >= thresholds.high) return "high";
    return "normal";
}

export function statusLabel(status: ElementStatus): string {
    if (status === "low") return "понижен";
    if (status === "high") return "повышен";
    return "в пределах ориентировочной нормы";
}

export function statusColor(status: ElementStatus): string {
    if (status === "low") return "#f97373";
    if (status === "high") return "#facc15";
    return "#4ade80";
}

export function trendText(counts: RegionElementCounts): string {
    if (counts.low > counts.high && counts.low >= counts.normal) {
        return "чаще в дефиците";
    }
    if (counts.high > counts.low && counts.high >= counts.normal) {
        return "часто повышен";
    }
    return "в среднем в норме";
}

function interpretElement(
    el: ElementKey,
    status: ElementStatus,
    answers: Record<string, string>
): string {
    const name = ELEMENT_MODEL[el].displayName;

    if (status === "normal") {
        return `${name}: уровень в пределах ориентировочных значений с учётом особенностей питания и образа жизни.`;
    }

    if (el === "Mg" && status === "low") {
        const highCoffee =
            answers["drinks_caffeine"] === "2_3" ||
            answers["drinks_caffeine"] === "4_plus";
        const highStress = answers["lifestyle_stress"] === "high";
        if (highCoffee && highStress) {
            return `${name}: пониженный уровень на фоне высокого стресса и частого употребления кофеинсодержащих напитков. Это сочетание может усиливать расход магния и отражаться на самочувствии.`;
        }
        return `${name}: тенденция к снижению уровня. Вклад могут вносить повышенная нагрузка, особенности сна и питания.`;
    }

    if (el === "Fe" && status === "low") {
        const lowMeat =
            answers["food_red_meat"] === "never" ||
            answers["food_red_meat"] === "rare";
        const fatigueOften = answers["symptoms_fatigue"] === "often";
        if (lowMeat && fatigueOften) {
            return `${name}: снижение на фоне редкого употребления красного мяса и частой усталости. Это может отражать недостаточное поступление железа с пищей.`;
        }
        return `${name}: тенденция к снижению уровня, возможна связь с режимом питания и нагрузкой.`;
    }

    if (el === "I" && status === "low") {
        const lowFish =
            answers["food_fish"] === "never" || answers["food_fish"] === "rare";
        return lowFish
            ? `${name}: тенденция к снижению на фоне редкого употребления рыбы и морепродуктов.`
            : `${name}: тенденция к снижению, имеет смысл обратить внимание на источники йода в рационе.`;
    }

    if (el === "Na" && status === "high") {
        const sweetsOften =
            answers["food_sweets"] === "often" ||
            answers["food_sweets"] === "daily";
        return sweetsOften
            ? `${name}: тенденция к повышению уровня, что может быть связано с частым употреблением фастфуда и солёных продуктов.`
            : `${name}: тенденция к повышению уровня, имеет смысл внимательнее отнестись к потреблению соли и готовых продуктов.`;
    }

    if (status === "low") {
        return `${name}: тенденция к снижению уровня с учётом особенностей питания и образа жизни.`;
    }
    return `${name}: отмечается тенденция к повышению уровня. Имеет смысл аккуратно относиться к дополнительному поступлению элемента и обращать внимание на самочувствие.`;
}

export function computeAnalysis(
    region: { id: RegionId },
    answers: Record<string, string>
): AnalysisResult {
    const scores: Record<ElementKey, number> = {} as any;
    const statuses: Record<ElementKey, ElementStatus> = {} as any;
    const interpretations: Record<ElementKey, string> = {} as any;

    ELEMENT_KEYS.forEach((el) => {
        const model = ELEMENT_MODEL[el];
        let score = model.base;

        // региональная поправка
        score += model.regionAdjust[region.id] ?? 0;

        // влияние ответов анкеты
        model.questionnaireRules.forEach((rule) => {
            if (answers[rule.questionId] === rule.optionId) {
                score += rule.delta;
            }
        });

        scores[el] = score;
        const status = statusFromScore(score, model.thresholds);
        statuses[el] = status;
        interpretations[el] = interpretElement(el, status, answers);
    });

    return { scores, statuses, interpretations };
}

export interface BuiltRecommendations {
    addFoods: string[];
    limitFoods: string[];
    lifestyle: string[];
}

export function buildRecommendations(
    analysis: AnalysisResult
): BuiltRecommendations {
    const addFoods = new Set<string>();
    const limitFoods = new Set<string>();
    const lifestyle = new Set<string>();

    ELEMENT_KEYS.forEach((el) => {
        const status = analysis.statuses[el];
        const recForEl = ELEMENT_RECOMMENDATIONS[el]?.[status];
        if (!recForEl) return;
        recForEl.addFoods?.forEach((p) => addFoods.add(p));
        recForEl.limitFoods?.forEach((p) => limitFoods.add(p));
        recForEl.lifestyle?.forEach((t) => lifestyle.add(t));
    });

    return {
        addFoods: Array.from(addFoods),
        limitFoods: Array.from(limitFoods),
        lifestyle: Array.from(lifestyle),
    };
}
