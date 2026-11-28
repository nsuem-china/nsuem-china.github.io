/**
 * frontend/ide_engine.js — Аналитический движок IDE (C × I × A) и симулятор институциональной скорости
 * Проект: Навигатор по инновационному Китаю (Шанхай и Дельта Янцзы)
 * 
 * Теоретический базис:
 * Лю Лихуа, Майк Данилович (2026). "The Transformation of China: State-Driven Ecosystems,
 * Industrial Dynamics, and Deep-Tech Horizons".
 * 
 * Архитектурный регламент: Safe-by-Design (Offline First, 0 внешних CDN и зависимостей).
 */

(function (global) {
  "use strict";

  // Весовые коэффициенты контрфакторов по фазам зрелости TRL
  const TRL_WEIGHTS = {
    frontier: { // TRL 1–3: фундаментальный фронтир
      choke: 0.40,
      ip: 0.30,
      lockin: 0.20,
      neijuan: 0.10
    },
    death_valley: { // TRL 4–6: инженерная валидация и прототипирование
      choke: 0.30,
      lockin: 0.30,
      neijuan: 0.25,
      ip: 0.15
    },
    industrial: { // TRL 7–9: MRL / индустриальная сборка и масштабирование
      neijuan: 0.50,
      lockin: 0.20,
      choke: 0.20,
      ip: 0.10
    },
    default: {
      neijuan: 0.25,
      choke: 0.35,
      lockin: 0.20,
      ip: 0.20
    }
  };

  // Пороговое значение институциональной скорости (ниже — затухание R&D)
  const CRITICAL_VELOCITY_THRESHOLD = 1.25;

  /**
   * Определение весового профиля по диапазону TRL
   * @param {Array<number>} trlRange - [minTrl, maxTrl]
   */
  function getWeightsForTrl(trlRange) {
    if (!Array.isArray(trlRange) || trlRange.length === 0) {
      return TRL_WEIGHTS.default;
    }
    const avgTrl = (trlRange[0] + (trlRange[1] || trlRange[0])) / 2;
    if (avgTrl <= 3.5) return TRL_WEIGHTS.frontier;
    if (avgTrl <= 6.5) return TRL_WEIGHTS.death_valley;
    return TRL_WEIGHTS.industrial;
  }

  /**
   * Расчет номинальной скорости государственной экосистемы (IDE Raw Multiplier)
   * Formula: v_raw = (C * I * A) / 100
   */
  function computeRawVelocity(c, i, a) {
    const vc = Math.max(1, Math.min(10, Number(c) || 1));
    const vi = Math.max(1, Math.min(10, Number(i) || 1));
    const va = Math.max(1, Math.min(10, Number(a) || 1));
    return Number(((vc * vi * va) / 100).toFixed(2));
  }

  /**
   * Расчет дисконтирующего фактора институциональных контрфакторов (D_counter)
   * Formula: D_counter = 1 + sum(w_k * (Score_k / 10))
   */
  function computeCounterDiscount(vector, trlRange) {
    const w = getWeightsForTrl(trlRange);
    const neijuan = Math.max(1, Math.min(10, Number(vector.neijuan) || 1));
    const choke = Math.max(1, Math.min(10, Number(vector.choke) || 1));
    const lockin = Math.max(1, Math.min(10, Number(vector.lockin) || 1));
    const ip = Math.max(1, Math.min(10, Number(vector.ip) || 1));

    const frictionSum =
      w.neijuan * (neijuan / 10) +
      w.choke * (choke / 10) +
      w.lockin * (lockin / 10) +
      w.ip * (ip / 10);

    return Number((1 + frictionSum).toFixed(3));
  }

  /**
   * Комплексный расчет метрик институциональной скорости
   * @param {Object} vector - {c, i, a, neijuan, choke, lockin, ip}
   * @param {Array<number>} trlRange - [minTrl, maxTrl]
   */
  function computeIdeVelocity(vector, trlRange) {
    const safeVec = {
      c: Math.max(1, Math.min(10, Number(vector.c) || 1)),
      i: Math.max(1, Math.min(10, Number(vector.i) || 1)),
      a: Math.max(1, Math.min(10, Number(vector.a) || 1)),
      neijuan: Math.max(1, Math.min(10, Number(vector.neijuan) || 1)),
      choke: Math.max(1, Math.min(10, Number(vector.choke) || 1)),
      lockin: Math.max(1, Math.min(10, Number(vector.lockin) || 1)),
      ip: Math.max(1, Math.min(10, Number(vector.ip) || 1))
    };

    const vRaw = computeRawVelocity(safeVec.c, safeVec.i, safeVec.a);
    const dCounter = computeCounterDiscount(safeVec, trlRange);
    const vEff = Number((vRaw / dCounter).toFixed(2));

    const compositeIde = vRaw; // Совместимость с legacy-индикаторами
    const avgRisk = Number(((safeVec.neijuan + safeVec.choke + safeVec.lockin + safeVec.ip) / 4).toFixed(2));
    const netIndex = Number((compositeIde / Math.max(1, avgRisk)).toFixed(2));

    // Resilience margin: запас прочности относительно критического порога
    const resilienceMarginPct = Number((((vEff - CRITICAL_VELOCITY_THRESHOLD) / CRITICAL_VELOCITY_THRESHOLD) * 100).toFixed(1));

    return {
      vector: safeVec,
      vRaw,
      dCounter,
      vEff,
      compositeIde,
      avgRisk,
      netIndex,
      criticalThreshold: CRITICAL_VELOCITY_THRESHOLD,
      resilienceMarginPct,
      isResilient: vEff >= CRITICAL_VELOCITY_THRESHOLD
    };
  }

  /**
   * Диагностика стресс-тестирования институциональной устойчивости
   */
  function runStressTest(vector) {
    const a = Number(vector.a) || 1;
    const neijuan = Number(vector.neijuan) || 1;
    const choke = Number(vector.choke) || 1;
    const lockin = Number(vector.lockin) || 1;
    const ip = Number(vector.ip) || 1;
    const i = Number(vector.i) || 1;
    const c = Number(vector.c) || 1;

    if (a <= 4 && neijuan >= 7) {
      return {
        code: "SUBSIDY_COLLAPSE",
        severity: "danger",
        borderColor: "#ef4444",
        backgroundColor: "rgba(239, 68, 68, 0.18)",
        title: "🚨 СТРЕСС-ТЕСТ ПРОВАЛЕН (Обрыв субсидий):",
        message: "При резком сокращении госсубсидий (A≤4) и высокой внутренней конкуренции (Neijuan≥7) кластер схлопывается в дефляционной ценовой войне без перехода к новым физическим принципам."
      };
    }

    if (choke >= 8 && i < 7) {
      return {
        code: "SANCTION_BLOCKADE",
        severity: "warning",
        borderColor: "#f59e0b",
        backgroundColor: "rgba(245, 158, 11, 0.15)",
        title: "⚠️ САНКЦИОННЫЙ БАРЬЕР (Chokepoint≥8):",
        message: "Критическая зависимость от импортных компонентов (САПР, криогеника, лазерные дифракционные решетки) при недостаточной вертикальной интеграции (I<7) блокирует трансляцию TRL 1–3 в TRL 4–6."
      };
    }

    if (lockin >= 8) {
      return {
        code: "LOCKIN_STAGNATION",
        severity: "warning",
        borderColor: "#eab308",
        backgroundColor: "rgba(234, 179, 8, 0.15)",
        title: "⚠️ РИСК ПРЕЖДЕВРЕМЕННОЙ ФИКСАЦИИ (Lock-in≥8):",
        message: "Директивный выбор неоптимального технологического стандарта государством на ранней стадии отсекает прорывные альтернативные архитектуры."
      };
    }

    if (ip >= 8 && c < 6) {
      return {
        code: "IP_FRICTION_FREEZE",
        severity: "warning",
        borderColor: "#a855f7",
        backgroundColor: "rgba(168, 85, 247, 0.15)",
        title: "⚠️ БАРЬЕР ТРАНСФЕРА РИД (IP-Friction≥8):",
        message: "Страх академического руководства перед обвинениями в «утрате госимущества» замораживает передачу патентов спин-оффам."
      };
    }

    return {
      code: "SUSTAINABLE",
      severity: "success",
      borderColor: "#10b981",
      backgroundColor: "rgba(16, 185, 129, 0.14)",
      title: "✅ УСТОЙЧИВЫЙ КОНТУР:",
      message: "Институциональное сжатие и поглощение рисков (IDE) компенсируют трения среды. Скорость внедрения превышает порог угасания."
    };
  }

  /**
   * Сценарные пресеты стресс-тестирования для быстрого моделирования
   */
  function getScenarioPresets() {
    return [
      {
        id: "STATE_CHAMPION",
        name: "Госчемпион (15-я пятилетка)",
        badge: "IDE Max",
        color: "#10b981",
        description: "Максимальная концентрация госресурса, single-roof размещение и долгосрочный терпеливый капитал.",
        vector: { c: 9, i: 9, a: 10, neijuan: 3, choke: 8, lockin: 5, ip: 4 }
      },
      {
        id: "SANCTIONS_WALL",
        name: "Санкционная блокада TRL 1–3",
        badge: "Chokepoint 10",
        color: "#f59e0b",
        description: "Отрезание зарубежных криостатов, САПР и лазеров при форсированной вертикальной интеграции.",
        vector: { c: 8, i: 9, a: 9, neijuan: 2, choke: 10, lockin: 6, ip: 6 }
      },
      {
        id: "SUBSIDY_CLIFF",
        name: "Обрыв субсидий (A-Shock)",
        badge: "A-Shock",
        color: "#ef4444",
        description: "Сворачивание муниципальных дотаций при ожесточенном ценовом демпинге и Neijuan.",
        vector: { c: 5, i: 6, a: 2, neijuan: 9, choke: 7, lockin: 5, ip: 5 }
      },
      {
        id: "MARKET_DRIVE",
        name: "Рыночный венчур (Ханчжоу)",
        badge: "Anti-IDE",
        color: "#06b6d4",
        description: "Опора на частный капитал, алгоритмическую гибкость и свободу РИД (Westlake, DeepSeek, Unitree).",
        vector: { c: 6, i: 7, a: 4, neijuan: 8, choke: 5, lockin: 3, ip: 2 }
      },
      {
        id: "DEATH_VALLEY",
        name: "Ловушка Долины смерти (TRL 4–6)",
        badge: "Deadlock",
        color: "#a855f7",
        description: "Разрыв цепочки между лабораторным образцом и серийным заводом, высокое трение РИД.",
        vector: { c: 6, i: 3, a: 5, neijuan: 6, choke: 8, lockin: 8, ip: 9 }
      }
    ];
  }

  /**
   * Анализ чувствительности (Sensitivity Analysis)
   * Рассчитывает отклик vEff на единичное изменение каждого параметра
   */
  function getSensitivityAnalysis(vector, trlRange) {
    const base = computeIdeVelocity(vector, trlRange);
    const deltas = {};

    ["c", "i", "a", "neijuan", "choke", "lockin", "ip"].forEach(factor => {
      const tweaked = Object.assign({}, vector);
      const isDriver = ["c", "i", "a"].includes(factor);
      const shift = tweaked[factor] < 10 ? 1 : -1;
      tweaked[factor] = tweaked[factor] + shift;
      const res = computeIdeVelocity(tweaked, trlRange);
      const deltaVal = Number(((res.vEff - base.vEff) / shift).toFixed(3));
      deltas[factor] = {
        factor,
        isDriver,
        sensitivity: deltaVal,
        impactDirection: deltaVal >= 0 ? "positive" : "negative"
      };
    });

    return {
      baseVelocity: base.vEff,
      sensitivities: deltas
    };
  }

  /**
   * Сравнительный анализ двух институциональных профилей
   */
  function compareProfiles(vecA, vecB, trlA, trlB) {
    const resA = computeIdeVelocity(vecA, trlA);
    const resB = computeIdeVelocity(vecB, trlB);

    return {
      profileA: resA,
      profileB: resB,
      deltaRaw: Number((resB.vRaw - resA.vRaw).toFixed(2)),
      deltaDiscount: Number((resB.dCounter - resA.dCounter).toFixed(3)),
      deltaEffective: Number((resB.vEff - resA.vEff).toFixed(2)),
      deltaResiliencePct: Number((resB.resilienceMarginPct - resA.resilienceMarginPct).toFixed(1))
    };
  }

  // =========================================================================
  // КОНТРОЛЬНАЯ ГРУППА ХАНЧЖОУ (ANTI-IDE BENCHMARK) И ДИХОТОМИЧЕСКИЙ МОДУЛЬ
  // =========================================================================

  /**
   * Калибровочные институциональные профили Ханчжоу
   */
  const HANGZHOU_BENCHMARK_PROFILES = {
    aggregate: {
      id: "HZ_AGGREGATE",
      title: "Ханчжоу: Общий Anti-IDE профиль",
      district: "Hangzhou (Dream Town & Westlake District)",
      vector: { c: 6, i: 7, a: 4, neijuan: 8, choke: 5, lockin: 3, ip: 2 },
      trl_range: [1, 6],
      description: "Контрольная группа против госкапитализма Шанхая: частные прорывы AGI, независимая робототехника и частные институты.",
      model_type: "Market-Driven Anti-IDE"
    },
    ai_sovereign: {
      id: "HZ_DEEPSEEK_AI",
      title: "DeepSeek / High-Flyer & Alibaba Qwen",
      counterpart_shanghai: "DOMAIN_02_SOVEREIGN_AI4S",
      counterpart_title: "Shanghai AI Lab (InternLM/InternScience)",
      vector: { c: 6, i: 8, a: 4, neijuan: 8, choke: 6, lockin: 3, ip: 2 },
      trl_range: [2, 5],
      key_actors: [
        "DeepSeek (Лян Вэньфэн / High-Flyer AI)",
        "Alibaba DAMO Academy & Qwen Lab",
        "Zhejiang University AI Institute"
      ],
      model_philosophy: "Рыночный алгоритмический венчур: архитектуры Sparse MoE и MLA, минимизация GPU-издержек, отсутствие бюрократического утверждения стандартов.",
      model_type: "Market-Driven Anti-IDE"
    },
    embodied_robotics: {
      id: "HZ_UNITREE_ROBOTICS",
      title: "Unitree Robotics & DeepRobotics",
      counterpart_shanghai: "DOMAIN_03_EMBODIED_AI_ROBOTICS",
      counterpart_title: "Наццентр робототехники (Канцяо) & Fourier",
      vector: { c: 5, i: 8, a: 3, neijuan: 9, choke: 4, lockin: 3, ip: 2 },
      trl_range: [4, 6],
      key_actors: [
        "Unitree Robotics (Ван Синсин, гуманоиды H1/G1, четвероногие Go2/B2)",
        "DeepRobotics (промышленные роботы серии Jueying)"
      ],
      model_philosophy: "Радикальное снижение себестоимости (BOM) и рыночная монетизация: собственные сервоприводы, опора на частный спрос без ожидания госполигонов.",
      model_type: "Market-Driven Anti-IDE"
    },
    neurotech_bci: {
      id: "HZ_BRAINCO_BCI",
      title: "BrainCo (Ханьбинь Кэцзи)",
      counterpart_shanghai: "DOMAIN_05_NEUROTECH_INVASIVE_BCI",
      counterpart_title: "NeuroXess + SIMIT CAS + Госпиталь Хуашань",
      vector: { c: 6, i: 7, a: 4, neijuan: 7, choke: 4, lockin: 4, ip: 3 },
      trl_range: [3, 7],
      key_actors: [
        "BrainCo (Ханьбичэн / Гарвардский спин-офф в Ханчжоу)",
        "Zhejiang University Brain-Computer Interface Center"
      ],
      model_philosophy: "Неинвазивные нейроинтерфейсы и потребительская реабилитация: быстрая монетизация в образовании и протезировании без ожидания клинических NMPA-разрешений.",
      model_type: "Market-Driven Anti-IDE"
    },
    megascience_academia: {
      id: "HZ_WESTLAKE_UNIV",
      title: "Westlake University (Университет Сиху)",
      counterpart_shanghai: "DOMAIN_01_PHOTONICS_MEGASCIENCE",
      counterpart_title: "Академия наук CAS (SSRF, SHINE) + SJTU",
      vector: { c: 7, i: 6, a: 5, neijuan: 4, choke: 7, lockin: 3, ip: 2 },
      trl_range: [1, 4],
      key_actors: [
        "Westlake University (Президент Ши Игун)",
        "Частный эндаумент-фонд (Tencent, Wanda, Geely)",
        "Westlake Institute for Advanced Study"
      ],
      model_philosophy: "Частный эндаумент-университет международного образца: полная автономия PI-лабораторий, отсутствие советского госаппарата, нулевой страх утраты госимущества.",
      model_type: "Market-Driven Anti-IDE"
    }
  };

  /**
   * Получить 4 структурированные технологические дуэли (Шанхай vs Ханчжоу)
   */
  function getDichotomyPairs() {
    return [
      {
        id: "pair_ai",
        domain_code: "DOMAIN_02_SOVEREIGN_AI4S",
        name: "Суверенный ИИ и AI4S: Shanghai AI Lab vs DeepSeek / Qwen",
        trl_range: [2, 4],
        shanghai: {
          title: "Шанхай (IDE-Симбиоз): Shanghai AI Lab & InternLM/InternScience",
          vector: { c: 9, i: 8, a: 8, neijuan: 6, choke: 9, lockin: 7, ip: 5 },
          anchor: "Сюйхуэй (West Bund) & Чжанцзян",
          advantages: "Суперкомпьютерные субсидируемые кластеры, прямой госзаказ MOST, сопряжение с мокрыми лабораториями синтеза биологических молекул.",
          vulnerabilities: "Критическая уязвимость к дефициту GPU (Choke=9), административные циклы согласования весов моделей."
        },
        hangzhou: {
          title: "Ханчжоу (Anti-IDE): DeepSeek (High-Flyer) & Alibaba Qwen",
          vector: HANGZHOU_BENCHMARK_PROFILES.ai_sovereign.vector,
          anchor: "Dream Town (Ханчжоу)",
          advantages: "Высочайшая алгоритмическая гибкость (Sparse MoE, MLA), обход аппаратного дефицита за счет математики, открытые релизы весов.",
          vulnerabilities: "Высокая рыночная конкуренция Neijuan (8/10), отсутствие прямой страховки крупномасштабных рисков со стороны бюджета (A=4)."
        },
        trade_off_thesis: "Шанхай выигрывает в капиталоемком мультимодальном сопряжении науки (AI4S), Ханчжоу доминирует в скорости алгоритмической оптимизации и рыночной стоимости инференса.",
        proxy_metrics: [
          "Стоимость инференса на 1 млн токенов (API DeepSeek vs Shanghai AI Lab)",
          "Количество звезд и внешних форков на HuggingFace/GitHub",
          "Доля синтезированных соединений в закрытых госпрограммах vs открытых рыночных пайплайнах"
        ]
      },
      {
        id: "pair_robotics",
        domain_code: "DOMAIN_03_EMBODIED_AI_ROBOTICS",
        name: "Воплощенный интеллект: Наццентр Канцяо & Fourier vs Unitree & DeepRobotics",
        trl_range: [4, 6],
        shanghai: {
          title: "Шанхай (IDE-Симбиоз): Наццентр робототехники (Канцяо) & Fourier",
          vector: { c: 8, i: 9, a: 8, neijuan: 10, choke: 6, lockin: 7, ip: 3 },
          anchor: "Канцяо (Долина роботов) & Миньхан",
          advantages: "Госстандарт открытой платформы Qinglong, субсидирование 50% стоимости закупки заводами Шанхая, полигон Sim2Real SafeVerse.",
          vulnerabilities: "Критический перегрев рынка Neijuan (10/10), риск преждевременной фиксации на двуногом форм-факторе (Lock-in=7)."
        },
        hangzhou: {
          title: "Ханчжоу (Anti-IDE): Unitree Robotics (H1/G1) & DeepRobotics",
          vector: HANGZHOU_BENCHMARK_PROFILES.embodied_robotics.vector,
          anchor: "Бинцзян & Westlake District (Ханчжоу)",
          advantages: "Рекордно низкий BOM ($16k за гуманоида G1), массовый экспорт на глобальные рынки, коммерческая самоокупаемость без госдотаций.",
          vulnerabilities: "Низкая подушка безопасности при рецессии венчурного капитала (A=3), жесткая ценовая война Neijuan (9/10)."
        },
        trade_off_thesis: "Шанхай формирует институционально защищенный промышленный стек стандартов, Ханчжоу ломает мировую шкалу себестоимости через безжалостный рыночный инжиниринг.",
        proxy_metrics: [
          "Реальная цена отгрузки серийного гуманоида конечному клиенту",
          "Объем ежемесячных поставок шасси сторонним R&D-лабораториям",
          "Число часов автономной работы без механических поломок в реальном цеху"
        ]
      },
      {
        id: "pair_bci",
        domain_code: "DOMAIN_05_NEUROTECH_INVASIVE_BCI",
        name: "Нейроинтерфейсы (BCI): NeuroXess + Хуашань vs BrainCo",
        trl_range: [2, 4],
        shanghai: {
          title: "Шанхай (IDE-Симбиоз): NeuroXess + SIMIT CAS + Госпиталь Хуашань",
          vector: { c: 9, i: 9, a: 8, neijuan: 3, choke: 7, lockin: 5, ip: 4 },
          anchor: "Сюйхуэй (ул. Юэян 320 & Госпиталь Хуашань)",
          advantages: "Сжатие клинического согласования (C=9), субдуральные 256-канальные гибкие матрицы, прямой доступ к нейрохирургам мирового уровня.",
          vulnerabilities: "Длительные клинические циклы NMPA, сложный трансфер прав на клинические датасеты пациентов."
        },
        hangzhou: {
          title: "Ханчжоу (Anti-IDE): BrainCo (Ханьбинь Кэцзи)",
          vector: HANGZHOU_BENCHMARK_PROFILES.neurotech_bci.vector,
          anchor: "Westlake District (Ханчжоу)",
          advantages: "Быстрый вывод на потребительский рынок неинвазивных протезов рук и гарнитур концентрации, выручка в сотни миллионов юаней.",
          vulnerabilities: "Физический барьер черепной коробки для разрешения ЭЭГ (невозможность считывания отдельных нейронов для сложных моторных задач)."
        },
        trade_off_thesis: "Шанхай штурмует фундаментальный медицинский фронтир восстановления утраченных функций мозга, Ханчжоу максимизирует рыночный охват доступных неинвазивных устройств.",
        proxy_metrics: [
          "Плотность регистрирующих каналов на квадратный миллиметр коры",
          "Срок сохранения функциональности электродной матрицы без глиоза",
          "Выручка от коммерческих продаж изделий на внутреннем и экспортном рынках"
        ]
      },
      {
        id: "pair_academia",
        domain_code: "DOMAIN_01_PHOTONICS_MEGASCIENCE",
        name: "Фундаментальный фронтир: Академические мегаустановки CAS vs Westlake University",
        trl_range: [1, 3],
        shanghai: {
          title: "Шанхай (IDE-Симбиоз): Синхротрон SSRF, SHINE, SEL 100PW + SJTU",
          vector: { c: 7, i: 9, a: 10, neijuan: 1, choke: 10, lockin: 5, ip: 6 },
          anchor: "Чжанцзян & Цзядин",
          advantages: "Бюджет мегаустановок свыше 10 млрд юаней, абсолютная государственная защита от рыночных банкротств (A=10), уникальное атомарное разрешение.",
          vulnerabilities: "Критическая зависимость от импортных криостатов и дифракционных решеток (Choke=10), барьеры выделения университетских стартапов."
        },
        hangzhou: {
          title: "Ханчжоу (Anti-IDE): Westlake University (Ши Игун)",
          vector: HANGZHOU_BENCHMARK_PROFILES.megascience_academia.vector,
          anchor: "Кампус Юньгу (Ханчжоу)",
          advantages: "Частная эндаумент-модель, прямые гранты PI без бюрократических отчетов, свободный трансфер 100% РИД ученым без обвинений в утрате госимущества.",
          vulnerabilities: "Ограниченность CAPEX частных доноров (невозможность самостоятельного строительства рентгеновских лазеров масштаба SHINE)."
        },
        trade_off_thesis: "Шанхай концентрирует национальную тяжелую физическую инфраструктуру, Ханчжоу создает институт гибких открытий свободных исследовательских групп.",
        proxy_metrics: [
          "Публикации в Nature/Science на одного ведущего исследователя (PI)",
          "Доля международного контингента постдоков и профессоров",
          "Скорость патентования и лицензирования разработок без согласования с министерствами"
        ]
      }
    ];
  }

  /**
   * Комплексный расчет метрик дихотомического анализа Шанхай vs Ханчжоу
   * @param {Object} shanghaiVector - институциональный вектор Шанхая
   * @param {Object} hangzhouVector - институциональный вектор Ханчжоу
   * @param {Array<number>} trlRange - диапазон зрелости TRL
   */
  function calculateDichotomyAnalysis(shanghaiVector, hangzhouVector, trlRange) {
    const range = trlRange || [2, 5];
    const shRes = computeIdeVelocity(shanghaiVector, range);
    const hzRes = computeIdeVelocity(hangzhouVector, range);

    const deltaVelocity = Number((shRes.vEff - hzRes.vEff).toFixed(2));
    const velocityRatio = Number((shRes.vEff / Math.max(0.01, hzRes.vEff)).toFixed(2));
    
    // Отношение государственного поглощения рисков (A)
    const symbiosisRatio = Number(((Number(shanghaiVector.a) || 1) / Math.max(1, Number(hangzhouVector.a) || 1)).toFixed(2));

    // Отношение риска удушения (Chokepoint) к риску ценовой инволюции (Neijuan)
    const shChokeVsNeijuan = Number(((Number(shanghaiVector.choke) || 1) / Math.max(1, Number(shanghaiVector.neijuan) || 1)).toFixed(2));
    const hzChokeVsNeijuan = Number(((Number(hangzhouVector.choke) || 1) / Math.max(1, Number(hangzhouVector.neijuan) || 1)).toFixed(2));

    // Разница запаса прочности
    const resilienceDelta = Number((shRes.resilienceMarginPct - hzRes.resilienceMarginPct).toFixed(1));

    // Моделирование стресс-шоков
    // 1. Ужесточение технологических санкций (+2 Chokepoint, -1 Integration)
    const sanctionShockSH = computeIdeVelocity({
      ...shanghaiVector,
      choke: Math.min(10, (Number(shanghaiVector.choke) || 1) + 2),
      i: Math.max(1, (Number(shanghaiVector.i) || 1) - 1)
    }, range);
    const sanctionShockHZ = computeIdeVelocity({
      ...hangzhouVector,
      choke: Math.min(10, (Number(hangzhouVector.choke) || 1) + 2),
      i: Math.max(1, (Number(hangzhouVector.i) || 1) - 1)
    }, range);

    // 2. Обрыв субсидий / Финансовый кризис (-4 Absorption, +2 Neijuan)
    const subsidyShockSH = computeIdeVelocity({
      ...shanghaiVector,
      a: Math.max(1, (Number(shanghaiVector.a) || 1) - 4),
      neijuan: Math.min(10, (Number(shanghaiVector.neijuan) || 1) + 2)
    }, range);
    const subsidyShockHZ = computeIdeVelocity({
      ...hangzhouVector,
      a: Math.max(1, (Number(hangzhouVector.a) || 1) - 2), // В Ханчжоу A изначально ниже
      neijuan: Math.min(10, (Number(hangzhouVector.neijuan) || 1) + 2)
    }, range);

    // Оценка ключевых уязвимостей
    let primaryAdvantageSH = "Государственное поглощение рисков (A) и единая промышленная координация";
    let primaryRiskSH = "Санкционная блокада (Chokepoints) и административная инерция трансфера РИД";
    let primaryAdvantageHZ = "Алгоритмическая мобильность, отсутствие барьеров РИД и низкая себестоимость";
    let primaryRiskHZ = "Жесточайшая ценовая война (Neijuan) и отсутствие долгосрочной подушки капитала";

    let verdict = "";
    if (deltaVelocity > 0.5) {
      verdict = "Госсимбиоз Шанхая обеспечивает превосходящую институциональную скорость за счет масштабного поглощения рисков и вертикальной связности цепочек.";
    } else if (deltaVelocity < -0.5) {
      verdict = "Рыночный венчурный драйв Ханчжоу опережает шанхайскую модель благодаря гибкости, низким издержкам и быстрому рыночному циклу без трения РИД.";
    } else {
      verdict = "Паритет моделей: государственная защитная подушка Шанхая компенсирует меньшую рыночную гибкость, обеспечивая сопоставимую эффективную скорость.";
    }

    return {
      shanghai: shRes,
      hangzhou: hzRes,
      deltaVelocity,
      velocityRatio,
      symbiosisRatio,
      resilienceDelta,
      shChokeVsNeijuan,
      hzChokeVsNeijuan,
      stressShocks: {
        sanctionShock: {
          shanghaiVelocity: sanctionShockSH.vEff,
          hangzhouVelocity: sanctionShockHZ.vEff,
          shanghaiDropPct: Number((((sanctionShockSH.vEff - shRes.vEff) / shRes.vEff) * 100).toFixed(1)),
          hangzhouDropPct: Number((((sanctionShockHZ.vEff - hzRes.vEff) / hzRes.vEff) * 100).toFixed(1))
        },
        subsidyShock: {
          shanghaiVelocity: subsidyShockSH.vEff,
          hangzhouVelocity: subsidyShockHZ.vEff,
          shanghaiDropPct: Number((((subsidyShockSH.vEff - shRes.vEff) / shRes.vEff) * 100).toFixed(1)),
          hangzhouDropPct: Number((((subsidyShockHZ.vEff - hzRes.vEff) / hzRes.vEff) * 100).toFixed(1))
        }
      },
      tradeOffs: {
        primaryAdvantageSH,
        primaryRiskSH,
        primaryAdvantageHZ,
        primaryRiskHZ
      },
      verdict
    };
  }

  // =========================================================================
  // МОБИЛЬНЫЙ ГЕНЕРАТОР ПОЛЕВЫХ ОТЧЕТОВ ДЛЯ iOS (MARKDOWN, BRIEF, JSON PATCH)
  // =========================================================================

  /**
   * Генератор полевого отчета технологической разведки
   * @param {Object} options
   */
  function generateFieldReport(options) {
    const opts = options || {};
    const entity = opts.selectedEntity || null;
    const fieldState = opts.fieldState || {};
    const matrixData = opts.matrixData || { matrix_metadata: { version: "v2.2.1" }, domains: [] };
    const dateStr = opts.dateStr || new Date().toISOString().slice(0, 10);
    const dichotomyPairId = opts.dichotomyPairId || null;

    // 1. Формирование Executive Brief (для экрана iPhone)
    let brief = `📱 ПОЛЕВОЙ БРИФ ТЕХНОЛОГИЧЕСКОЙ РАЗВЕДКИ (Шанхай / Дельта Янцзы)\n`;
    brief += `Версия: ${matrixData.matrix_metadata.version || "v2.2.2"} | Дата: ${dateStr}\n`;
    brief += `--------------------------------------------------\n`;

    if (entity) {
      brief += `📍 Активный узел/домен: ${entity.name || entity.short_name || entity.district || "Не выбран"}\n`;
      if (entity.scores && entity.scores.ide_scores) {
        const ide = entity.scores.ide_scores;
        const risks = entity.scores.risk_scores;
        const vel = computeIdeVelocity({
          c: ide.compression, i: ide.integration, a: ide.absorption,
          neijuan: risks.neijuan, choke: risks.chokepoint, lockin: risks.lock_in, ip: risks.ip_friction
        }, entity.scores.trl_range || [2, 5]);

        brief += `⚡ Эффективная скорость (v_eff): ${vel.vEff} (v_raw: ${vel.vRaw}, D_friction: ${vel.dCounter})\n`;
        brief += `🛡️ Запас прочности: ${vel.resilienceMarginPct > 0 ? "+" : ""}${vel.resilienceMarginPct}% (${vel.isResilient ? "Устойчив" : "В зоне риска"})\n`;
        brief += `⚠️ Ключевой контрфактор: `;
        const maxRisk = Math.max(risks.neijuan, risks.chokepoint, risks.lock_in, risks.ip_friction);
        if (maxRisk === risks.chokepoint) brief += `Chokepoint (${risks.chokepoint}/10) — импортозависимость\n`;
        else if (maxRisk === risks.neijuan) brief += `Neijuan (${risks.neijuan}/10) — дефляционная конкуренция\n`;
        else if (maxRisk === risks.lock_in) brief += `Lock-in (${risks.lock_in}/10) — преждевременный стандарт\n`;
        else brief += `IP-Friction (${risks.ip_friction}/10) — трение передачи РИД\n`;
      }
    }

    brief += `\n⚖️ Дихотомия Шанхай (IDE) vs Ханчжоу (Anti-IDE):\n`;
    brief += `• Шанхай: Централизованный госсимбиоз, покрытие рисков государством (A=8..10), тяжелый CAPEX.\n`;
    brief += `• Ханчжоу: Рыночная самоокупаемость (A=3..4), алгоритмическая гибкость (DeepSeek), нулевое трение РИД.\n`;
    brief += `--------------------------------------------------\n`;
    brief += `💡 Рекомендация для интервью: сопоставлять открытые метрики стоимости инференса/BOM с заявленными TRL.`;

    // 2. Формирование полного Markdown-отчета
    let md = `# 🧭 Полевой отчет технологической разведки: Шанхай и Дельта Янцзы\n\n`;
    md += `> **Проект:** PRJ-CHINANAV | **Версия матрицы:** ${matrixData.matrix_metadata.version || "v2.2.2"} | **Дата фиксации:** ${dateStr}  \n`;
    md += `> **Теоретический базис:** Монография Лю Лихуа и Майка Даниловича (2026). IDE-модель ($v_{eff} = \\frac{C \\times I \\times A}{100 \\times D_{counter}}$).\n\n`;

    md += `## 1. Сводная калибровочная таблица доменов DeepTech\n\n`;
    md += `| Домен | TRL | База IDE | $v_{eff}$ (Поле) | $D_{counter}$ | Запас % | Neijuan | Choke | Lock-in | IP |\n`;
    md += `| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |\n`;

    const domainList = Array.isArray(matrixData.domains)
      ? matrixData.domains
      : (Array.isArray(matrixData.deeptech_thematic_domains) ? matrixData.deeptech_thematic_domains : []);

    domainList.forEach(d => {
      const b = (d.scores && d.scores.ide_scores) ? d.scores.ide_scores.composite_ide.toFixed(2) : "5.00";
      const s = (fieldState[d.domain_id] && fieldState[d.domain_id].sliders) ? fieldState[d.domain_id].sliders : {
        c: d.scores ? d.scores.ide_scores.compression : 7,
        i: d.scores ? d.scores.ide_scores.integration : 8,
        a: d.scores ? d.scores.ide_scores.absorption : 8,
        neijuan: d.scores ? d.scores.risk_scores.neijuan : 5,
        choke: d.scores ? d.scores.risk_scores.chokepoint : 7,
        lockin: d.scores ? d.scores.risk_scores.lock_in : 5,
        ip: d.scores ? d.scores.risk_scores.ip_friction : 4
      };
      const trl = (d.scores && d.scores.trl_range) ? d.scores.trl_range : [2, 5];
      const calc = computeIdeVelocity(s, trl);
      const sign = calc.resilienceMarginPct > 0 ? "+" : "";
      const dName = d.short_name || d.name || d.domain_id;
      md += `| **${dName}** | ${trl.join("–")} | ${b} | **${calc.vEff}** | ${calc.dCounter} | ${sign}${calc.resilienceMarginPct}% | ${s.neijuan} | ${s.choke} | ${s.lockin} | ${s.ip} |\n`;
    });

    md += `\n## 2. Сравнительная дихотомия: Шанхай (IDE) vs Ханчжоу (Anti-IDE)\n\n`;
    md += `Контрольная группа города Ханчжоу используется для устранения систематической ошибки госкапитализма:\n\n`;
    
    const pairs = getDichotomyPairs();
    pairs.forEach((p, idx) => {
      const shVec = p.shanghai.vector;
      const hzVec = p.hangzhou.vector;
      const analysis = calculateDichotomyAnalysis(shVec, hzVec, p.trl_range);
      
      md += `### 2.${idx + 1}. ${p.name}\n`;
      md += `*Диапазон зрелости:* TRL ${p.trl_range.join("–")} | *Дельта эффективной скорости:* $\\Delta v_{eff} = ${analysis.deltaVelocity > 0 ? "+" : ""}${analysis.deltaVelocity}$ | *Отношение симбиоза:* ${analysis.symbiosisRatio}x\n\n`;
      md += `| Параметр | Шанхай (Госсимбиоз) | Ханчжоу (Anti-IDE Венчур) |\n`;
      md += `| :--- | :--- | :--- |\n`;
      md += `| **Организация** | ${p.shanghai.title} | ${p.hangzhou.title} |\n`;
      md += `| **Вектор ($C, I, A$)** | $C=${shVec.c}, I=${shVec.i}, A=${shVec.a}$ ($v_{eff}=${analysis.shanghai.vEff}$) | $C=${hzVec.c}, I=${hzVec.i}, A=${hzVec.a}$ ($v_{eff}=${analysis.hangzhou.vEff}$) |\n`;
      md += `| **Контрфакторы** | Neijuan: ${shVec.neijuan}, Choke: ${shVec.choke}, Lock: ${shVec.lockin}, IP: ${shVec.ip} | Neijuan: ${hzVec.neijuan}, Choke: ${hzVec.choke}, Lock: ${hzVec.lockin}, IP: ${hzVec.ip} |\n`;
      md += `| **Ключевое преимущество** | ${p.shanghai.advantages} | ${p.hangzhou.advantages} |\n`;
      md += `| **Главная уязвимость** | ${p.shanghai.vulnerabilities} | ${p.hangzhou.vulnerabilities} |\n\n`;
      md += `> **Институциональный компромисс:** ${p.trade_off_thesis}\n\n`;
      md += `**Открытые метрики верификации (Proxy Metrics):**\n`;
      p.proxy_metrics.forEach(pm => {
        md += `- [ ] ${pm}\n`;
      });
      md += `\n`;
    });

    md += `## 3. Полевые калибровочные заметки исследователя\n\n`;
    let hasNotes = false;
    Object.keys(fieldState).forEach(id => {
      if (fieldState[id] && fieldState[id].note && fieldState[id].note.trim()) {
        hasNotes = true;
        md += `### 📌 Заметка по объекту: \`${id}\`\n`;
        md += `${fieldState[id].note.trim()}\n\n`;
      }
    });
    if (!hasNotes) {
      md += `*Полевые заметки отсутствуют (калибровки не зафиксированы вручную).* \n\n`;
    }

    md += `## 4. Протокол полевого комплаенса КНР (2026)\n`;
    md += `- Сбор данных ограничен открытыми источниками (патенты CNIPA, научные публикации SCI, открытые API, каталоги выставок).\n`;
    md += `- Все расчеты выполнены локально в браузере в строгом соответствии с Safe-by-Design Offline First.\n`;

    // 3. Формирование JSON-патча
    const jsonPatch = {
      patch_version: "v2.2.2-ios-delta",
      schema_target: "calibration_matrix.schema.json",
      exported_at: new Date().toISOString(),
      metadata: {
        compiler: "Antigravity IDE Engine & Mobile Field Reporter",
        framework: "Liu Lihua & Mike Danilovich (2026)",
        offline_compliant: true
      },
      student_field_calibration: fieldState,
      dichotomy_benchmark_summary: {
        hangzhou_aggregate_vector: HANGZHOU_BENCHMARK_PROFILES.aggregate.vector,
        active_entity: entity ? (entity.node_id || entity.domain_id || entity.id) : null
      }
    };

    return {
      brief,
      markdown: md,
      json: JSON.stringify(jsonPatch, null, 2),
      jsonPatch
    };
  }

  // Экспорт в глобальный контекст браузера или модуль CommonJS
  const IdeEngine = {
    TRL_WEIGHTS,
    CRITICAL_VELOCITY_THRESHOLD,
    HANGZHOU_BENCHMARK_PROFILES,
    getWeightsForTrl,
    computeRawVelocity,
    computeCounterDiscount,
    computeIdeVelocity,
    runStressTest,
    getScenarioPresets,
    getSensitivityAnalysis,
    compareProfiles,
    getDichotomyPairs,
    calculateDichotomyAnalysis,
    generateFieldReport
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = IdeEngine;
  } else {
    global.IdeEngine = IdeEngine;
  }

})(typeof window !== "undefined" ? window : globalThis);

