import React, { useEffect, useMemo, useState } from "react";
import type {
  AnalysisResult,
  RegionAggregates,
  Step,
  UserLocation,
} from "./types";
import { REGIONS, createInitialAggregates } from "./config/regions";
import { LABS } from "./config/labs";
import { QUESTIONS } from "./config/questions";
import { ELEMENT_KEYS } from "./types";
import {
  buildRecommendations,
  computeAnalysis,
  statusColor,
  statusLabel,
  trendText,
} from "./logic/analysis";
import {
  detectByIP,
  regionFromLocation,
  reverseGeocode,
  searchCities,
} from "./utils/geo";
import { SectionCard } from "./components/ui/SectionCard";
import { GhostButton, PrimaryButton } from "./components/ui/Buttons";
import { WorldMapSelector } from "./components/WorldMapSelector";
import "leaflet/dist/leaflet.css";

import type { CitySuggestion, Lab } from "./types";

const App: React.FC = () => {
  const [step, setStep] = useState<Step>("region");
  const [userLocation, setUserLocation] = useState<UserLocation | null>(
    null
  );
  const [userRegion, setUserRegion] = useState(() => REGIONS[0]);
  const [selectedLab, setSelectedLab] = useState<Lab | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [analysisResult, setAnalysisResult] =
    useState<AnalysisResult | null>(null);
  const [regionAggregates, setRegionAggregates] = useState<RegionAggregates>(
    () => createInitialAggregates()
  );

  const [isDetectingRegion, setIsDetectingRegion] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [citySuggestions, setCitySuggestions] = useState<CitySuggestion[]>(
    []
  );
  const [isSearchingCities, setIsSearchingCities] = useState(false);

  // Автоопределение по IP
  const handleDetectRegion = async () => {
    setIsDetectingRegion(true);
    const loc = await detectByIP();
    setIsDetectingRegion(false);
    if (!loc) return;
    setUserLocation(loc);
    const label = [loc.city, loc.regionName, loc.country]
      .filter(Boolean)
      .join(", ");
    setCityQuery(label);
  };

  // Маппинг геолокации на внутренний регион
  useEffect(() => {
    setUserRegion(regionFromLocation(userLocation));
  }, [userLocation]);

  // Поиск городов при вводе
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const q = cityQuery.trim();
      if (!q) {
        setCitySuggestions([]);
        return;
      }
      setIsSearchingCities(true);
      try {
        const results = await searchCities(q);
        if (!cancelled) setCitySuggestions(results);
      } catch (e) {
        console.warn("City search error", e);
        if (!cancelled) setCitySuggestions([]);
      } finally {
        if (!cancelled) setIsSearchingCities(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [cityQuery]);

  const handleSelectCity = (c: CitySuggestion) => {
    setUserLocation({
      country: c.country,
      regionName: c.region,
      city: c.city,
      lat: c.lat,
      lon: c.lon,
    });
    setCityQuery(`${c.city}, ${c.region}, ${c.country}`);
    setCitySuggestions([]);
  };

  const handleMapSelect = async (coords: { lat: number; lon: number }) => {
    const loc = await reverseGeocode(coords.lat, coords.lon);
    setUserLocation(loc);
    const label = [loc.city, loc.regionName, loc.country]
      .filter(Boolean)
      .join(", ");
    setCityQuery(label);
  };

  const handleAnswerChange = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const allQuestionsAnswered = useMemo(
    () => QUESTIONS.every((q) => answers[q.id]),
    [answers]
  );

  const handleFinishQuestionnaire = () => {
    if (!userRegion) return;
    const result = computeAnalysis(userRegion, answers);
    setAnalysisResult(result);

    setRegionAggregates((prev) => {
      const copy: RegionAggregates = JSON.parse(JSON.stringify(prev));
      ELEMENT_KEYS.forEach((el) => {
        const status = result.statuses[el];
        const counts = copy[userRegion.id][el];
        if (status === "low") counts.low += 1;
        if (status === "normal") counts.normal += 1;
        if (status === "high") counts.high += 1;
      });
      return copy;
    });

    setStep("results");
  };

  // ---------- Рендер шагов ----------

  const renderRegionStep = () => (
    <SectionCard title="Регион проживания">
      <p style={{ marginBottom: 12 }}>
        Выберите город и отметьте своё местоположение на карте. Это поможет
        учесть особенности микроэлементного профиля местности.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <PrimaryButton
          onClick={handleDetectRegion}
          disabled={isDetectingRegion}
        >
          {isDetectingRegion
            ? "Определяем местоположение…"
            : "Определить мой регион автоматически"}
        </PrimaryButton>

        {userLocation && (
          <div
            style={{
              padding: 12,
              borderRadius: 12,
              background: "#eff6ff",
              fontSize: 13,
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              Текущий выбор:
            </div>
            <div>
              {[
                userLocation.city,
                userLocation.regionName,
                userLocation.country,
              ]
                .filter(Boolean)
                .join(", ")}
            </div>
            {userLocation.lat && userLocation.lon && (
              <div style={{ fontSize: 12, color: "#6b7280" }}>
                Координаты: {userLocation.lat.toFixed(3)},{" "}
                {userLocation.lon.toFixed(3)}
              </div>
            )}
          </div>
        )}

        <div>
          <label
            style={{
              display: "block",
              fontSize: 13,
              marginBottom: 4,
              fontWeight: 500,
            }}
          >
            Город / регион
          </label>
          <input
            type="text"
            value={cityQuery}
            onChange={(e) => setCityQuery(e.target.value)}
            placeholder="Начните вводить название города"
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: 10,
              border: "1px solid #e5e7eb",
              fontSize: 14,
              marginBottom: 4,
            }}
          />
          {isSearchingCities && (
            <div
              style={{
                fontSize: 11,
                color: "#9ca3af",
                marginBottom: 4,
              }}
            >
              Поиск городов…
            </div>
          )}
          {citySuggestions.length > 0 && (
            <div
              style={{
                maxHeight: 200,
                overflowY: "auto",
                borderRadius: 10,
                border: "1px solid #e5e7eb",
                background: "#ffffff",
              }}
            >
              {citySuggestions.map((c) => (
                <button
                  key={`${c.city}-${c.region}-${c.country}`}
                  onClick={() => handleSelectCity(c)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "8px 10px",
                    border: "none",
                    background: "#ffffff",
                    cursor: "pointer",
                    fontSize: 13,
                  }}
                >
                  <div style={{ fontWeight: 500 }}>
                    {c.city}, {c.region}
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>
                    {c.country}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div
            style={{
              fontSize: 13,
              marginBottom: 6,
              fontWeight: 500,
            }}
          >
            Карта мира
          </div>
          <WorldMapSelector
            selectedLat={userLocation?.lat}
            selectedLon={userLocation?.lon}
            onSelect={handleMapSelect}
          />
          <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>
            Нажмите на карту, чтобы уточнить своё местоположение.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <PrimaryButton
            onClick={() => userRegion && setStep("regionStats")}
            disabled={!userRegion}
          >
            Продолжить
          </PrimaryButton>
        </div>
      </div>
    </SectionCard>
  );

  const renderRegionStats = () => {
    const regionAgg = regionAggregates[userRegion.id];

    return (
      <SectionCard title="Микроэлементный профиль вашего региона">
        <p style={{ marginBottom: 12 }}>
          Учитываются обобщённые данные по выбранному региону с учётом
          накопленных результатов. Индивидуальный статус может отличаться.
        </p>
        <div
          style={{
            marginBottom: 12,
            fontSize: 13,
            color: "#4b5563",
          }}
        >
          Регион:{" "}
          <span style={{ fontWeight: 600 }}>
            {userRegion.country}, {userRegion.name}
          </span>
          {userLocation?.city && <> (например, {userLocation.city})</>}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: 10,
            marginBottom: 16,
          }}
        >
          {ELEMENT_KEYS.map((el) => {
            const counts = regionAgg[el];
            const text = trendText(counts);
            return (
              <div
                key={el}
                style={{
                  padding: 10,
                  borderRadius: 12,
                  border: "1px solid #e5e7eb",
                  background: "#f9fafb",
                  fontSize: 13,
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 4 }}>
                  {el}
                </div>
                <div style={{ fontSize: 12, color: "#4b5563" }}>
                  {text}
                </div>
                <div
                  style={{
                    marginTop: 6,
                    height: 6,
                    borderRadius: 999,
                    background: "#e5e7eb",
                    overflow: "hidden",
                    display: "flex",
                  }}
                >
                  <div
                    style={{
                      flex:
                        counts.low + counts.normal + counts.high
                          ? counts.low
                          : 1,
                      background: "rgba(248,113,113,0.9)",
                    }}
                  />
                  <div
                    style={{
                      flex:
                        counts.low + counts.normal + counts.high
                          ? counts.normal
                          : 1,
                      background: "rgba(74,222,128,0.9)",
                    }}
                  />
                  <div
                    style={{
                      flex:
                        counts.low + counts.normal + counts.high
                          ? counts.high
                          : 1,
                      background: "rgba(250,204,21,0.9)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <p
          style={{
            fontSize: 12,
            color: "#6b7280",
            marginBottom: 16,
          }}
        >
          Цветовая шкала отражает распределение уровней по региону: красный —
          чаще ниже ориентировочных значений, зелёный — ближе к средним, жёлтый
          — чаще повышен.
        </p>

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <GhostButton onClick={() => setStep("region")}>Назад</GhostButton>
          <PrimaryButton onClick={() => setStep("instructions")}>
            Узнать свой элементный статус
          </PrimaryButton>
        </div>
      </SectionCard>
    );
  };

  const renderInstructions = () => (
    <SectionCard title="Как сдать анализ волос">
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div>
          <div
            style={{ fontWeight: 600, marginBottom: 6, fontSize: 15 }}
          >
            Подготовка
          </div>
          <ol style={{ paddingLeft: 18, fontSize: 13 }}>
            <li>Вымойте голову обычным шампунем.</li>
            <li>
              Не используйте после этого бальзамы, маски, масла, стайлинг.
            </li>
            <li>
              Подождите <strong>2 дня</strong> после мытья головы перед
              срезом волос.
            </li>
          </ol>
        </div>
        <div>
          <div
            style={{ fontWeight: 600, marginBottom: 6, fontSize: 15 }}
          >
            В день среза
          </div>
          <ol style={{ paddingLeft: 18, fontSize: 13 }}>
            <li>Вымойте руки.</li>
            <li>Вымойте или обработайте ножницы.</li>
            <li>
              Срежьте несколько небольших прядей максимально близко к
              корню, с разных зон головы (затылок, виски, макушка).
            </li>
            <li>
              По возможности избегайте окрашенных концов, если длина
              позволяет.
            </li>
          </ol>
        </div>
        <div>
          <div
            style={{ fontWeight: 600, marginBottom: 6, fontSize: 15 }}
          >
            Упаковка
          </div>
          <ol style={{ paddingLeft: 18, fontSize: 13 }}>
            <li>Поместите волосы в бумажный конверт.</li>
            <li>Подпишите конверт (ФИО, дата).</li>
          </ol>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 8,
          }}
        >
          <GhostButton onClick={() => setStep("regionStats")}>
            Назад
          </GhostButton>
          <PrimaryButton onClick={() => setStep("labs")}>
            Я всё сделал(а), хочу сдать анализ
          </PrimaryButton>
        </div>
      </div>
    </SectionCard>
  );

  const renderLabs = () => {
    const labsForRegion = LABS.filter((l) => l.regionId === userRegion.id);
    const cityFilter = (userLocation?.city || "").toLowerCase();
    const filtered = labsForRegion.filter((l) =>
      cityFilter ? l.city.toLowerCase().includes(cityFilter) : true
    );

    const handleCityInputChange = (value: string) => {
      setUserLocation((prev) =>
        prev ? { ...prev, city: value } : { city: value }
      );
    };

    return (
      <SectionCard title="Где сдать анализ">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 13 }}>
            Регион:{" "}
            <span style={{ fontWeight: 600 }}>
              {userRegion.country}, {userRegion.name}
            </span>
          </div>
          <div>
            <label
              style={{
                display: "block",
                fontSize: 13,
                marginBottom: 4,
                fontWeight: 500,
              }}
            >
              Город
            </label>
            <input
              type="text"
              value={userLocation?.city || ""}
              onChange={(e) => handleCityInputChange(e.target.value)}
              placeholder="Уточните город"
              style={{
                width: "100%",
                padding: "8px 10px",
                borderRadius: 10,
                border: "1px solid #e5e7eb",
                fontSize: 14,
              }}
            />
          </div>

          <div style={{ fontSize: 13, marginTop: 4 }}>
            Доступные лаборатории:
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {(filtered.length ? filtered : labsForRegion).map((lab) => (
              <button
                key={lab.id}
                onClick={() => setSelectedLab(lab)}
                style={{
                  textAlign: "left",
                  padding: 10,
                  borderRadius: 12,
                  border:
                    selectedLab?.id === lab.id
                      ? "2px solid #3b82f6"
                      : "1px solid #e5e7eb",
                  background:
                    selectedLab?.id === lab.id ? "#eff6ff" : "#ffffff",
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                <div style={{ fontWeight: 600 }}>{lab.name}</div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>
                  {lab.city} · срок выполнения {lab.turnaround}
                </div>
              </button>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 8,
            }}
          >
            <GhostButton onClick={() => setStep("instructions")}>
              Назад
            </GhostButton>
            <PrimaryButton
              onClick={() => selectedLab && setStep("labWaiting")}
              disabled={!selectedLab}
            >
              Отнести анализ
            </PrimaryButton>
          </div>
        </div>
      </SectionCard>
    );
  };

  const renderLabWaiting = () => (
    <SectionCard title="Анализ принимается в работу">
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <p style={{ fontSize: 13 }}>
          Образец волос принят в лаборатории. Специалисты выполняют
          элементный анализ, учитывая особенности вашего региона.
        </p>

        <div
          style={{
            padding: 12,
            borderRadius: 12,
            background: "#eff6ff",
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 13,
          }}
        >
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: "50%",
              border: "3px solid #3b82f6",
              borderTopColor: "transparent",
              animation: "spin 1s linear infinite",
            }}
          />
          <div>Лаборатория выполняет анализ (несколько дней)…</div>
        </div>

        <div style={{ fontSize: 13 }}>
          Пока лаборатория работает, ответьте на несколько вопросов о
          питании и образе жизни. Это поможет точнее интерпретировать
          ваш элементный статус.
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 8,
          }}
        >
          <GhostButton onClick={() => setStep("labs")}>Назад</GhostButton>
          <PrimaryButton onClick={() => setStep("questionnaire")}>
            Пройти анкету
          </PrimaryButton>
        </div>
      </div>
    </SectionCard>
  );

  const renderQuestionnaire = () => {
    const groups = Array.from(
      new Set(QUESTIONS.map((q) => q.group))
    );

    return (
      <SectionCard title="Анкета питания и образа жизни">
        <p
          style={{
            fontSize: 13,
            marginBottom: 12,
            color: "#4b5563",
          }}
        >
          Ответы используются для интерпретации элементного статуса по
          результатам анализа волос.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {groups.map((group) => (
            <div key={group}>
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 6,
                  fontSize: 14,
                }}
              >
                {group}
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                {QUESTIONS.filter((q) => q.group === group).map(
                  (q) => (
                    <div
                      key={q.id}
                      style={{
                        padding: 10,
                        borderRadius: 12,
                        border: "1px solid #e5e7eb",
                        background: "#ffffff",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          marginBottom: 6,
                          fontWeight: 500,
                        }}
                      >
                        {q.text}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 6,
                        }}
                      >
                        {q.options.map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() =>
                              handleAnswerChange(q.id, opt.id)
                            }
                            style={{
                              padding: "6px 10px",
                              borderRadius: 999,
                              border:
                                answers[q.id] === opt.id
                                  ? "2px solid #3b82f6"
                                  : "1px solid #e5e7eb",
                              background:
                                answers[q.id] === opt.id
                                  ? "#eff6ff"
                                  : "#ffffff",
                              fontSize: 12,
                              cursor: "pointer",
                            }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 16,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
          }}
        >
          <GhostButton onClick={() => setStep("labWaiting")}>
            Назад
          </GhostButton>
          <PrimaryButton
            onClick={handleFinishQuestionnaire}
            disabled={!allQuestionsAnswered}
          >
            Завершить анкету и получить мой анализ
          </PrimaryButton>
        </div>
      </SectionCard>
    );
  };

  const renderResults = () => {
    if (!analysisResult) return null;
    return (
      <SectionCard title="Ваш анализ готов">
        <p style={{ fontSize: 13, marginBottom: 12 }}>
          Ниже представлен элементный статус по ключевым микроэлементам
          с учётом региона и ответов анкеты.
        </p>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginBottom: 16,
          }}
        >
          {ELEMENT_KEYS.map((el) => {
            const status = analysisResult.statuses[el];
            const color = statusColor(status);
            return (
              <div
                key={el}
                style={{
                  padding: 10,
                  borderRadius: 12,
                  border: "1px solid #e5e7eb",
                  background: "#ffffff",
                  fontSize: 13,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{el}</div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 12,
                    }}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: color,
                      }}
                    />
                    <span>{statusLabel(status)}</span>
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#4b5563",
                  }}
                >
                  {analysisResult.interpretations[el]}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            padding: 10,
            borderRadius: 12,
            background: "#ecfdf5",
            fontSize: 12,
            color: "#166534",
            marginBottom: 16,
          }}
        >
          Ваш анализ учтён в статистике региона. Региональный профиль
          обновлён.
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <GhostButton onClick={() => setStep("questionnaire")}>
            Назад
          </GhostButton>
          <PrimaryButton onClick={() => setStep("recommendations")}>
            Получить рекомендации
          </PrimaryButton>
        </div>
      </SectionCard>
    );
  };

  const renderRecommendations = () => {
    if (!analysisResult) return null;
    const rec = buildRecommendations(analysisResult);

    const hasDeficits = ELEMENT_KEYS.some(
      (el) => analysisResult.statuses[el] === "low"
    );
    const hasExcess = ELEMENT_KEYS.some(
      (el) => analysisResult.statuses[el] === "high"
    );

    return (
      <SectionCard title="Рекомендации по результатам анализа">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {hasDeficits && rec.addFoods.length > 0 && (
            <div>
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 6,
                  fontSize: 14,
                }}
              >
                Что стоит чаще включать в рацион
              </div>
              <ul style={{ paddingLeft: 18, fontSize: 13 }}>
                {rec.addFoods.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          )}

          {hasExcess && rec.limitFoods.length > 0 && (
            <div>
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 6,
                  fontSize: 14,
                }}
              >
                Что стоит ограничить
              </div>
              <ul style={{ paddingLeft: 18, fontSize: 13 }}>
                {rec.limitFoods.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          )}

          {rec.lifestyle.length > 0 && (
            <div>
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 6,
                  fontSize: 14,
                }}
              >
                На что обратить внимание в образе жизни
              </div>
              <ul style={{ paddingLeft: 18, fontSize: 13 }}>
                {rec.lifestyle.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <div
              style={{
                fontWeight: 600,
                marginBottom: 6,
                fontSize: 14,
              }}
            >
              Общие рекомендации
            </div>
            <ul style={{ paddingLeft: 18, fontSize: 13 }}>
              <li>Старайтесь соблюдать регулярный режим питания.</li>
              <li>
                Поддерживайте разнообразие в рационе: овощи, фрукты, белки,
                цельные злаки.
              </li>
              <li>Следите за достаточным потреблением воды в течение дня.</li>
              <li>
                Обращайте внимание на качество сна и уровни стресса, при
                необходимости корректируйте нагрузку.
              </li>
              <li>
                При выраженных жалобах и изменениях самочувствия
                обращайтесь к профильным специалистам.
              </li>
            </ul>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space_between",
              marginTop: 8,
            }}
          >
            <GhostButton onClick={() => setStep("results")}>
              Назад к анализу
            </GhostButton>
            <GhostButton onClick={() => setStep("regionStats")}>
              Посмотреть, как анализ соотносится с регионом
            </GhostButton>
          </div>
        </div>
      </SectionCard>
    );
  };

  // ---------- Рендер приложения ----------

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top, #dbeafe 0, #eff6ff 40%, #f9fafb 80%)",
        padding: "20px 12px 40px",
        boxSizing: "border-box",
        fontFamily:
          '-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif',
      }}
    >
      <style>
        {`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}
      </style>
      <div
        style={{
          maxWidth: 960,
          margin: "0 auto",
        }}
      >
        <header
          style={{
            marginBottom: 16,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              Элементный анализ волос
            </h1>
            <div
              style={{
                fontSize: 13,
                color: "#6b7280",
                marginTop: 4,
              }}
            >
              Пошаговый сервис оценки элементного статуса с учётом
              региона и образа жизни.
            </div>
          </div>
          <div
            style={{
              fontSize: 11,
              color: "#9ca3af",
              textAlign: "right",
            }}
          >
            Шаги: регион → статистика → инструкция → лаборатория → анкета
            → анализ → рекомендации
          </div>
        </header>

        {step === "region" && renderRegionStep()}
        {step === "regionStats" && renderRegionStats()}
        {step === "instructions" && renderInstructions()}
        {step === "labs" && renderLabs()}
        {step === "labWaiting" && renderLabWaiting()}
        {step === "questionnaire" && renderQuestionnaire()}
        {step === "results" && renderResults()}
        {step === "recommendations" && renderRecommendations()}
      </div>
    </div>
  );
};

export default App;
