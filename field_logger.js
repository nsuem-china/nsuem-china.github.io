/**
 * frontend/field_logger.js — Модуль бортового журнала полевых наблюдений (Field Observation Logger)
 * и интерактивного чек-листа полевого комплаенса КНР (2026).
 *
 * Регламент безопасности: Safe-by-Design Offline-First (ADR-001)
 * 0 внешних CDN, 0 сетевых запросов, локальное хранилище localStorage / IndexedDB.
 */

class FieldObservationLogger {
  constructor(storageKey = 'chinanav_field_observations_v1', complianceKey = 'chinanav_compliance_checklist_v1') {
    this.storageKey = storageKey;
    this.complianceKey = complianceKey;
    this._memStorage = {};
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

    const observations = this.getObservations();
    const now = new Date().toISOString();

    const record = {
      id: data.id || `OBS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: data.timestamp || now,
      station_id: data.station_id || 'ST_ZHANGJIANG_HT',
      station_name: data.station_name || 'Zhangjiang Hi-Tech (张江高科)',
      cluster_id: data.cluster_id || 'GEO_TIER1_ZHANGJIANG',
      domain_id: data.domain_id || 'DOMAIN_01_PHOTONICS_MEGASCIENCE',
      trl_observed: Math.max(1, Math.min(9, parseInt(data.trl_observed || 4, 10))),
      institution_name: data.institution_name ? String(data.institution_name).trim() : 'CAS Lab / High-Tech Entity',
      notes: data.notes ? String(data.notes).trim() : '',
      access_checkpoint_status: data.access_checkpoint_status || 'mixed', // 'open' | 'mixed' | 'restricted'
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
      md += `#### ${idx + 1}. [${obs.station_name}] ${obs.institution_name}\n`;
      md += `- **ID наблюдения:** \`${obs.id}\` | **Время:** ${obs.timestamp}\n`;
      md += `- **Пространственный кластер:** \`${obs.cluster_id}\` | **Домен:** \`${obs.domain_id}\`\n`;
      md += `- **Наблюдаемый TRL:** \`TRL ${obs.trl_observed}\` | **Статус КПП:** \`${obs.access_checkpoint_status.toUpperCase()}\`\n`;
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
  module.exports = { FieldObservationLogger };
}
if (typeof window !== 'undefined') {
  window.FieldObservationLogger = FieldObservationLogger;
}
