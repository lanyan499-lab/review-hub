(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});

  const DEFAULT_GLOBAL_SETTINGS = {
    theme: 'auto',      // 'auto' | 'light' | 'dark'
    dailyMinutes: 60,   // 跨科目每日学习预算（分钟）
    g: 9.8,             // 计算题重力加速度默认值
    subjectOrder: []    // 自定义科目排序（sid 数组）
  };

  const DEFAULT_EXAM = {
    examDate: '',       // 'YYYY-MM-DD'
    startOverride: '',  // 'YYYY-MM-DD' 提前开始复习日期
    cram: null          // null=自动（D13起开启） | true=手动开启 | false=手动关闭
  };

  const memStore = {};

  function getStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('rv:__test__', '1');
        localStorage.removeItem('rv:__test__');
        return localStorage;
      }
    } catch (_e) {
      // fallback
    }
    return {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(memStore, k) ? memStore[k] : null),
      setItem: (k, v) => { memStore[k] = String(v); },
      removeItem: (k) => { delete memStore[k]; },
      get length() { return Object.keys(memStore).length; },
      key: (i) => Object.keys(memStore)[i] || null
    };
  }

  function listAllKeys() {
    const st = getStorage();
    const out = [];
    for (let i = 0; i < st.length; i++) {
      const k = st.key(i);
      if (k != null) out.push(k);
    }
    return out;
  }

  function readJSON(key, fallback) {
    try {
      const raw = getStorage().getItem(key);
      if (raw == null || raw === '') return fallback;
      return JSON.parse(raw);
    } catch (_e) {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    getStorage().setItem(key, JSON.stringify(val));
  }

  function subjectKey(sid, part) {
    return 'rv:' + sid + ':' + part;
  }

  // ---------- 全局设置 ----------
  function getGlobalSettings() {
    return Object.assign({}, DEFAULT_GLOBAL_SETTINGS, readJSON('rv:global:settings', {}));
  }

  function updateGlobalSettings(patch) {
    const next = Object.assign({}, getGlobalSettings(), patch);
    writeJSON('rv:global:settings', next);
    return next;
  }

  // ---------- 科目考试与突击配置 ----------
  function getExamConfig(sid) {
    return Object.assign({}, DEFAULT_EXAM, readJSON(subjectKey(sid, 'exam'), {}));
  }

  function updateExamConfig(sid, patch) {
    const next = Object.assign({}, getExamConfig(sid), patch);
    writeJSON(subjectKey(sid, 'exam'), next);
    return next;
  }

  // ---------- SRS 闪卡进度 ----------
  function getSrsMap(sid) {
    return readJSON(subjectKey(sid, 'srs'), {});
  }

  function saveSrsMap(sid, map) {
    writeJSON(subjectKey(sid, 'srs'), map);
  }

  function getSrsCard(sid, iid) {
    return getSrsMap(sid)[iid] || null;
  }

  function setSrsCard(sid, iid, state) {
    const map = getSrsMap(sid);
    map[iid] = state;
    saveSrsMap(sid, map);
  }

  // ---------- 收藏 ----------
  function getFavorites(sid) {
    const arr = readJSON(subjectKey(sid, 'favorites'), []);
    return Array.isArray(arr) ? arr : [];
  }

  function isFavorite(sid, iid) {
    return getFavorites(sid).includes(iid);
  }

  function toggleFavorite(sid, iid) {
    const list = getFavorites(sid);
    const idx = list.indexOf(iid);
    let added = false;
    if (idx >= 0) list.splice(idx, 1);
    else { list.push(iid); added = true; }
    writeJSON(subjectKey(sid, 'favorites'), list);
    return added;
  }

  // ---------- 已掌握 ----------
  function getMastered(sid) {
    const arr = readJSON(subjectKey(sid, 'mastered'), []);
    return Array.isArray(arr) ? arr : [];
  }

  function isMastered(sid, iid) {
    if (getMastered(sid).includes(iid)) return true;
    const card = getSrsCard(sid, iid);
    if (card && card.reps >= 2 && card.interval >= 3) return true;
    return false;
  }

  function toggleMastered(sid, iid) {
    const list = getMastered(sid);
    const idx = list.indexOf(iid);
    let nowMastered = false;
    if (idx >= 0) list.splice(idx, 1);
    else { list.push(iid); nowMastered = true; }
    writeJSON(subjectKey(sid, 'mastered'), list);
    return nowMastered;
  }

  function getItemStatus(sid, iid) {
    if (isMastered(sid, iid)) return 'mastered';
    const card = getSrsCard(sid, iid);
    if (card && (card.reps > 0 || card.lapses > 0 || card.lastReview > 0)) return 'learning';
    return 'new';
  }

  function addToTodayReview(sid, iid) {
    const existing = getSrsCard(sid, iid) || {
      ease: 2.5,
      interval: 0,
      reps: 0,
      lapses: 0,
      totalReviews: 0,
      lastReview: 0
    };
    existing.due = Date.now() - 1000;
    setSrsCard(sid, iid, existing);
    return existing;
  }

  // ---------- 错题本（连对 3 次自动移出） ----------
  function getWrongMap(sid) {
    const obj = readJSON(subjectKey(sid, 'wrong'), {});
    return obj && typeof obj === 'object' ? obj : {};
  }

  function saveWrongMap(sid, map) {
    writeJSON(subjectKey(sid, 'wrong'), map);
  }

  function getWrongList(sid) {
    return Object.values(getWrongMap(sid)).sort((a, b) => (b.lastWrongAt || 0) - (a.lastWrongAt || 0));
  }

  function addWrong(sid, entry) {
    if (!entry || !entry.key) return;
    const map = getWrongMap(sid);
    const prev = map[entry.key];
    map[entry.key] = {
      key: entry.key,
      refId: entry.refId || entry.key,
      kind: entry.kind || 'quiz',
      title: entry.title || entry.key,
      chapter: entry.chapter || entry.module || '',
      prompt: entry.prompt || '',
      answerText: entry.answerText || '',
      wrongCount: (prev ? prev.wrongCount : 0) + 1,
      streakCorrect: 0,
      lastWrongAt: Date.now()
    };
    saveWrongMap(sid, map);
  }

  function recordCorrectForWrong(sid, key) {
    const map = getWrongMap(sid);
    if (!map[key]) return { existed: false, removed: false, streak: 0 };
    map[key].streakCorrect = (map[key].streakCorrect || 0) + 1;
    let removed = false;
    if (map[key].streakCorrect >= 3) {
      delete map[key];
      removed = true;
    }
    saveWrongMap(sid, map);
    return { existed: true, removed, streak: removed ? 3 : map[key].streakCorrect };
  }

  function removeWrong(sid, key) {
    const map = getWrongMap(sid);
    if (map[key]) {
      delete map[key];
      saveWrongMap(sid, map);
    }
  }

  // ---------- 自测记录 ----------
  function getQuizHistory(sid) {
    const arr = readJSON(subjectKey(sid, 'quizHistory'), []);
    return Array.isArray(arr) ? arr : [];
  }

  function addQuizHistory(sid, record) {
    const list = getQuizHistory(sid);
    list.unshift(Object.assign({ at: Date.now() }, record));
    writeJSON(subjectKey(sid, 'quizHistory'), list.slice(0, 30));
  }

  // ---------- 每日计划日志 & 科目元信息缓存 ----------
  function getPlanLog(sid) {
    return readJSON(subjectKey(sid, 'planLog'), {});
  }

  function updatePlanLog(sid, dateStr, patch) {
    const log = getPlanLog(sid);
    log[dateStr] = Object.assign({ planned: 0, done: 0, rolledOver: 0, completed: false }, log[dateStr] || {}, patch);
    writeJSON(subjectKey(sid, 'planLog'), log);
    return log[dateStr];
  }

  function getMeta(sid) {
    return readJSON(subjectKey(sid, 'meta'), null);
  }

  function setMeta(sid, meta) {
    writeJSON(subjectKey(sid, 'meta'), meta);
  }

  // ---------- v1 旧进度无损迁移（bm_* -> rv:biomech:*） ----------
  const LEGACY_PREFIXES = [{ prefix: 'bm_', sid: 'biomech' }];

  function migrateLegacy() {
    const st = getStorage();
    if (st.getItem('rv:global:migrated') === '1') return false;

    let migratedAny = false;
    LEGACY_PREFIXES.forEach(({ prefix, sid }) => {
      const legacyKeys = [
        prefix + 'srs',
        prefix + 'wrong',
        prefix + 'favorites',
        prefix + 'mastered',
        prefix + 'quizHistory',
        prefix + 'examDate',
        prefix + 'settings'
      ];
      const hasAny = legacyKeys.some((k) => st.getItem(k) !== null);
      if (!hasAny) return;
      migratedAny = true;

      // 1. SRS（补全 totalReviews 字段便于 14 天保底复习次数统计）
      const oldSrs = readJSON(prefix + 'srs', null);
      if (oldSrs && typeof oldSrs === 'object') {
        const nextSrs = {};
        Object.keys(oldSrs).forEach((id) => {
          const c = Object.assign({}, oldSrs[id]);
          if (typeof c.totalReviews !== 'number') {
            c.totalReviews = (c.reps || 0) + (c.lapses || 0);
          }
          nextSrs[id] = c;
        });
        saveSrsMap(sid, nextSrs);
      }

      // 2. 错题本、收藏、已掌握、自测历史
      const oldWrong = readJSON(prefix + 'wrong', null);
      if (oldWrong && typeof oldWrong === 'object') {
        const normalizedWrong = {};
        Object.keys(oldWrong).forEach((k) => {
          const w = Object.assign({}, oldWrong[k]);
          if (!w.chapter && w.module) w.chapter = w.module;
          normalizedWrong[k] = w;
        });
        saveWrongMap(sid, normalizedWrong);
      }
      const oldFav = readJSON(prefix + 'favorites', null);
      if (Array.isArray(oldFav)) writeJSON(subjectKey(sid, 'favorites'), oldFav);

      const oldMastered = readJSON(prefix + 'mastered', null);
      if (Array.isArray(oldMastered)) writeJSON(subjectKey(sid, 'mastered'), oldMastered);

      const oldHistory = readJSON(prefix + 'quizHistory', null);
      if (Array.isArray(oldHistory)) writeJSON(subjectKey(sid, 'quizHistory'), oldHistory);

      // 3. 考试日期与突击开关
      const oldExamDate = st.getItem(prefix + 'examDate');
      const oldSettings = readJSON(prefix + 'settings', null);
      const examPatch = {};
      if (oldExamDate) examPatch.examDate = oldExamDate;
      if (oldSettings && oldSettings.cramMode === true) examPatch.cram = true;
      if (Object.keys(examPatch).length) updateExamConfig(sid, examPatch);

      // 4. 全局偏好（主题与 g 值）
      if (oldSettings && typeof oldSettings === 'object') {
        const globalPatch = {};
        if (oldSettings.theme) globalPatch.theme = oldSettings.theme;
        if (oldSettings.g === 9.8 || oldSettings.g === 10) globalPatch.g = oldSettings.g;
        if (Object.keys(globalPatch).length) updateGlobalSettings(globalPatch);
      }
    });

    if (migratedAny) {
      st.setItem('rv:global:migrated', '1');
    }
    return migratedAny;
  }

  // ---------- 导出 / 导入 / 重置（支持全站或单科） ----------
  function exportData(scope) {
    const st = getStorage();
    const targetScope = scope || 'all';
    const data = {};
    const keys = listAllKeys();

    keys.forEach((k) => {
      if (targetScope === 'all') {
        if (k.startsWith('rv:') && k !== 'rv:__test__') {
          data[k] = st.getItem(k);
        }
      } else {
        if (k.startsWith('rv:' + targetScope + ':')) {
          data[k] = st.getItem(k);
        }
      }
    });

    return {
      app: 'review-hub',
      version: 2,
      scope: targetScope,
      exportedAt: new Date().toISOString(),
      data
    };
  }

  function importData(payload, opts) {
    const options = opts || {};
    const obj = typeof payload === 'string' ? JSON.parse(payload) : payload;
    if (!obj || typeof obj !== 'object' || !obj.data || typeof obj.data !== 'object') {
      throw new Error('无效的进度备份 JSON 格式');
    }

    const st = getStorage();
    const validSids = new Set((APP.registry || []).map((s) => s.id));

    // 兼容导入 v1 旧备份（bm_*）
    if (obj.app === 'biomech-review') {
      Object.keys(obj.data).forEach((k) => {
        if (k.startsWith('bm_') && obj.data[k] != null) {
          st.setItem(k, String(obj.data[k]));
        }
      });
      st.removeItem('rv:global:migrated');
      migrateLegacy();
      return { scope: 'biomech', restoredKeys: Object.keys(obj.data).length };
    }

    const entries = Object.entries(obj.data).filter(([k, v]) => k.startsWith('rv:') && v != null);
    if (entries.length === 0) {
      throw new Error('备份文件中没有有效的复习进度数据');
    }

    // 校验科目 id 是否已在当前注册表中
    const foundSids = new Set();
    entries.forEach(([k]) => {
      const parts = k.split(':');
      if (parts.length >= 3 && parts[1] !== 'global') {
        foundSids.add(parts[1]);
      }
    });

    if (validSids.size > 0) {
      for (const sid of foundSids) {
        if (!validSids.has(sid) && !options.allowUnknownSubjects) {
          throw new Error('备份包含未注册的科目：' + sid);
        }
      }
    }

    const scope = options.scope || obj.scope || 'all';
    if (scope === 'all') {
      resetAll();
    } else {
      resetSubject(scope);
    }

    let restoredKeys = 0;
    entries.forEach(([k, v]) => {
      if (scope === 'all' || k.startsWith('rv:' + scope + ':')) {
        st.setItem(k, String(v));
        restoredKeys++;
      }
    });

    if (APP.app && APP.app.applyTheme) {
      APP.app.applyTheme(getGlobalSettings().theme);
    }
    return { scope, restoredKeys, subjects: Array.from(foundSids) };
  }

  function resetSubject(sid) {
    const st = getStorage();
    listAllKeys().forEach((k) => {
      if (k.startsWith('rv:' + sid + ':') && k !== subjectKey(sid, 'meta')) {
        st.removeItem(k);
      }
    });
  }

  function resetAll() {
    const st = getStorage();
    listAllKeys().forEach((k) => {
      if (k.startsWith('rv:') && !k.endsWith(':meta')) {
        st.removeItem(k);
      }
    });
  }

  function clearEverythingForTest() {
    const st = getStorage();
    listAllKeys().forEach((k) => {
      if (k.startsWith('rv:') || k.startsWith('bm_')) {
        st.removeItem(k);
      }
    });
  }

  APP.store = {
    getStorage,
    getGlobalSettings,
    updateGlobalSettings,
    getExamConfig,
    updateExamConfig,
    getSrsMap,
    saveSrsMap,
    getSrsCard,
    setSrsCard,
    getFavorites,
    isFavorite,
    toggleFavorite,
    getMastered,
    isMastered,
    toggleMastered,
    getItemStatus,
    addToTodayReview,
    getWrongMap,
    saveWrongMap,
    getWrongList,
    addWrong,
    recordCorrectForWrong,
    removeWrong,
    getQuizHistory,
    addQuizHistory,
    getPlanLog,
    updatePlanLog,
    getMeta,
    setMeta,
    migrateLegacy,
    exportData,
    importData,
    resetSubject,
    resetAll,
    clearEverythingForTest
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.store;
  }
})(typeof window !== 'undefined' ? window : globalThis);
