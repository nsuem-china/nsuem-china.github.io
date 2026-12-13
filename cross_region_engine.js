/**
 * 🇨🇳 China Innovation Navigator — Cross-Regional Scaling Engine (v2.3.0)
 * Модуль сравнительного институционального анализа и масштабирования:
 * Дельта Янцзы (YRD / Шанхай) vs Большой Залив (GBA / Шэньчжэнь) vs Пекин (Jing-Jin-Ji)
 * 
 * Теоретический базис: Монография Лю Лихуа и Майка Даниловича (2026).
 * Safe-by-Design Offline-First: Полная автономность, 0 внешних CDN/API-вызовов.
 */

(function (global) {
  'use strict';

  // 1. Автономный реестр данных трех макрорегионов (Default Offline Dataset)
  const MACRO_REGIONS_DATA = {
    metadata: {
      version: "v2.3.0-cross-regional",
      framework: "Лю Лихуа, Майк Данилович (2026). The Transformation of China",
      horizon: "15-я пятилетка (2026–2030)"
    },
    regions: {
      yrd: {
        id: "MACRO_YRD",
        code: "yrd",
        nameZh: "长江三角洲 (沪杭苏合)",
        nameEn: "Yangtze River Delta (Shanghai / Hangzhou / Suzhou / Hefei)",
        tagline: "Колыбель государственной IDE-модели, синхротронной меганауки, квантовых систем и синтетической биологии",
        badge: "Госсимбиоз & Меганаука",
        color: "#3b82f6",
        colorRgb: "59, 130, 246",
        ideVector: { C: 8.8, I: 9.1, A: 9.2 },
        counterFactors: { neijuan: 7.2, prematureLockin: 6.8, chokepoints: 8.1, ipFrictions: 6.4 },
        weights: { neijuan: 0.25, prematureLockin: 0.25, chokepoints: 0.30, ipFrictions: 0.20 },
        radar6Axis: {
          C: 8.8, // Institutional Compression
          I: 9.1, // Vertical Integration
          A: 9.2, // Risk Absorption
          H_proto: 7.2, // Prototyping Velocity
          F_sc: 9.6,    // Fundamental Science
          X_cross: 7.0  // Cross-Border Flexibility
        },
        prototypingSpeedDays: 14,
        sandbox: "FTZ Lingang Data Sandbox & Shanghai Pilot Free Trade Zone",
        keyNodes: [
          { id: "ZHANGJIANG", nameZh: "张江科学城", nameEn: "Zhangjiang Science City", focus: "Синхротроны (SSRF, SHINE), фотоника, биофарма, SMIC" },
          { id: "XUHUI", nameZh: "徐汇滨江", nameEn: "Xuhui West Bund", focus: "Суверенный ИИ (Shanghai AI Lab), нейротех (CAS CEBSIT, NeuroXess)" },
          { id: "MINHANG", nameZh: "大零号湾", nameEn: "Minhang Grand NeoBay", focus: "Спин-оффы SJTU, медицинская робототехника, реформа прав ИС" },
          { id: "LINGANG", nameZh: "临港新片区", nameEn: "Lingang Special Area", focus: "Массовые гигафабрики, SMIC Lingang, Tesla, энергомашиностроение" },
          { id: "HANGZHOU", nameZh: "杭州未来科技城", nameEn: "Hangzhou Future Sci-Tech City", focus: "Рыночный венчур, DeepSeek, Unitree Robotics, BrainCo" },
          { id: "HEFEI", nameZh: "合肥高新区", nameEn: "Hefei High-Tech Zone", focus: "Квантовые процессоры (Origin Quantum, USTC), термояд (EAST)" },
          { id: "SUZHOU", nameZh: "苏州工业园区", nameEn: "Suzhou Industrial Park", focus: "Нанотехнологии (SINANO CAS), биофарма (BioBAY)" }
        ],
        champions: ["SMIC", "Shanghai AI Lab", "NeuroXess", "Energy Singularity", "DeepSeek", "Unitree", "Origin Quantum"],
        strengths: [
          "Синхротронные и лазерные мегаустановки мирового класса (SSRF, SHINE, SEL 100PW)",
          "Единая регуляторная крыша NMPA / CAS / Huashan Hospital в радиусе 15 минут",
          "Замкнутый цикл TRL 1-3 -> TRL 4-6 -> TRL 7-9 в пределах 100 км"
        ],
        bottlenecks: [
          "Высокая арендная плата и операционные расходы в центральных хабах (Чжанцзян)",
          "Относительно длительный цикл MPW-шаттлов для кастомного кремния (14 дней)"
        ]
      },
      gba: {
        id: "MACRO_GBA",
        code: "gba",
        nameZh: "粤港澳大湾区 (深港穗莞)",
        nameEn: "Greater Bay Area (Shenzhen / Hong Kong / Guangzhou / Dongguan)",
        tagline: "Мировая столица аппаратного прототипирования, быстрой коммерциализации и трансграничный шлюз «Одна страна — две системы»",
        badge: "Аппаратный спринт & Оффшорный шлюз",
        color: "#10b981",
        colorRgb: "16, 185, 129",
        ideVector: { C: 7.4, I: 9.6, A: 7.8 },
        counterFactors: { neijuan: 8.9, prematureLockin: 4.5, chokepoints: 8.8, ipFrictions: 4.8 },
        weights: { neijuan: 0.30, prematureLockin: 0.15, chokepoints: 0.35, ipFrictions: 0.20 },
        radar6Axis: {
          C: 7.4,
          I: 9.6,
          A: 7.8,
          H_proto: 9.9,
          F_sc: 7.9,
          X_cross: 9.7
        },
        prototypingSpeedDays: 2,
        sandbox: "Hetao Shenzhen-Hong Kong S&T Innovation Cooperation Zone Sandbox",
        keyNodes: [
          { id: "NANSHAN", nameZh: "南山科技园", nameEn: "Nanshan High-Tech Park", focus: "Штаб-квартиры (Tencent, DJI, Mindray), хардверные акселераторы" },
          { id: "HUAQIANGBEI", nameZh: "华强北电子街区", nameEn: "Huaqiangbei Electronics Hub", focus: "BOM-комплектация, итерация печатных плат и корпусов за 48 часов" },
          { id: "HETAO", nameZh: "河套深港科技创新区", nameEn: "Hetao Shenzhen-HK Innovation Zone", focus: "Трансграничный шлюз данных, совместный оборот биоматериалов, арбитраж" },
          { id: "BAOAN", nameZh: "宝安先进制造业基地", nameEn: "Bao'an Advanced Manufacturing", focus: "Прецизионная механическая обработка (CNC), литье, SMD-монтаж, роботы" },
          { id: "SONGSHAN_LAKE", nameZh: "东莞松山湖", nameEn: "Dongguan Songshan Lake", focus: "Штаб-квартира R&D Huawei, нейтронный источник CSNS" },
          { id: "GUANGMING", nameZh: "光明科学城", nameEn: "Guangming Science City", focus: "Синтетическая биология (SIAT CAS), инженерное биопроизводство" },
          { id: "HONG_KONG", nameZh: "香港科学园与InnoHK", nameEn: "Hong Kong Science Park & InnoHK", focus: "Международные совместные лаборатории, оффшорный капитал HKEX, патенты" }
        ],
        champions: ["DJI", "Tencent", "BYD", "Mindray", "Huawei", "UBTECH", "BGI Genomics"],
        strengths: [
          "Рекордная скорость аппаратного прототипирования (Hardware Velocity 48h в Хуацянбэй)",
          "Трансграничный правовой и валютный шлюз Гонконга (IPO на HKEX, общее право)",
          "Высочайшая в мире плотность поставщиков прецизионных компонентов"
        ],
        bottlenecks: [
          "Исторический дефицит фундаментальных генераторов физики TRL 1–2",
          "Экстремальный рыночный Neijuan и высокая уязвимость к торговым санкциям США"
        ]
      },
      jing_jin_ji: {
        id: "MACRO_BEIJING",
        code: "jing_jin_ji",
        nameZh: "京津冀创新核心 (北京中关村 / 怀柔)",
        nameEn: "Beijing Innovation Core / Jing-Jin-Ji (Zhongguancun / Huairou / Yizhuang)",
        tagline: "Национальный эпицентр суверенного ИИ, фундаментального фронтира TRL 1–3, институтов CAS и государственного оборонно-космического заказа",
        badge: "Фундаментальный интеллект & Суверенный заказ",
        color: "#ef4444",
        colorRgb: "239, 68, 68",
        ideVector: { C: 9.5, I: 7.5, A: 9.8 },
        counterFactors: { neijuan: 8.2, prematureLockin: 8.5, chokepoints: 7.6, ipFrictions: 8.2 },
        weights: { neijuan: 0.25, prematureLockin: 0.30, chokepoints: 0.20, ipFrictions: 0.25 },
        radar6Axis: {
          C: 9.5,
          I: 7.5,
          A: 9.8,
          H_proto: 5.2,
          F_sc: 9.9,
          X_cross: 4.8
        },
        prototypingSpeedDays: 21,
        sandbox: "Beijing Pilot Free Trade Zone (High-Level Data Free Flow Zone)",
        keyNodes: [
          { id: "ZHONGGUANCUN", nameZh: "中关村核心区 (海淀)", nameEn: "Zhongguancun Haidian Core", focus: "BAAI, Tsinghua, Peking University, Baidu, Cambricon, суверенные LLM" },
          { id: "HUAIROU", nameZh: "怀柔科学城", nameEn: "Huairou Science City", focus: "Синхротрон 4-го поколения HEPS, мегаустановки физики твердого тела" },
          { id: "YIZHUANG", nameZh: "北京经开区 (亦庄)", nameEn: "Yizhuang Beijing E-Town", focus: "Автономное вождение (Baidu Apollo), промышленная робототехника, SMIC B2" },
          { id: "CHANGPING", nameZh: "昌平生命科学园", nameEn: "Changping Life Science Park", focus: "Национальный институт биоисследований (NIBS), генетика, трансляция" },
          { id: "CAS_CLUSTER", nameZh: "中科院北郊科研基地", nameEn: "CAS North Olympic Cluster", focus: "Институт физики CAS IOP, Институт микроэлектроники CAS, Институт автоматики" }
        ],
        champions: ["Baidu", "ByteDance", "Cambricon", "BAAI", "Horizon Robotics", "Xiaomi Smart Factory", "CASIC"],
        strengths: [
          "Абсолютное доминирование в фундаментальной физике TRL 1–3 и математике (Tsinghua, PKU, CAS)",
          "Неисчерпаемый суверенный государственный заказ и венчурные фонды национального масштаба",
          "Новейший синхротрон 4-го поколения HEPS с рекордной проектной яркостью"
        ],
        bottlenecks: [
          "Низкая скорость локального аппаратного производства (зависимость от Шэньчжэня)",
          "Высокие бюрократические барьеры и IP Frictions при коммерциализации патентов CAS"
        ]
      }
    },
    axisLabels: [
      { key: "C", label: "C (Институциональное сжатие)", desc: "Скорость согласований, единая регуляторная крыша" },
      { key: "I", label: "I (Вертикальная интеграция)", desc: "Глубина связи сырья, чипов, ПО и заводов" },
      { key: "A", label: "A (Поглощение рисков)", desc: "Суверенные субсидии первого заказа и терпеливый капитал" },
      { key: "H_proto", label: "H_proto (Скорость прототипирования)", desc: "Время от CAD/Gerber-файла до физического образца (дни)" },
      { key: "F_sc", label: "F_sc (Меганаука и TRL 1-3)", desc: "Синхротроны, лазеры, институты Академии наук CAS" },
      { key: "X_cross", label: "X_cross (Трансграничная гибкость)", desc: "«Одна страна — две системы», доступ к HKEX, арбитраж" }
    ],
    synergyPatterns: [
      {
        id: "FULL_STACK_TRIANGLE",
        nameZh: "中国创新金三角 (京-深-沪)",
        nameEn: "China Innovation Golden Triangle (Beijing -> Shenzhen -> Shanghai)",
        pipeline: "TRL 1–3 в Пекине (Haidian/CAS) ➔ Аппаратный прототип TRL 4–5 в Шэньчжэне (Bao'an/HQB) ➔ Серийный выпуск TRL 7–9 и NMPA-сертификация в Шанхае (Lingang/Minhang)",
        multiplier: 1.42,
        timeGainWeeks: 24,
        description: "Золотой стандарт DeepTech в КНР: математика и суверенные модели из Пекина, 48-часовой хардвер из Шэньчжэня и выход на гигафабрики Шанхая."
      },
      {
        id: "CROSS_BORDER_EXPRESS",
        nameZh: "粤港澳-长三角跨界出海闭环",
        nameEn: "GBA-YRD Cross-Border Offshore Loop",
        pipeline: "R&D и сборка в Шэньчжэне (Nanshan) ➔ Международные патенты и IPO в Гонконге (HKSTP/HKEX) ➔ Корпоративный материковый хаб в Шанхае",
        multiplier: 1.35,
        timeGainWeeks: 18,
        description: "Оптимален для робототехнических и потребительских deeptech-компаний, ориентированных на мировой экспорт без валютных ограничений."
      }
    ]
  };

  /**
   * Безопасная гидратация данных макрорегионов из SSOT-бандла window.__CHINANAV_DATA__.macroRegions
   * поверх встроенного оффлайн-фоллбэка (сохраняет UI-поля colorRgb/strengths/bottlenecks/axisLabels).
   */
  function hydrateMacroRegionsFromBundle(bundleMacroRegions, fallbackData) {
    const base = fallbackData || MACRO_REGIONS_DATA;
    if (!bundleMacroRegions || !bundleMacroRegions.macro_regions || typeof bundleMacroRegions.macro_regions !== 'object') {
      return base;
    }

    const hydratedRegions = {};
    const bundleRegions = bundleMacroRegions.macro_regions;

    for (const [code, fallbackRegion] of Object.entries(base.regions)) {
      const src = bundleRegions[code];
      if (!src || typeof src !== 'object') {
        hydratedRegions[code] = fallbackRegion;
        continue;
      }

      const srcIde = src.ide_vector || {};
      const srcCf = src.counter_factors || {};
      const srcW = src.counter_factor_weights || {};
      const srcCap = src.capabilities_6axis || {};

      hydratedRegions[code] = {
        ...fallbackRegion,
        id: src.id || fallbackRegion.id,
        code: src.code || fallbackRegion.code,
        nameZh: src.name_zh || fallbackRegion.nameZh,
        nameEn: src.name_en || fallbackRegion.nameEn,
        tagline: src.tagline || fallbackRegion.tagline,
        badge: src.badge || fallbackRegion.badge,
        color: src.color || fallbackRegion.color,
        ideVector: {
          C: typeof srcIde.C === 'number' ? srcIde.C : fallbackRegion.ideVector.C,
          I: typeof srcIde.I === 'number' ? srcIde.I : fallbackRegion.ideVector.I,
          A: typeof srcIde.A === 'number' ? srcIde.A : fallbackRegion.ideVector.A
        },
        counterFactors: {
          neijuan: typeof srcCf.neijuan === 'number' ? srcCf.neijuan : fallbackRegion.counterFactors.neijuan,
          prematureLockin: typeof srcCf.premature_lockin === 'number' ? srcCf.premature_lockin : fallbackRegion.counterFactors.prematureLockin,
          chokepoints: typeof srcCf.chokepoints === 'number' ? srcCf.chokepoints : fallbackRegion.counterFactors.chokepoints,
          ipFrictions: typeof srcCf.ip_frictions === 'number' ? srcCf.ip_frictions : fallbackRegion.counterFactors.ipFrictions
        },
        weights: {
          neijuan: typeof srcW.neijuan === 'number' ? srcW.neijuan : fallbackRegion.weights.neijuan,
          prematureLockin: typeof srcW.premature_lockin === 'number' ? srcW.premature_lockin : fallbackRegion.weights.prematureLockin,
          chokepoints: typeof srcW.chokepoints === 'number' ? srcW.chokepoints : fallbackRegion.weights.chokepoints,
          ipFrictions: typeof srcW.ip_frictions === 'number' ? srcW.ip_frictions : fallbackRegion.weights.ipFrictions
        },
        radar6Axis: {
          C: typeof srcCap.C_institutional_compression === 'number' ? srcCap.C_institutional_compression : fallbackRegion.radar6Axis.C,
          I: typeof srcCap.I_vertical_integration === 'number' ? srcCap.I_vertical_integration : fallbackRegion.radar6Axis.I,
          A: typeof srcCap.A_risk_absorption === 'number' ? srcCap.A_risk_absorption : fallbackRegion.radar6Axis.A,
          H_proto: typeof srcCap.H_proto_velocity === 'number' ? srcCap.H_proto_velocity : fallbackRegion.radar6Axis.H_proto,
          F_sc: typeof srcCap.F_fundamental_science === 'number' ? srcCap.F_fundamental_science : fallbackRegion.radar6Axis.F_sc,
          X_cross: typeof srcCap.X_cross_border_flex === 'number' ? srcCap.X_cross_border_flex : fallbackRegion.radar6Axis.X_cross
        },
        prototypingSpeedDays: typeof src.prototyping_speed_days === 'number' ? src.prototyping_speed_days : fallbackRegion.prototypingSpeedDays,
        sandbox: src.cross_border_sandbox || fallbackRegion.sandbox,
        champions: Array.isArray(src.champions) && src.champions.length ? src.champions.slice() : fallbackRegion.champions,
        strategicSummary: src.strategic_summary || fallbackRegion.strategicSummary,
        keyNodes: Array.isArray(src.key_nodes) && src.key_nodes.length
          ? src.key_nodes.map((n) => ({
              id: n.node_id || n.id || '',
              nameZh: n.name_zh || n.nameZh || '',
              nameEn: n.name_en || n.nameEn || '',
              city: n.city || '',
              focus: n.focus || ''
            }))
          : fallbackRegion.keyNodes
      };
    }

    return {
      ...base,
      metadata: {
        ...base.metadata,
        version: (bundleMacroRegions.metadata && bundleMacroRegions.metadata.version) || base.metadata.version,
        horizon: (bundleMacroRegions.metadata && bundleMacroRegions.metadata.horizon) || base.metadata.horizon
      },
      regions: hydratedRegions
    };
  }

  class ChinaMacroRegionEngine {
    constructor(customData) {
      if (customData) {
        this.data = customData;
      } else if (global && global.__CHINANAV_DATA__ && global.__CHINANAV_DATA__.macroRegions) {
        this.data = hydrateMacroRegionsFromBundle(global.__CHINANAV_DATA__.macroRegions, MACRO_REGIONS_DATA);
      } else {
        this.data = MACRO_REGIONS_DATA;
      }
    }

    /**
     * Получить список всех поддерживаемых макрорегионов
     */
    getRegions() {
      return Object.values(this.data.regions);
    }

    /**
     * Получить конкретный регион по коду (yrd, gba, jing_jin_ji)
     */
    getRegion(code) {
      return this.data.regions[code] || null;
    }

    /**
     * Расчет институциональной скорости по формуле Лю Лихуа - Даниловича (2026)
     * v_eff = (C * I * A) / (100 * D_counter)
     */
    calculateEffectiveVelocity(regionCode) {
      const r = this.getRegion(regionCode);
      if (!r) throw new Error(`Unknown region code: ${regionCode}`);

      const { C, I, A } = r.ideVector;
      const { neijuan, prematureLockin, chokepoints, ipFrictions } = r.counterFactors;
      const w = r.weights;

      const dCounter = 1.0 + (
        w.neijuan * (neijuan / 10.0) +
        w.prematureLockin * (prematureLockin / 10.0) +
        w.chokepoints * (chokepoints / 10.0) +
        w.ipFrictions * (ipFrictions / 10.0)
      );

      const vNominal = (C * I * A) / 100.0;
      const vEff = vNominal / dCounter;

      return {
        regionCode,
        nameZh: r.nameZh,
        nameEn: r.nameEn,
        vNominal: parseFloat(vNominal.toFixed(3)),
        vEff: parseFloat(vEff.toFixed(3)),
        dCounter: parseFloat(dCounter.toFixed(3)),
        resistanceLossPct: parseFloat(((1.0 - (vEff / vNominal)) * 100).toFixed(1))
      };
    }

    /**
     * Получение нормализованных 6 осей для триполярного векторного радара
     */
    get6AxisRadarDataset() {
      const axes = this.data.axisLabels;
      const regionProfiles = {};

      for (const [code, r] of Object.entries(this.data.regions)) {
        regionProfiles[code] = {
          code,
          nameZh: r.nameZh,
          nameEn: r.nameEn,
          color: r.color,
          colorRgb: r.colorRgb,
          values: [
            r.radar6Axis.C,
            r.radar6Axis.I,
            r.radar6Axis.A,
            r.radar6Axis.H_proto,
            r.radar6Axis.F_sc,
            r.radar6Axis.X_cross
          ]
        };
      }

      return {
        axes,
        regions: regionProfiles
      };
    }

    /**
     * Алгоритмический советник по подбору оптимальной локации DeepTech (DeepTech Location Matcher)
     * @param {Object} projectProfile { trlStage, domain, capitalModel }
     */
    recommendOptimalLocation(projectProfile) {
      const { trlStage, domain, capitalModel } = projectProfile;

      // Базовые весовые профили по параметрам
      const trlWeights = {
        trl_1_3: { yrd: 0.40, gba: 0.15, jing_jin_ji: 0.45 },
        trl_4_6: { yrd: 0.45, gba: 0.35, jing_jin_ji: 0.20 },
        trl_7_9: { yrd: 0.35, gba: 0.50, jing_jin_ji: 0.15 }
      };

      const domainWeights = {
        hardware_robotics: { yrd: 0.30, gba: 0.60, jing_jin_ji: 0.10 },
        ai_algorithms: { yrd: 0.35, gba: 0.20, jing_jin_ji: 0.45 },
        megascience_physics: { yrd: 0.50, gba: 0.15, jing_jin_ji: 0.45 },
        biomed_synthetic: { yrd: 0.50, gba: 0.30, jing_jin_ji: 0.20 }
      };

      const capitalWeights = {
        state_procurement: { yrd: 0.40, gba: 0.15, jing_jin_ji: 0.50 },
        global_export_venture: { yrd: 0.25, gba: 0.65, jing_jin_ji: 0.10 },
        mixed_patient_capital: { yrd: 0.50, gba: 0.30, jing_jin_ji: 0.25 }
      };

      const tw = trlWeights[trlStage] || trlWeights.trl_4_6;
      const dw = domainWeights[domain] || domainWeights.hardware_robotics;
      const cw = capitalWeights[capitalModel] || capitalWeights.mixed_patient_capital;

      const scores = [];
      const codes = ["yrd", "gba", "jing_jin_ji"];

      for (const code of codes) {
        const region = this.getRegion(code);
        const rawScore = (tw[code] * 0.35 + dw[code] * 0.40 + cw[code] * 0.25) * 100.0;
        const normScore = parseFloat(rawScore.toFixed(1));

        scores.push({
          code,
          nameZh: region.nameZh,
          nameEn: region.nameEn,
          badge: region.badge,
          color: region.color,
          score: normScore,
          prototypingSpeedDays: region.prototypingSpeedDays,
          sandbox: region.sandbox,
          strengths: region.strengths,
          bottlenecks: region.bottlenecks,
          champions: region.champions
        });
      }

      // Сортировка по убыванию совместимости
      scores.sort((a, b) => b.score - a.score);

      const topRegion = scores[0];
      const recommendedPattern = this.matchSynergyPattern(topRegion.code, domain, trlStage);

      return {
        matchedTopRegion: topRegion,
        allRankedRegions: scores,
        recommendedPattern,
        strategicAdvice: this.generateStrategicAdvice(topRegion, domain, trlStage)
      };
    }

    /**
     * Поиск подходящего синергетического кросс-регионального маршрута
     */
    matchSynergyPattern(topCode, domain, trlStage) {
      if (domain === "hardware_robotics" || topCode === "gba") {
        return this.data.synergyPatterns.find(p => p.id === "CROSS_BORDER_EXPRESS") || this.data.synergyPatterns[0];
      }
      return this.data.synergyPatterns.find(p => p.id === "FULL_STACK_TRIANGLE") || this.data.synergyPatterns[0];
    }

    /**
     * Генерация текстового стратегического вердикта
     */
    generateStrategicAdvice(topRegion, domain, trlStage) {
      if (topRegion.code === "yrd") {
        return `Рекомендовано развертывание в Дельте Янцзы (Шанхай / Ханчжоу): проект получает доступ к шанхайской «единой крыше» институционального сжатия NMPA и терпеливому капиталу, опираясь на научную инфраструктуру Чжанцзяна и производственные кластеры Линьгана.`;
      } else if (topRegion.code === "gba") {
        return `Рекомендовано развертывание в Большом Заливе (Шэньчжэнь / Гонконг): критически важно использовать 48-часовой цикл прототипирования в Хуацянбэй/Баоань и трансграничный финансово-патентный шлюз Гонконга через регуляторную песочницу Хэтао.`;
      } else {
        return `Рекомендовано развертывание в Пекине (Чжунгуаньцунь / Хуайжоу): непревзойденный доступ к фундаментальным кадрам CAS/Tsinghua и суверенному государственному заказу при поддержке синхротрона HEPS.`;
      }
    }

    /**
     * Генерация комплексного кросс-регионального отчета (Markdown, JSON, Brief)
     */
    generateCrossRegionalReport(options = {}) {
      const format = options.format || 'markdown';
      const velocities = {
        yrd: this.calculateEffectiveVelocity('yrd'),
        gba: this.calculateEffectiveVelocity('gba'),
        jing_jin_ji: this.calculateEffectiveVelocity('jing_jin_ji')
      };

      if (format === 'json') {
        return JSON.stringify({
          schema: "v2.3.0-cross-regional-report",
          timestamp: new Date().toISOString(),
          macroRegions: this.data.regions,
          velocities,
          synergyPatterns: this.data.synergyPatterns
        }, null, 2);
      }

      if (format === 'brief') {
        return `🇨🇳 СВОДНЫЙ КРОСС-РЕГИОНАЛЬНЫЙ БРИФ (15-я пятилетка 2026–2030)
1. ДЕЛЬТА ЯНЦЗЫ (Шанхай): v_eff = ${velocities.yrd.vEff} | Меганаука, кванты, биосинтез, IDE-госсимбиоз.
2. БОЛЬШОЙ ЗАЛИВ (Шэньчжэнь): v_eff = ${velocities.gba.vEff} | Аппаратный спринт (48 ч), оффшорный шлюз Хэтао/Гонконг.
3. ПЕКИН (Чжунгуаньцунь): v_eff = ${velocities.jing_jin_ji.vEff} | Суверенный ИИ, институты CAS, TRL 1-3, госзаказ.
* Максимальная синергия достигается в треугольнике «Пекин (R&D) -> Шэньчжэнь (Прототип) -> Шанхай (Серия)».`;
      }

      // Формат Markdown
      return `# 🇨🇳 Аналитический компаратор инновационных макрорегионов Китая
**Горизонт:** 15-я пятилетка КНР (2026–2030) | **Теория:** Монография Лю Лихуа и Майка Даниловича (2026)  
**Регламент:** Safe-by-Design Offline-First (100% автономность)

---

## 1. Сравнительная институциональная скорость (IDE Velocity)

$$\\text{Velocity}_{eff} = \\frac{C \\times I \\times A}{100 \\times D_{counter}}$$

| Макрорегион | Вектор $(C, I, A)$ | Контрфактор $D_{counter}$ | $v_{nominal}$ | **$v_{eff}$** | Потеря от трения |
|---|---|---|---|---|---|
| **Дельта Янцзы (Шанхай)** | $(8.8, 9.1, 9.2)$ | ${velocities.yrd.dCounter} | ${velocities.yrd.vNominal} | **${velocities.yrd.vEff}** | -${velocities.yrd.resistanceLossPct}% |
| **Большой Залив (Шэньчжэнь)** | $(7.4, 9.6, 7.8)$ | ${velocities.gba.dCounter} | ${velocities.gba.vNominal} | **${velocities.gba.vEff}** | -${velocities.gba.resistanceLossPct}% |
| **Пекин (Jing-Jin-Ji)** | $(9.5, 7.5, 9.8)$ | ${velocities.jing_jin_ji.dCounter} | ${velocities.jing_jin_ji.vNominal} | **${velocities.jing_jin_ji.vEff}** | -${velocities.jing_jin_ji.resistanceLossPct}% |

---

## 2. 6-осевой профиль возможностей макрорегионов

1. **Институциональное сжатие ($C$):** Пекин ($9.5$) > Шанхай ($8.8$) > Шэньчжэнь ($7.4$)
2. **Вертикальная интеграция ($I$):** Шэньчжэнь ($9.6$) > Шанхай ($9.1$) > Пекин ($7.5$)
3. **Поглощение рисков ($A$):** Пекин ($9.8$) > Шанхай ($9.2$) > Шэньчжэнь ($7.8$)
4. **Скорость прототипирования ($H_{proto}$):** Шэньчжэнь (**2 дня**, 9.9) > Шанхай (14 дней, 7.2) > Пекин (21 день, 5.2)
5. **Меганаука и фронтир TRL 1-3 ($F_{sc}$):** Пекин ($9.9$) > Шанхай ($9.6$) > Шэньчжэнь ($7.9$)
6. **Трансграничная гибкость ($X_{cross}$):** Большой Залив (**9.7**) > Шанхай ($7.0$) > Пекин ($4.8$)

---

## 3. Синергетические кросс-региональные маршруты

${this.data.synergyPatterns.map(p => `### 🔺 ${p.nameEn} (Мультипликатор: $\\times ${p.multiplier}$)
- **Конвейер:** \`${p.pipeline}\`
- **Выигрыш во времени:** ~${p.timeGainWeeks} недель
- **Описание:** ${p.description}
`).join('\n')}

---
*Сформировано автономным движком China Innovation Navigator (v2.3.0).*`;
    }
  }

  // Экспорт для Node.js/CommonJS и глобального браузерного окружения
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ChinaMacroRegionEngine, MACRO_REGIONS_DATA, hydrateMacroRegionsFromBundle };
  }
  if (typeof global !== 'undefined') {
    global.ChinaMacroRegionEngine = ChinaMacroRegionEngine;
    global.MACRO_REGIONS_DATA = MACRO_REGIONS_DATA;
    global.hydrateMacroRegionsFromBundle = hydrateMacroRegionsFromBundle;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
