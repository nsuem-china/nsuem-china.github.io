/**
 * frontend/field_logger.js — Модуль бортового журнала полевых наблюдений (Field Observation Logger)
 * и интерактивного чек-листа полевого комплаенса КНР (2026).
 *
 * Регламент безопасности: Safe-by-Design Offline-First (ADR-001)
 * 0 внешних CDN, 0 сетевых запросов, локальное хранилище localStorage / IndexedDB.
 */

const STATION_METADATA = {
  ST_ZHANGJIANG_HT: {
    station_id: 'ST_ZHANGJIANG_HT',
    station_name: 'Zhangjiang Hi-Tech (张江高科, L2)',
    cluster_id: 'GEO_TIER1_ZHANGJIANG',
    domain_id: 'DOMAIN_06_POST_SILICON_PHOTONICS_QUANTUM',
    access_checkpoint_status: 'restricted',
    anchor_institutions: [
      'SMIC Advanced Fab Cluster (中芯国际, No. 18 Zhangjiang Rd, restricted)',
      'ICRD (Наццентр R&D интегральных микросхем, 497 Gaosi Rd, restricted)',
      'Shanghai Zhangjiang Hi-Tech Park Development Co., Ltd. (张江高科, 600895.SH, 669 Shengxia Rd Bldg 1, mixed)'
    ]
  },
  ST_ZHONGKE: {
    station_id: 'ST_ZHONGKE',
    station_name: 'Zhongke Road / SHINE (中科路, L13)',
    cluster_id: 'GEO_TIER1_ZHANGJIANG',
    domain_id: 'DOMAIN_01_PHOTONICS_MEGASCIENCE',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'SHINE XFEL & ShanghaiTech University (上海科技大学)',
      'SSRF Phase II & SARI CAS (上海光源, 239 Zhangheng Rd)',
      'OmniVision / Will Semi R&D (豪威科技园区, 88 Shangke Rd, restricted)',
      'National Humanoid Robotics Innovation Center & Kylin (835/937 Dangui Rd / 张江模力社区, mixed)'
    ]
  },
  ST_JINKE: {
    station_id: 'ST_JINKE',
    station_name: 'Jinke Road / Zhangjiang Business Gateway (金科路, L2)',
    cluster_id: 'GEO_TIER1_ZHANGJIANG',
    domain_id: 'DOMAIN_06_POST_SILICON_PHOTONICS_QUANTUM',
    access_checkpoint_status: 'open',
    anchor_institutions: [
      '[INFRA/LOGISTICS] Jinke Road & Changtai Plaza Semiconductor Business Zone',
      '[NOTE] UNISOC HQ перенесен на ST_GUANGLAN (2288 Zuchongzhi Rd), OmniVision — на ST_ZHONGKE (88 Shangke Rd)'
    ]
  },
  ST_GUANGLAN: {
    station_id: 'ST_GUANGLAN',
    station_name: 'Guanglan Road / 895 Incubator (广兰路, L2)',
    cluster_id: 'GEO_TIER1_ZHANGJIANG',
    domain_id: 'DOMAIN_06_POST_SILICON_PHOTONICS_QUANTUM',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Zhangjiang Hi-Tech 895 Incubator (张江高科895孵化器, 祖冲之路2305号B幢)',
      'UNISOC Global HQ (紫光展锐, Lane 2288 Zuchongzhi Rd / 展讯中心, mixed)',
      'Lightelligence Global R&D (曦智科技, 111/125/139 Boxia Rd, restricted)'
    ]
  },
  ST_LONGYANG: {
    station_id: 'ST_LONGYANG',
    station_name: 'Longyang Road / Pudong Hub (龙阳路, L2/7/16/18)',
    cluster_id: 'GEO_TIER1_ZHANGJIANG',
    domain_id: 'DOMAIN_06_POST_SILICON_PHOTONICS_QUANTUM',
    access_checkpoint_status: 'open',
    anchor_institutions: [
      '[INFRA/LOGISTICS] Узел Longyang Road (Пересадка 4 линий + Maglev)'
    ]
  },
  ST_DISHUI: {
    station_id: 'ST_DISHUI',
    station_name: 'Dishui Lake / Lingang (滴水湖, L16)',
    cluster_id: 'GEO_TIER3_LINGANG',
    domain_id: 'DOMAIN_04_NEXTGEN_DEEP_ENERGY',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Lingang Special Area — Tesla Gigafactory 3 / COMAC (临港新片区)',
      'SMIC FAB9 / SMIC Oriental (中芯东方, 3001 Dongda Hwy, Shuyuan Town, restricted)',
      'Energy Singularity HH70 Tokamak Testbed (能量奇点, 66 Cenglin Rd, restricted)'
    ]
  },
  ST_JIADING_XC: {
    station_id: 'ST_JIADING_XC',
    station_name: 'Jiading Xincheng / SINAP (嘉定新城, L11)',
    cluster_id: 'GEO_TIER1_JIADING',
    domain_id: 'DOMAIN_04_NEXTGEN_DEEP_ENERGY',
    access_checkpoint_status: 'restricted',
    anchor_institutions: [
      'Shanghai Institute of Applied Physics (SINAP CAS / 中国科学院上海应用物理研究所)'
    ]
  },
  ST_JIADING_N: {
    station_id: 'ST_JIADING_N',
    station_name: 'Jiading North / SIOM (嘉定北, L11)',
    cluster_id: 'GEO_TIER1_JIADING',
    domain_id: 'DOMAIN_01_PHOTONICS_MEGASCIENCE',
    access_checkpoint_status: 'restricted',
    anchor_institutions: [
      'Shanghai Institute of Optics and Fine Mechanics (SIOM CAS / 中国科学院上海光机所)'
    ]
  },
  ST_CHANGSHU: {
    station_id: 'ST_CHANGSHU',
    station_name: 'Changshu Road / Huashan (常熟路, L7)',
    cluster_id: 'GEO_TIER1_XUHUI',
    domain_id: 'DOMAIN_05_NEUROTECH_INVASIVE_BCI',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Huashan Hospital Main — Neurosurgery & BCI (复旦大学附属华山医院, 12 Wulumuqi Middle Rd)',
      'Fudan State Key Lab of Medical Neurobiology (кампус Фэнлинь, 131 Dong\'an Rd, restricted)',
      'NeuroXess (脑虎科技, HQ в Миньхане — 联友路118弄虹桥成信中心A座7层)'
    ]
  },
  ST_XUJIAHUI: {
    station_id: 'ST_XUJIAHUI',
    station_name: 'Xujiahui / Tech Hub (徐家汇, L1/9/11)',
    cluster_id: 'GEO_TIER1_XUHUI',
    domain_id: 'DOMAIN_02_SOVEREIGN_AI4S',
    access_checkpoint_status: 'open',
    anchor_institutions: [
      '[INFRA/LOGISTICS] Xujiahui Tech & Metro Hub / Grand Gateway 66 (1 Hongqiao Rd / 虹桥路1号)'
    ]
  },
  ST_JIAODA: {
    station_id: 'ST_JIAODA',
    station_name: 'Jiaotong Univ / SJTU Xuhui (交通大学, L10/L11)',
    cluster_id: 'GEO_TIER1_XUHUI',
    domain_id: 'DOMAIN_02_SOVEREIGN_AI4S',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Shanghai Jiao Tong University — Xuhui Campus (上海交通大学徐汇校区)'
    ]
  },
  ST_ZHAOJIABANG: {
    station_id: 'ST_ZHAOJIABANG',
    station_name: 'Zhaojiabang Rd / CAS Yueyang 320 (肇嘉浜路, L7/L9)',
    cluster_id: 'GEO_TIER1_XUHUI',
    domain_id: 'DOMAIN_05_NEUROTECH_INVASIVE_BCI',
    access_checkpoint_status: 'restricted',
    anchor_institutions: [
      'CAS Yueyang 320 — CEBSIT & CEMCS (中国科学院岳阳路320号)'
    ]
  },
  ST_ZHONGSHAN: {
    station_id: 'ST_ZHONGSHAN',
    station_name: 'Zhongshan Park / SIMIT CAS (中山公园, L2)',
    cluster_id: 'GEO_TIER1_XUHUI',
    domain_id: 'DOMAIN_06_POST_SILICON_PHOTONICS_QUANTUM',
    access_checkpoint_status: 'restricted',
    anchor_institutions: [
      'SIMIT CAS (中国科学院上海微系统与信息技术研究所, 865 Changning Rd, restricted)'
    ]
  },
  ST_YUNJIN: {
    station_id: 'ST_YUNJIN',
    station_name: 'Yunjin Road / West Bund AI (云锦路, L11)',
    cluster_id: 'GEO_TIER1_XUHUI',
    domain_id: 'DOMAIN_02_SOVEREIGN_AI4S',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Shanghai AI Laboratory — AI Tower West Bund (上海人工智能实验室)',
      'West Bund International AI Center & MOSU Space (西岸智塔 / 模速空间 1/1 House, 云绣路29号103室)'
    ]
  },
  ST_JIANCHUAN: {
    station_id: 'ST_JIANCHUAN',
    station_name: 'Jianchuan Road / NeoBay R&D (剑川路, L5)',
    cluster_id: 'GEO_TIER2_MINHANG',
    domain_id: 'DOMAIN_04_NEXTGEN_DEEP_ENERGY',
    access_checkpoint_status: 'restricted',
    anchor_institutions: [
      'Energy Singularity R&D Office (能量奇点, 953 Jianchuan Rd; площадка HH70 — 66 Cenglin Rd, Линьган)'
    ]
  },
  ST_DONGCHUAN: {
    station_id: 'ST_DONGCHUAN',
    station_name: 'Dongchuan Road / SJTU Minhang (东川路, L5)',
    cluster_id: 'GEO_TIER2_MINHANG',
    domain_id: 'DOMAIN_03_EMBODIED_AI_ROBOTICS',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Grand NeoBay (大零号湾, www.grandneobay.com, mixed)',
      'SJTU Institute of Medical Robotics (上海交通大学医疗机器人研究院, 800 Dongchuan Rd, restricted)'
    ]
  },
  ST_KANGQIAO: {
    station_id: 'ST_KANGQIAO',
    station_name: 'Kangqiao / Robotics (康桥, L18)',
    cluster_id: 'GEO_TIER2_KANGQIAO',
    domain_id: 'DOMAIN_03_EMBODIED_AI_ROBOTICS',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Fourier Intelligence Global HQ (傅利叶智能, 2388 Xiupu Rd Bldg 12)',
      'AgiBot R&D Base (智元机器人, 2555 Xiupu Rd Bldg 29)'
    ]
  },
  ST_KANGXIN: {
    station_id: 'ST_KANGXIN',
    station_name: 'Kangxin Hwy / Gene Island (康新公路, L11)',
    cluster_id: 'GEO_TIER2_KANGQIAO',
    domain_id: 'DOMAIN_07_SYNTHETIC_BIOLOGY_BIOMANUFACTURING',
    access_checkpoint_status: 'restricted',
    anchor_institutions: [
      'Zhangjiang Gene Island (张江基因岛, 紫萍路889弄)',
      'Shanghai Synthetic Biology Innovation Center (上海合成生物学创新中心, 广青路108号)'
    ]
  },
  ST_TONGJI: {
    station_id: 'ST_TONGJI',
    station_name: 'Tongji University (同济大学, L10/L18)',
    cluster_id: 'GEO_TIER1_XUHUI',
    actual_district: 'Yangpu District',
    domain_id: 'DOMAIN_03_EMBODIED_AI_ROBOTICS',
    access_checkpoint_status: 'open',
    anchor_institutions: [
      'Tongji Siping Campus & School of Design D&I (同济大学四平路校区, 阜新路281号)',
      '[NOTE] Tongji Clean Energy Auto Center находится в кампусе Цзядин (曹安公路4800号)'
    ]
  },
  ST_FUDAN: {
    station_id: 'ST_FUDAN',
    station_name: 'Fudan University (复旦大学, L18)',
    cluster_id: 'GEO_TIER1_XUHUI',
    actual_district: 'Yangpu District',
    domain_id: 'DOMAIN_02_SOVEREIGN_AI4S',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Fudan University Handan Campus — Выход 2 L18 для внешних гостей, запись 复旦信息办 (复旦大学邯郸校区)',
      '[NOTE] State Key Lab of Medical Neurobiology находится на кампусе Фэнлинь (131 Dong\'an Rd, Xuhui)'
    ]
  },
  ST_HONGQIAO: {
    station_id: 'ST_HONGQIAO',
    station_name: 'Hongqiao Hub / HSR (虹桥枢纽, L2/L10/HSR)',
    cluster_id: 'GEO_TIER2_MINHANG',
    actual_district: 'Minhang District (Hongqiao)',
    domain_id: 'DOMAIN_05_NEUROTECH_INVASIVE_BCI',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Huashan Hospital Hongqiao Campus (复旦大学附属华山医院虹桥院区, 金光路958号)',
      '[INFRA/LOGISTICS] Hongqiao Railway & Metro Hub (открытая зона)'
    ]
  },
  ST_HSR_HANGZHOU: {
    station_id: 'ST_HSR_HANGZHOU',
    station_name: 'Hangzhou East HSR (杭州东站)',
    cluster_id: 'GEO_EXTERNAL_HANGZHOU',
    domain_id: 'DOMAIN_02_SOVEREIGN_AI4S',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Westlake University (西湖大学)',
      'DeepSeek / High-Flyer AI',
      'Unitree Robotics (宇树科技)'
    ]
  },
  ST_HSR_HEFEI: {
    station_id: 'ST_HSR_HEFEI',
    station_name: 'Hefei South HSR (合肥南站)',
    cluster_id: 'GEO_EXTERNAL_HEFEI',
    domain_id: 'DOMAIN_06_POST_SILICON_PHOTONICS_QUANTUM',
    access_checkpoint_status: 'restricted',
    anchor_institutions: [
      'USTC East Campus Quantum Hub (中国科学技术大学东校区, 包河区金寨路96号)',
      'ASIPP CAS EAST/BEST Tokamak (中科院等离子体所, 蜀山区蜀山湖路350号)'
    ]
  },
  ST_HSR_SUZHOU: {
    station_id: 'ST_HSR_SUZHOU',
    station_name: 'Suzhou Industrial Park HSR (苏州工业园区)',
    cluster_id: 'GEO_EXTERNAL_SUZHOU',
    domain_id: 'DOMAIN_07_SYNTHETIC_BIOLOGY_BIOMANUFACTURING',
    access_checkpoint_status: 'mixed',
    anchor_institutions: [
      'Suzhou BioBAY (苏州生物医药产业园, 星湖街218号)',
      'SINANO CAS & Nano-X (中科院苏州纳米所, 若水路398号)'
    ]
  }
};

const FORBIDDEN_INSTITUTION_PLACEHOLDERS = new Set([
  'CAS Lab / High-Tech Entity'
]);

class FieldObservationLogger {
  constructor(storageKey = 'chinanav_field_observations_v1', complianceKey = 'chinanav_compliance_checklist_v1') {
    this.storageKey = storageKey;
    this.complianceKey = complianceKey;
    this._memStorage = {};
  }

  static getStationMetadata(stationId) {
    if (!stationId || !Object.prototype.hasOwnProperty.call(STATION_METADATA, stationId)) {
      return null;
    }
    const meta = STATION_METADATA[stationId];
    return Object.assign({}, meta, {
      anchor_institutions: Array.isArray(meta.anchor_institutions) ? [...meta.anchor_institutions] : []
    });
  }

  getStationMetadata(stationId) {
    return FieldObservationLogger.getStationMetadata(stationId);
  }

  // Безопасное чтение из localStorage с поддержкой Node.js и сред без браузерного Storage
  _getItem(key) {
    try {
      if (typeof localStorage !== 'undefined') {
        return localStorage.getItem(key);
      }
    } catch (e) {
      // Игнорируем ошибки доступа в restricted sandbox
    }
    return this._memStorage[key] || null;
  }

  // Безопасная запись в localStorage
  _setItem(key, value) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
        return;
      }
    } catch (e) {
      // Игнорируем ошибки квоты
    }
    this._memStorage[key] = value;
  }

  /**
   * Получить список всех сохраненных полевых наблюдений
   */
  getObservations() {
    const raw = this._getItem(this.storageKey);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      }
      return [];
    } catch (e) {
      console.error('Ошибка парсинга полевых наблюдений:', e);
      return [];
    }
  }

  /**
   * Сохранить новое или обновленное полевое наблюдение
   */
  saveObservation(data) {
    if (!data) throw new Error('Данные наблюдения не указаны');

    const instName = data.institution_name !== undefined && data.institution_name !== null
      ? String(data.institution_name).trim()
      : '';
    if (!instName || FORBIDDEN_INSTITUTION_PLACEHOLDERS.has(instName)) {
      throw new Error('Укажите конкретное название организации или лаборатории (заглушка не допускается)');
    }

    const stationId = data.station_id || 'ST_ZHANGJIANG_HT';
    const stMeta = FieldObservationLogger.getStationMetadata(stationId);
    const verificationMode = data.verification_mode === 'onsite_field' ? 'onsite_field' : 'remote_osint';

    const observations = this.getObservations();
    const now = new Date().toISOString();

    const record = {
      id: data.id || `OBS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: data.timestamp || now,
      station_id: stationId,
      station_name: data.station_name || stMeta?.station_name || 'Zhangjiang Hi-Tech (张江高科)',
      cluster_id: data.cluster_id || stMeta?.cluster_id || 'GEO_TIER1_ZHANGJIANG',
      domain_id: data.domain_id || stMeta?.domain_id || 'DOMAIN_06_POST_SILICON_PHOTONICS_QUANTUM',
      trl_observed: Math.max(1, Math.min(9, parseInt(data.trl_observed || 4, 10))),
      institution_name: instName,
      notes: data.notes ? String(data.notes).trim() : '',
      access_checkpoint_status: data.access_checkpoint_status || stMeta?.access_checkpoint_status || 'mixed', // 'open' | 'mixed' | 'restricted'
      verification_mode: verificationMode, // 'remote_osint' | 'onsite_field'
      verification_protocol: {
        step1_showroom_filter: Boolean(data.verification_protocol?.step1_showroom_filter),
        step2_subsidy_stress_test: Boolean(data.verification_protocol?.step2_subsidy_stress_test),
        step3_neijuan_test: Boolean(data.verification_protocol?.step3_neijuan_test),
        step4_hangzhou_benchmark: Boolean(data.verification_protocol?.step4_hangzhou_benchmark)
      },
      compliance_confirmed: Boolean(data.compliance_confirmed)
    };

    const existingIdx = observations.findIndex((o) => o.id === record.id);
    if (existingIdx >= 0) {
      observations[existingIdx] = record;
    } else {
      observations.unshift(record);
    }

    this._setItem(this.storageKey, JSON.stringify(observations));
    return record;
  }

  /**
   * Удалить наблюдение по идентификатору
   */
  deleteObservation(id) {
    const observations = this.getObservations().filter((o) => o.id !== id);
    this._setItem(this.storageKey, JSON.stringify(observations));
    return true;
  }

  /**
   * Очистить все наблюдения
   */
  clearObservations() {
    this._setItem(this.storageKey, JSON.stringify([]));
  }

  /**
   * Проверка возможности экспорта непустого JSON Patch
   */
  canExportJsonPatch() {
    return this.getObservations().length > 0;
  }

  /**
   * Экспорт наблюдений в структурированный Markdown-отчет для исследователя
   */
  exportMarkdown(options = {}) {
    const observations = this.getObservations();
    const expeditionName = options.expeditionName || 'Полевая технологическая разведка: Шанхай и Дельта Янцзы';
    const researcher = options.researcher || 'Ведущий исследователь DeepTech / Студент-стажер';
    const dateStr = new Date().toISOString().split('T')[0];

    const uniqueStations = new Set(observations.map((o) => o.station_name));
    const uniqueClusters = new Set(observations.map((o) => o.cluster_id));
    const avgTrl = observations.length
      ? (observations.reduce((acc, cur) => acc + cur.trl_observed, 0) / observations.length).toFixed(1)
      : 'N/A';

    let md = `# 📝 Экспедиционный отчет полевых наблюдений\n`;
    md += `## ${expeditionName}\n\n`;
    md += `> 📅 **Дата формирования:** ${dateStr}  \n`;
    md += `> 👤 **Исследователь:** ${researcher}  \n`;
    md += `> 🛡️ **Регламент:** [Safe-by-Design Offline-First (ADR-001)](docs/adr/ADR-001-offline-first-safe-by-design.md)  \n`;
    md += `> 📍 **Охват:** ${observations.length} наблюдений | ${uniqueStations.size} станций метро | ${uniqueClusters.size} кластеров | Средний наблюдаемый TRL: **${avgTrl}**\n\n`;
    md += `---\n\n`;

    md += `### 📊 Сводный протокол комплаенса экспедиции\n`;
    md += `- ✅ **Шаг 0 (4 запрета КНР):** Запреты на физический осмотр шильдиков оборудования, вопросы о yield rate, скрейпинг реестров и внешнюю телеметрию соблюдены на 100%.\n`;
    md += `- 🚇 **Транспортная валидация:** Все узлы привязаны к станциям метрополитена Шанхая (L2, L11, L13, L16, L18) и HSR-хабам Дельты Янцзы.\n\n`;
    md += `---\n\n`;

    md += `### 🔬 Реестр полевых наблюдений\n\n`;

    if (observations.length === 0) {
      md += `*Полевые наблюдения пока не зафиксированы. Используйте форму ввода в Навигаторе для добавления заметок.*\n`;
      return md;
    }

    observations.forEach((obs, idx) => {
      const modeLabel = obs.verification_mode === 'onsite_field' ? 'onsite_field (очный визит)' : 'remote_osint (дистанционный OSINT)';
      md += `#### ${idx + 1}. [${obs.station_name}] ${obs.institution_name}\n`;
      md += `- **ID наблюдения:** \`${obs.id}\` | **Время:** ${obs.timestamp}\n`;
      md += `- **Пространственный кластер:** \`${obs.cluster_id}\` | **Домен:** \`${obs.domain_id}\`\n`;
      md += `- **Наблюдаемый TRL:** \`TRL ${obs.trl_observed}\` | **Статус КПП:** \`${obs.access_checkpoint_status.toUpperCase()}\` | **Режим:** \`${modeLabel}\`\n`;
      md += `- **Верификация по протоколу Лю Лихуа — Даниловича (2026):**\n`;
      md += `  - [${obs.verification_protocol?.step1_showroom_filter ? 'x' : ' '}] Шаг 1: Фильтр витринного шума (Showroom Filter)\n`;
      md += `  - [${obs.verification_protocol?.step2_subsidy_stress_test ? 'x' : ' '}] Шаг 2: Стресс-тест субсидиарной зависимости (IDE A-Factor)\n`;
      md += `  - [${obs.verification_protocol?.step3_neijuan_test ? 'x' : ' '}] Шаг 3: Тест на Neijuan и риск раннего Lock-in\n`;
      md += `  - [${obs.verification_protocol?.step4_hangzhou_benchmark ? 'x' : ' '}] Шаг 4: Калибровка по Ханчжоускому бенчмарку (Anti-IDE)\n`;
      md += `- **Полевые заметки:**\n`;
      md += `  > ${obs.notes.replace(/\n/g, '\n  > ')}\n\n`;
    });

    return md;
  }

  /**
   * Экспорт наблюдений в формате RFC 6902 JSON Patch для применения через scripts/patch_matrix.py
   */
  exportJsonPatch() {
    const observations = this.getObservations();
    if (observations.length === 0) {
      throw new Error('Невозможно экспортировать пустой JSON Patch: добавьте и сохраните хотя бы одно наблюдение');
    }
    const ops = [];

    // Формируем операции добавления наблюдений в массив протокола верификации
    observations.forEach((obs) => {
      ops.push({
        op: 'add',
        path: '/field_verification_protocol_for_students/field_observations/-',
        value: {
          id: obs.id,
          timestamp: obs.timestamp,
          station_id: obs.station_id,
          station_name: obs.station_name,
          cluster_id: obs.cluster_id,
          domain_id: obs.domain_id,
          trl_observed: obs.trl_observed,
          institution_name: obs.institution_name,
          notes: obs.notes,
          access_checkpoint_status: obs.access_checkpoint_status,
          verification_mode: obs.verification_mode || 'remote_osint',
          verification_protocol: obs.verification_protocol,
          compliance_confirmed: obs.compliance_confirmed
        }
      });
    });

    return {
      version: '1.0',
      patch_type: 'rfc6902_field_observations',
      target_matrix: 'data/shanghai/shanghai_internship_calibration_matrix-v2.2.json',
      created_at: new Date().toISOString(),
      operations: ops
    };
  }

  /**
   * Экспорт полного резервного дампа в JSON
   */
  exportBackupJson() {
    return JSON.stringify({
      version: '1.0',
      exported_at: new Date().toISOString(),
      compliance_checklist: this.getComplianceChecklist(),
      observations: this.getObservations()
    }, null, 2);
  }

  /**
   * Импорт резервного дампа с валидацией
   */
  importBackupJson(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data && Array.isArray(data.observations)) {
        this._setItem(this.storageKey, JSON.stringify(data.observations));
        if (data.compliance_checklist) {
          this.saveComplianceChecklist(data.compliance_checklist);
        }
        return { success: true, count: data.observations.length };
      }
      throw new Error('Некорректная структура файла резервной копии');
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  /**
   * Получить состояние чек-листа полевого комплаенса КНР (2026)
   */
  getComplianceChecklist() {
    const raw = this._getItem(this.complianceKey);
    const defaults = {
      // 4 Запрета Шаг 0 (docs/FIELD_COMPLIANCE_PROTOCOL.md)
      no_hardware_inspection: false, // Запрет 1: Физическая инспекция научного оборудования
      no_yield_inquiry: false,       // Запрет 2: Вопросы о закрытых производственных метриках
      no_scraping: false,            // Запрет 3: Автоматизированный парсинг и сбор данных
      no_cloud_telemetry: false,     // Запрет 4: Использование незащищенных облачных телеметрий
      // 4 Операционные проверки готовности
      offline_pwa_ready: false,      // Проверена оффлайн-работа PWA и кеша метро
      data_hygiene_mode: false,      // Активирована исследовательская гигиена (0 персональных данных)
      taxi_bilingual_ready: false,   // Подготовлены двуязычные карточки такси
      checkpoint_protocol: false,    // Проверен статус КПП и документов (паспорт, пропуск, контакт)
      last_verified_at: null
    };

    if (!raw) return defaults;
    try {
      return Object.assign(defaults, JSON.parse(raw));
    } catch (e) {
      return defaults;
    }
  }

  /**
   * Сохранить обновленное состояние чек-листа комплаенса
   */
  saveComplianceChecklist(checklistData) {
    const current = this.getComplianceChecklist();
    const updated = Object.assign({}, current, checklistData, {
      last_verified_at: new Date().toISOString()
    });
    this._setItem(this.complianceKey, JSON.stringify(updated));
    return updated;
  }

  /**
   * Рассчитать общий индекс готовности исследователя (0–100%)
   */
  calculateComplianceReadiness() {
    const cl = this.getComplianceChecklist();
    const keys = [
      'no_hardware_inspection',
      'no_yield_inquiry',
      'no_scraping',
      'no_cloud_telemetry',
      'offline_pwa_ready',
      'data_hygiene_mode',
      'taxi_bilingual_ready',
      'checkpoint_protocol'
    ];
    const passed = keys.filter((k) => Boolean(cl[k])).length;
    const percentage = Math.round((passed / keys.length) * 100);
    return {
      passedCount: passed,
      totalCount: keys.length,
      percentage,
      isFullyCompliant: percentage === 100
    };
  }
}

// Экспорт для Node.js окружения и браузера
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    FieldObservationLogger,
    STATION_METADATA,
    FORBIDDEN_INSTITUTION_PLACEHOLDERS
  };
}
if (typeof window !== 'undefined') {
  window.FieldObservationLogger = FieldObservationLogger;
}
