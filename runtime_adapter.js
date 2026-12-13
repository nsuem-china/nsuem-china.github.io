/**
 * frontend/runtime_adapter.js — Презентационный адаптер среды исполнения (Spatial Bento v6.0)
 * Safe-by-Design Offline-First (ADR-001) | 0 CDN | 0 телеметрии
 *
 * Задачи:
 *  1. Определяет контур запуска: 'lan' | 'pwa' | 'web' | 'file' | 'offline'.
 *  2. Выполняет тихую проверку GET /api/version (таймаут <= 800 мс) только по http:/https:
 *     (пропускает file:// и оффлайн без сетевых ошибок в консоли).
 *  3. Публикует window.__CHINANAV_RUNTIME__, выставляет html[data-runtime],
 *     синхронизирует элементы [data-lan-only] и отправляет событие 'chinanav:runtime-updated'.
 *  4. Предоставляет метод uploadFieldLog(payload, clientId) для POST /api/upload-log.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    var api = factory(root);
    root.__CHINANAV_RUNTIME__ = api;
    root.ChinaNavRuntime = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function (global) {
  'use strict';

  var LAN_DETECT_TIMEOUT_MS = 800;
  var UPLOAD_TIMEOUT_MS = 10000;
  var CLIENT_ID_KEY = 'chinanav_client_id_v1';

  function createRuntimeAdapter(env) {
    var ctx = env || global || {};

    var state = {
      mode: 'web',
      isLan: false,
      versionInfo: null,
      checkedAt: null
    };

    function getLocation() {
      return ctx.location || (typeof location !== 'undefined' ? location : null);
    }

    function getNavigator() {
      return ctx.navigator || (typeof navigator !== 'undefined' ? navigator : null);
    }

    function getDocument() {
      return ctx.document || (typeof document !== 'undefined' ? document : null);
    }

    function getFetch() {
      if (typeof ctx.fetch === 'function') return ctx.fetch.bind(ctx);
      if (typeof fetch === 'function') return fetch;
      return null;
    }

    function getStorage() {
      try {
        if (ctx.localStorage) return ctx.localStorage;
        if (typeof localStorage !== 'undefined') return localStorage;
      } catch (e) {}
      return null;
    }

    function isStandalonePWA() {
      try {
        var nav = getNavigator();
        if (nav && nav.standalone === true) return true;
        if (typeof ctx.matchMedia === 'function' && ctx.matchMedia('(display-mode: standalone)').matches) {
          return true;
        }
      } catch (e) {}
      return false;
    }

    function getBaseMode() {
      var loc = getLocation();
      if (loc && loc.protocol === 'file:') {
        return 'file';
      }
      var nav = getNavigator();
      if (nav && nav.onLine === false) {
        return 'offline';
      }
      if (isStandalonePWA()) {
        return 'pwa';
      }
      return 'web';
    }

    function createTimeoutSignal(timeoutMs) {
      var ms = typeof timeoutMs === 'number' && timeoutMs > 0 ? timeoutMs : LAN_DETECT_TIMEOUT_MS;
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        try {
          return { signal: AbortSignal.timeout(ms), cleanup: function () {} };
        } catch (e) {}
      }
      if (typeof AbortController !== 'undefined') {
        var controller = new AbortController();
        var timer = setTimeout(function () {
          try {
            controller.abort();
          } catch (e) {}
        }, ms);
        return {
          signal: controller.signal,
          cleanup: function () {
            clearTimeout(timer);
          }
        };
      }
      return { signal: undefined, cleanup: function () {} };
    }

    function isValidVersionPayload(data) {
      if (!data || typeof data !== 'object') return false;
      if (typeof data.version !== 'string' || !data.version.trim()) return false;
      return typeof data.sw_cache === 'string' || typeof data.build_date === 'string';
    }

    function syncDomAndEvents() {
      var doc = getDocument();
      if (doc && doc.documentElement) {
        doc.documentElement.setAttribute('data-runtime', state.mode);
        try {
          var lanNodes = doc.querySelectorAll('[data-lan-only]');
          for (var i = 0; i < lanNodes.length; i++) {
            lanNodes[i].setAttribute('aria-hidden', state.isLan ? 'false' : 'true');
          }
        } catch (e) {}
      }

      if (typeof ctx.dispatchEvent === 'function') {
        try {
          var detail = {
            mode: state.mode,
            isLan: state.isLan,
            versionInfo: state.versionInfo
          };
          var evt;
          if (typeof CustomEvent === 'function') {
            evt = new CustomEvent('chinanav:runtime-updated', { detail: detail });
          } else if (doc && typeof doc.createEvent === 'function') {
            evt = doc.createEvent('CustomEvent');
            evt.initCustomEvent('chinanav:runtime-updated', false, false, detail);
          }
          if (evt) ctx.dispatchEvent(evt);
        } catch (e) {}
      }
    }

    function getSnapshot() {
      return {
        mode: state.mode,
        isLan: state.isLan,
        versionInfo: state.versionInfo,
        checkedAt: state.checkedAt
      };
    }

    function setState(mode, isLan, versionInfo) {
      state.mode = mode;
      state.isLan = Boolean(isLan);
      state.versionInfo = versionInfo || null;
      state.checkedAt = new Date().toISOString();
      api.mode = state.mode;
      api.isLan = state.isLan;
      api.versionInfo = state.versionInfo;
      api.checkedAt = state.checkedAt;
      syncDomAndEvents();
      return getSnapshot();
    }

    function detect(options) {
      var opts = options || {};
      var baseMode = getBaseMode();
      var loc = getLocation();
      var protocol = loc && loc.protocol ? loc.protocol : '';
      var canProbe = (protocol === 'http:' || protocol === 'https:') && baseMode !== 'offline';
      var fetchFn = getFetch();

      if (!canProbe || !fetchFn) {
        return Promise.resolve(setState(baseMode, false, null));
      }

      var endpoint = opts.versionUrl || '/api/version';
      var timeoutMs = typeof opts.timeoutMs === 'number' ? opts.timeoutMs : LAN_DETECT_TIMEOUT_MS;
      var timeoutHandle = createTimeoutSignal(timeoutMs);

      var fetchOpts = {
        method: 'GET',
        cache: 'no-store',
        headers: { Accept: 'application/json' }
      };
      if (timeoutHandle.signal) {
        fetchOpts.signal = timeoutHandle.signal;
      }

      return Promise.resolve()
        .then(function () {
          return fetchFn(endpoint, fetchOpts);
        })
        .then(function (res) {
          if (!res || !res.ok) {
            return null;
          }
          return res.json().catch(function () {
            return null;
          });
        })
        .then(function (data) {
          timeoutHandle.cleanup();
          if (isValidVersionPayload(data)) {
            return setState('lan', true, data);
          }
          return setState(getBaseMode(), false, null);
        })
        .catch(function () {
          timeoutHandle.cleanup();
          // Тихий фоллбэк: 0 неперехваченных ошибок сети в консоли PWA / GitHub Pages / file://
          return setState(getBaseMode(), false, null);
        });
    }

    function getClientId() {
      var storage = getStorage();
      if (storage) {
        try {
          var existing = storage.getItem(CLIENT_ID_KEY);
          if (existing && existing.trim()) return existing.trim();
        } catch (e) {}
      }
      var generated = 'intern-' + Math.random().toString(36).slice(2, 10);
      if (storage) {
        try {
          storage.setItem(CLIENT_ID_KEY, generated);
        } catch (e) {}
      }
      return generated;
    }

    function uploadFieldLog(payload, clientId, options) {
      var opts = options || {};
      var fetchFn = getFetch();
      if (!fetchFn) {
        return Promise.reject(new Error('Fetch API недоступен в текущей среде'));
      }
      if (payload === null || payload === undefined) {
        return Promise.reject(new Error('Пустой payload для отправки на LAN-сервер'));
      }

      var bodyText;
      try {
        bodyText = typeof payload === 'string' ? payload : JSON.stringify(payload);
      } catch (e) {
        return Promise.reject(new Error('Не удалось сериализовать JSON для отправки'));
      }

      var endpoint = opts.uploadUrl || '/api/upload-log';
      var timeoutMs = typeof opts.timeoutMs === 'number' ? opts.timeoutMs : UPLOAD_TIMEOUT_MS;
      var timeoutHandle = createTimeoutSignal(timeoutMs);
      var resolvedClientId = (clientId && String(clientId).trim()) || getClientId();

      var fetchOpts = {
        method: 'POST',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'X-Client-ID': resolvedClientId
        },
        body: bodyText
      };
      if (timeoutHandle.signal) {
        fetchOpts.signal = timeoutHandle.signal;
      }

      return Promise.resolve()
        .then(function () {
          return fetchFn(endpoint, fetchOpts);
        })
        .then(function (res) {
          timeoutHandle.cleanup();
          if (!res || !res.ok) {
            var code = res ? res.status : 'NETWORK';
            throw new Error('Ошибка отправки на LAN-сервер (HTTP ' + code + ')');
          }
          return res.json();
        })
        .catch(function (err) {
          timeoutHandle.cleanup();
          throw err;
        });
    }

    var api = {
      LAN_DETECT_TIMEOUT_MS: LAN_DETECT_TIMEOUT_MS,
      mode: state.mode,
      isLan: state.isLan,
      versionInfo: state.versionInfo,
      checkedAt: state.checkedAt,
      getBaseMode: getBaseMode,
      getSnapshot: getSnapshot,
      detect: detect,
      getClientId: getClientId,
      uploadFieldLog: uploadFieldLog,
      createRuntimeAdapter: createRuntimeAdapter
    };

    // Первичная синхронная фиксация базового режима до ответа сети
    setState(getBaseMode(), false, null);

    return api;
  }

  var defaultInstance = createRuntimeAdapter(global);

  // Автоматический запуск в браузере
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    var runInitialDetection = function () {
      defaultInstance.detect();
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runInitialDetection);
    } else {
      runInitialDetection();
    }
    window.addEventListener('online', function () {
      defaultInstance.detect();
    });
    window.addEventListener('offline', function () {
      defaultInstance.detect();
    });
  }

  return defaultInstance;
});
