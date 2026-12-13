/**
 * frontend/app_shell.js — Единая адаптивная оболочка (Spatial Bento v6.0 App Shell)
 * Safe-by-Design Offline-First (ADR-001) | 0 CDN | 0 телеметрии | 0 UI-эмодзи
 *
 * Отвечает исключительно за презентационную оболочку:
 *  - Desktop Frosted Glass шапка (#app-header-slot)
 *  - 5-вкладочный Mobile Bottom Tab Bar (#app-tabbar-slot)
 *  - Синхронизация темы Daylight / Metro Dark (ключ shanghai_metro_theme)
 *  - Общее модальное окно «О проекте» (<dialog id="about-project-dialog">)
 */
(function (global) {
  'use strict';

  var THEME_KEY = 'shanghai_metro_theme';
  var SSOT_META = (global && global.__CHINANAV_DATA__) || {};
  var BUILD_VERSION = SSOT_META.buildVersion || 'v6.1';
  var BUILD_DATE_ISO = SSOT_META.buildDate || '2026-12-13';
  var BUILD_DATE_RU = (function (iso) {
    var parts = String(iso || '').split('-');
    return parts.length === 3 ? (parts[2] + '.' + parts[1] + '.' + parts[0]) : '13.12.2026';
  })(BUILD_DATE_ISO);

  var NAV_ITEMS = [
    {
      id: 'hub',
      label: 'Хаб',
      shortLabel: 'Хаб',
      href: 'index.html',
      icon: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>'
    },
    {
      id: 'metro',
      label: 'Метро',
      shortLabel: 'Метро',
      href: 'shanghai_metro.html',
      icon: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="15" rx="3"></rect><path d="M4 11h16M12 3v8M8 18l-2 3M16 18l2 3"></path></svg>'
    },
    {
      id: 'analytics',
      label: 'Аналитика',
      shortLabel: 'Аналит',
      href: 'shanghai_navigator.html',
      icon: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>'
    },
    {
      id: 'journal',
      label: 'Журнал',
      shortLabel: 'Журнал',
      href: 'field_journal.html',
      icon: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line></svg>'
    },
    {
      id: 'guide',
      label: 'Справка',
      shortLabel: 'Справка',
      href: 'user_guide.html',
      icon: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>'
    }
  ];

  var ICONS = {
    brand: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>',
    info: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
    qr: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3h-3zM20 14v3h-3M14 20h7"></path></svg>',
    sun: '<svg class="ico ico-sm" id="theme-ico-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>',
    moon: '<svg class="ico ico-sm" id="theme-ico-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
    close: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    user: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>',
    check: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>'
  };

  function getActiveTheme() {
    var attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {}
    if (global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function syncThemeUI() {
    var isDark = getActiveTheme() === 'dark';
    var lbl = document.getElementById('theme-toggle-label');
    var sun = document.getElementById('theme-ico-sun');
    var moon = document.getElementById('theme-ico-moon');
    var btn = document.getElementById('theme-toggle-btn');
    var meta = document.getElementById('meta-theme-color');
    if (lbl) lbl.textContent = isDark ? 'Светлая' : 'Тёмная';
    if (sun) sun.style.display = isDark ? 'inline-block' : 'none';
    if (moon) moon.style.display = isDark ? 'none' : 'inline-block';
    if (btn) btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    if (meta) meta.setAttribute('content', isDark ? '#0f1115' : '#f4f6f8');
  }

  function applyTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {}
    syncThemeUI();
    try {
      global.dispatchEvent(new CustomEvent('chinanav:theme-changed', { detail: { theme: next } }));
    } catch (e) {}
    return next;
  }

  function toggleTheme() {
    var next = getActiveTheme() === 'dark' ? 'light' : 'dark';
    return applyTheme(next);
  }

  function buildHeaderHTML(activePage, title, subline) {
    var navLinks = NAV_ITEMS.map(function (item) {
      var isActive = item.id === activePage;
      return (
        '<a href="' + item.href + '" class="app-shell-nav-link' + (isActive ? ' active' : '') + '"' +
        (isActive ? ' aria-current="page"' : '') + '>' +
        item.label +
        '</a>'
      );
    }).join('');

    var brandTitle = title || 'Навигатор по инновационному Китаю';
    var brandSub = subline || ('PRJ-CHINANAV • SHANGHAI CORE • ' + BUILD_VERSION + ' PWA');

    return (
      '<header class="app-shell-header" role="banner">' +
        '<div class="app-shell-header-inner">' +
          '<a href="index.html" class="app-shell-brand">' +
            '<span class="app-shell-brand-mark" aria-hidden="true">' + ICONS.brand + '</span>' +
            '<span class="app-shell-brand-copy">' +
              '<span class="app-shell-brand-title">' + brandTitle + '</span>' +
              '<span class="app-shell-brand-sub">' + brandSub + '</span>' +
            '</span>' +
          '</a>' +
          '<nav class="app-shell-nav" aria-label="Основная навигация">' + navLinks + '</nav>' +
          '<div class="app-shell-actions">' +
            '<span class="app-shell-badge" id="pwa-live-pill" title="Режим работы Safe-by-Design Offline-First">' +
              '<span class="status-dot" aria-hidden="true"></span>' +
              '<span id="pwa-live-text">Offline Ready</span>' +
            '</span>' +
            '<button type="button" id="shell-qr-btn" class="app-shell-btn" data-lan-only="true" data-open-qr="true" aria-label="Показать QR-код группы">' +
              ICONS.qr +
              '<span class="app-shell-btn-label">QR</span>' +
            '</button>' +
            '<button type="button" id="about-project-btn" class="app-shell-btn" command="show-modal" commandfor="about-project-dialog" aria-label="О проекте">' +
              ICONS.info +
              '<span class="app-shell-btn-label">О проекте</span>' +
            '</button>' +
            '<button type="button" id="theme-toggle-btn" class="app-shell-btn" aria-label="Переключить тему">' +
              ICONS.sun +
              ICONS.moon +
              '<span class="app-shell-btn-label" id="theme-toggle-label">Тёмная</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }

  function buildTabbarHTML(activePage) {
    var tabs = NAV_ITEMS.map(function (item) {
      var isActive = item.id === activePage;
      return (
        '<a href="' + item.href + '" class="app-shell-tab' + (isActive ? ' active' : '') + '"' +
        (isActive ? ' aria-current="page"' : '') + '>' +
          item.icon +
          '<span>' + item.shortLabel + '</span>' +
        '</a>'
      );
    }).join('');

    return '<nav class="app-shell-tabbar" aria-label="Мобильная навигация">' + tabs + '</nav>';
  }

  function buildAboutDialogHTML() {
    return (
      '<dialog id="about-project-dialog" class="about-dialog" closedby="any" aria-labelledby="about-project-title">' +
        '<div class="about-dialog-header">' +
          '<div>' +
            '<h1 id="about-project-title" class="about-dialog-title">Навигатор по инновационному Китаю (Шанхай)</h1>' +
            '<div class="about-dialog-meta">' +
              '<span>Версия ' + BUILD_VERSION + '</span>' +
              '<span>•</span>' +
              '<span>' + BUILD_DATE_RU + ' (' + BUILD_DATE_ISO + ')</span>' +
              '<span>•</span>' +
              '<span>Safe-by-Design Offline-First</span>' +
            '</div>' +
          '</div>' +
          '<form method="dialog">' +
            '<button type="submit" class="about-close-icon" aria-label="Закрыть окно «О проекте»" autofocus>' + ICONS.close + '</button>' +
          '</form>' +
        '</div>' +
        '<div class="about-dialog-body">' +
          '<section class="about-section">' +
            '<h2>' + ICONS.user + '<span>А.Л. Ивлев — архитектура, разработка и верификация проекта</span></h2>' +
            '<ul class="about-contributions">' +
              '<li><strong>Архитектура, онтология и комплаенс:</strong> проектирование архитектуры комплекса и регламента <em>Safe-by-Design Offline-First</em> (<code>ADR-001</code>, 0 внешних CDN и телеметрии), протокол полевого комплаенса КНР 2026, нормализация калибровочной матрицы Шанхая и Дельты Янцзы (<code>v2.2</code>), JSON-схема Draft-07 и консольный валидатор онтологии (<code>validate_matrix.py</code>).</li>' +
              '<li><strong>Портал и векторная картография метро:</strong> единый веб-хаб (<code>index.html</code>) и интерактивная SVG-карта инновационного метро Шанхая <code>v3.0</code> (10 линий L2–L18 и HSR, 28 станций, 21 объект, маршруты R1–R5, тепловые слои TRL / <em>Neijuan</em> / потоков конверсии, двуязычные такси-карточки, карточки доступа КПП, светлая и тёмная темы, безопасные вопросы <code>v3.0</code> на RU/EN/ZH).</li>' +
              '<li><strong>Аналитический движок IDE и дихотомия:</strong> математическая модель институциональной скорости <i>v</i><sub>eff</sub> = (<i>C</i> × <i>I</i> × <i>A</i>) / (100 × <i>D</i><sub>counter</sub>) (<code>ide_engine.js</code>), двухполусферный радар-паук 2.0, 5 сценарных стресс-тестов, Студия дихотомии «Шанхай (IDE) vs Ханчжоу (Anti-IDE)» (4 дуэли, 3 стресс-шока) и мобильный генератор отчётов для iOS (Brief, Markdown KaTeX, JSON Patch, AirDrop/Share/PDF).</li>' +
              '<li><strong>Кросс-региональное масштабирование и документация:</strong> онтология и компаратор 3 макрорегионов КНР — Дельта Янцзы, Большой Залив (GBA) и Пекин (<code>cross_region_engine.js</code>, 6-осевой триполярный радар, советник <em>DeepTech Matcher</em>, модель «Золотого треугольника» и регуляторных песочниц Хэтао, Линьган, Чжунгуаньцунь), монография сравнения макрорегионов и руководство пользователя (<code>USER_GUIDE.md</code>, <code>user_guide.html</code>).</li>' +
              '<li><strong>Экспедиционный офлайн-комплекс, LAN-сервер и дистрибуция:</strong> PWA Service Worker (<code>sw.js</code>, <code>manifest.json</code>), бортовой журнал полевых наблюдений (<code>field_logger.js</code>) с автоподстановкой метаданных и экспортом RFC 6902 JSON Patch, предрейсовый чеклист комплаенса КНР 2026, утилита патчинга матрицы (<code>patch_matrix.py</code>), автономный Python LAN-сервер с генератором QR-кодов ISO/IEC 18004 (<code>serve_teamlead.py</code>), сборка и санитарный аудит 3 дистрибутивов (<code>build_distribution.py</code>), деплой GitHub Pages (<code>deploy_pages.py</code>) и комплект автотестов.</li>' +
              '<li><strong>Аудит и калибровка полевых данных:</strong> методическое руководство по созданию патчей (<code>PATCH_CREATION_GUIDE.md</code>), разбор трёх волн студенческих выгрузок (включая независимую экспертизу и QA-аудит Волны 3 группы ВБК501), перекрёстная фактологическая калибровка карточек объектов и интеграция 221 верифицированного наблюдения в матрицу <code>v2.2</code>.</li>' +
            '</ul>' +
          '</section>' +
          '<section class="about-section">' +
            '<h2>' + ICONS.check + '<span>Проверка фактов</span></h2>' +
            '<p class="about-facts-list">' +
              'Ананьев, Бакулина, Борисова, Бутырин, Вохидова, Голикова, Громыкин, Гусев, Дудин, Жданова, Захаров, Иванова, Кашко, Кириченова, Коляда, Кондратенко, Королятин, Лих, Лушова, Любивая, Макарьев, Мельничук, Мешкова, Михайленко, Монина, Пиксаев, Плоцкая, Подгорная, Подольская, Сильченко, Смыслова, Сорока Ирина, Суслова, Терпугова, Фетисова, Чернышов.' +
            '</p>' +
          '</section>' +
          '<div class="about-dates-row">' +
            '<span><strong>Дата начала проекта:</strong> 27.11.2026</span>' +
            '<span><strong>Дата версии ' + BUILD_VERSION + ':</strong> ' + BUILD_DATE_RU + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="about-dialog-footer">' +
          '<span class="about-footer-meta">Навигатор по инновационному Китаю (Шанхай), ' + BUILD_VERSION + ' • ' + BUILD_DATE_ISO + '</span>' +
          '<form method="dialog">' +
            '<button type="submit" class="about-primary-btn">Закрыть</button>' +
          '</form>' +
        '</div>' +
      '</dialog>'
    );
  }

  function buildQrDialogHTML() {
    return (
      '<dialog id="qr-project-dialog" class="about-dialog qr-dialog" closedby="any" aria-labelledby="qr-dialog-title">' +
        '<div class="about-dialog-header">' +
          '<div>' +
            '<h2 id="qr-dialog-title" class="about-dialog-title">Подключение группы (Wi-Fi / LAN)</h2>' +
            '<div class="about-dialog-meta">' +
              '<span>Полевой сервер руководителя</span>' +
              '<span>•</span>' +
              '<span>ISO/IEC 18004 SVG</span>' +
            '</div>' +
          '</div>' +
          '<form method="dialog">' +
            '<button type="submit" class="about-close-icon" aria-label="Закрыть окно QR-кода" autofocus>' + ICONS.close + '</button>' +
          '</form>' +
        '</div>' +
        '<div class="about-dialog-body qr-dialog-body">' +
          '<p class="qr-dialog-lead">Наведите камеру смартфона (iOS / Android), чтобы открыть портал без интернета по локальному Wi-Fi.</p>' +
          '<div class="qr-safe-frame">' +
            '<img id="qr-dialog-img" class="qr-dialog-img" alt="QR-код подключения к локальному серверу экспедиции" width="260" height="260" />' +
          '</div>' +
          '<div class="qr-url-box tabular" id="qr-dialog-url">/index.html</div>' +
          '<div class="qr-meta-line tabular" id="qr-dialog-meta">Режим LAN • Белая охранная рамка 16px для сканирования в темноте</div>' +
        '</div>' +
        '<div class="about-dialog-footer">' +
          '<a id="qr-projector-link" href="#" class="qr-projector-link" target="_blank" rel="noopener">Режим проектора (/qr.html)</a>' +
          '<form method="dialog">' +
            '<button type="submit" class="about-primary-btn">Закрыть</button>' +
          '</form>' +
        '</div>' +
      '</dialog>'
    );
  }

  function openAboutModal() {
    var dialog = document.getElementById('about-project-dialog');
    if (!dialog) return;
    if (!dialog.open && typeof dialog.showModal === 'function') {
      dialog.showModal();
    }
  }

  function openQrModal() {
    var dialog = document.getElementById('qr-project-dialog');
    if (!dialog) return;

    var img = document.getElementById('qr-dialog-img');
    if (img) {
      img.setAttribute('src', '/qr.svg');
    }

    var projectorLink = document.getElementById('qr-projector-link');
    if (projectorLink) {
      var qrHref = (typeof location !== 'undefined' && (location.protocol === 'http:' || location.protocol === 'https:'))
        ? (location.origin + '/qr.html')
        : '/qr.html';
      projectorLink.setAttribute('href', qrHref);
    }

    var urlBox = document.getElementById('qr-dialog-url');
    if (urlBox && typeof location !== 'undefined' && (location.protocol === 'http:' || location.protocol === 'https:')) {
      urlBox.textContent = location.origin + '/index.html';
    }

    var metaBox = document.getElementById('qr-dialog-meta');
    if (metaBox && global.__CHINANAV_RUNTIME__ && global.__CHINANAV_RUNTIME__.versionInfo) {
      var info = global.__CHINANAV_RUNTIME__.versionInfo;
      var parts = [];
      if (info.version) parts.push(info.version);
      if (info.build_date) parts.push(info.build_date);
      if (info.sw_cache) parts.push('PWA: ' + info.sw_cache);
      if (typeof info.matrix_observations === 'number') parts.push('Матрица: ' + info.matrix_observations + ' записей');
      if (parts.length > 0) metaBox.textContent = parts.join(' • ');
    }

    if (!dialog.open && typeof dialog.showModal === 'function') {
      dialog.showModal();
    }
  }

  function bindDialogBackdropFallback(dialog) {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      var isOutside = function (e, el) {
        var r = el.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      var pressedOutside = false;
      dialog.addEventListener('pointerdown', function (e) {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', function (e) {
        if (pressedOutside && isOutside(e, dialog)) {
          dialog.close();
        }
        pressedOutside = false;
      });
    }
  }

  function bindAboutDialog(dialog) {
    if (!dialog || dialog.dataset.shellBound === 'true') return;
    dialog.dataset.shellBound = 'true';

    dialog.addEventListener('close', function () {
      dialog.returnValue = '';
    });

    if (!('commandForElement' in HTMLButtonElement.prototype)) {
      document.addEventListener('click', function (e) {
        var trigger = e.target && e.target.closest
          ? e.target.closest('[command="show-modal"][commandfor="about-project-dialog"]')
          : null;
        if (trigger && !dialog.open) {
          dialog.showModal();
        }
      });
    }

    bindDialogBackdropFallback(dialog);
  }

  function bindQrDialog(dialog) {
    if (!dialog || dialog.dataset.shellBound === 'true') return;
    dialog.dataset.shellBound = 'true';

    dialog.addEventListener('close', function () {
      dialog.returnValue = '';
    });

    document.addEventListener('click', function (e) {
      var trigger = e.target && e.target.closest
        ? e.target.closest('[data-open-qr]')
        : null;
      if (trigger) {
        e.preventDefault();
        openQrModal();
      }
    });

    bindDialogBackdropFallback(dialog);
  }

  function updateRuntimeBadge(modeOverride) {
    var pill = document.getElementById('pwa-live-pill');
    var txt = document.getElementById('pwa-live-text');
    if (!pill || !txt) return;

    pill.classList.remove('is-offline', 'is-lan');
    var mode = modeOverride;
    if (!mode) {
      if (global.__CHINANAV_RUNTIME__ && global.__CHINANAV_RUNTIME__.mode) {
        mode = global.__CHINANAV_RUNTIME__.mode;
      } else if (typeof location !== 'undefined' && location.protocol === 'file:') {
        mode = 'file';
      } else if (typeof navigator !== 'undefined' && !navigator.onLine) {
        mode = 'offline';
      } else {
        mode = 'web';
      }
    }

    if (mode === 'lan') {
      pill.classList.add('is-lan');
      txt.textContent = 'LAN';
    } else if (mode === 'offline') {
      pill.classList.add('is-offline');
      txt.textContent = 'Offline';
    } else if (mode === 'file' || mode === 'pwa') {
      txt.textContent = 'Offline';
    } else {
      txt.textContent = 'Web';
    }
  }

  function mountShell() {
    var headerSlot = document.getElementById('app-header-slot');
    var tabbarSlot = document.getElementById('app-tabbar-slot');
    var activePage = (headerSlot && headerSlot.getAttribute('data-page')) ||
      (tabbarSlot && tabbarSlot.getAttribute('data-page')) ||
      'hub';

    if (headerSlot) {
      var title = headerSlot.getAttribute('data-title') || '';
      var subline = headerSlot.getAttribute('data-subline') || '';
      headerSlot.innerHTML = buildHeaderHTML(activePage, title, subline);
    }

    if (tabbarSlot) {
      tabbarSlot.innerHTML = buildTabbarHTML(activePage);
    }

    if (!document.getElementById('about-project-dialog')) {
      var wrapper = document.createElement('div');
      wrapper.innerHTML = buildAboutDialogHTML();
      if (wrapper.firstElementChild) {
        document.body.appendChild(wrapper.firstElementChild);
      }
    }

    if (!document.getElementById('qr-project-dialog')) {
      var qrWrapper = document.createElement('div');
      qrWrapper.innerHTML = buildQrDialogHTML();
      if (qrWrapper.firstElementChild) {
        document.body.appendChild(qrWrapper.firstElementChild);
      }
    }

    var dialog = document.getElementById('about-project-dialog');
    bindAboutDialog(dialog);

    var qrDialog = document.getElementById('qr-project-dialog');
    bindQrDialog(qrDialog);

    var themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn && themeBtn.dataset.shellBound !== 'true') {
      themeBtn.dataset.shellBound = 'true';
      themeBtn.addEventListener('click', toggleTheme);
    }

    syncThemeUI();
    updateRuntimeBadge();
  }

  global.addEventListener('online', function () { updateRuntimeBadge(); });
  global.addEventListener('offline', function () { updateRuntimeBadge(); });
  global.addEventListener('chinanav:runtime-updated', function (e) {
    updateRuntimeBadge(e && e.detail ? e.detail.mode : undefined);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountShell);
  } else {
    mountShell();
  }

  global.ChinaNavShell = {
    VERSION: BUILD_VERSION,
    BUILD_DATE: BUILD_DATE_ISO,
    NAV_ITEMS: NAV_ITEMS,
    getActiveTheme: getActiveTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    syncThemeUI: syncThemeUI,
    openAboutModal: openAboutModal,
    openQrModal: openQrModal,
    updateRuntimeBadge: updateRuntimeBadge
  };

  // Обратная совместимость для инлайн-вызовов
  global.toggleSiteTheme = toggleTheme;
})(window);
