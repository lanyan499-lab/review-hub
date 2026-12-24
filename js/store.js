(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});

  const KEYS = {
    examDate: 'bm_examDate',
    settings: 'bm_settings',
    srs: 'bm_srs',
    favorites: 'bm_favorites',
    mastered: 'bm_mastered',
    wrong: 'bm_wrong',
    quizHistory: 'bm_quizHistory',
    dailySession: 'bm_dailySession'
  };

  const DEFAULT_SETTINGS = {
    theme: 'auto',
    g: 9.8,
    cramMode: false
  };

  // 内存回退（用于无 localStorage 的 Node 测试或隐私模式异常）
  const memStore = {};

  function getStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('bm__test', '1');
        localStorage.removeItem('bm__test');
        return localStorage;
      }
    } catch (_e) {
      // fallback to memory
    }
    return {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(memStore, k) ? memStore[k] : null),
      setItem: (k, v) => { memStore[k] = String(v); },
      removeItem: (k) => { delete memStore[k]; },
      keys: () => Object.keys(memStore)
    };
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

  function getExamDate() {
    return getStorage().getItem(KEYS.examDate) || '';
  }

  function setExamDate(dateStr) {
    if (!dateStr) {
      getStorage().removeItem(KEYS.examDate);
    } else {
      getStorage().setItem(KEYS.examDate, dateStr);
    }
  }

  function getSettings() {
    return Object.assign({}, DEFAULT_SETTINGS, readJSON(KEYS.settings, {}));
  }

  function updateSettings(patch) {
    const next = Object.assign({}, getSettings(), patch);
    writeJSON(KEYS.settings, next);
    return next;
  }

  function getSrsMap() {
    return readJSON(KEYS.srs, {});
  }

  function saveSrsMap(map) {
    writeJSON(KEYS.srs, map);
  }

  function getSrsCard(id) {
    const map = getSrsMap();
    return map[id] || null;
  }

  function setSrsCard(id, state) {
    const map = getSrsMap();
    map[id] = state;
    saveSrsMap(map);
  }

  function getFavorites() {
    const arr = readJSON(KEYS.favorites, []);
    return Array.isArray(arr) ? arr : [];
  }

  function isFavorite(id) {
    return getFavorites().includes(id);
  }

  function toggleFavorite(id) {
    const list = getFavorites();
    const idx = list.indexOf(id);
    let added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(id);
      added = true;
    }
    writeJSON(KEYS.favorites, list);
    return added;
  }

  function getMastered() {
    const arr = readJSON(KEYS.mastered, []);
    return Array.isArray(arr) ? arr : [];
  }

  function isMastered(id) {
    if (getMastered().includes(id)) return true;
    const card = getSrsCard(id);
    if (card && card.reps >= 2 && card.interval >= 3) return true;
    return false;
  }

  function toggleMastered(id) {
    const list = getMastered();
    const idx = list.indexOf(id);
    let nowMastered = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(id);
      nowMastered = true;
    }
    writeJSON(KEYS.mastered, list);
    return nowMastered;
  }

  function getItemStatus(id) {
    if (isMastered(id)) return 'mastered';
    const card = getSrsCard(id);
    if (card && (card.reps > 0 || card.lapses > 0 || card.lastReview > 0)) return 'learning';
    return 'new';
  }

  // 将某条目立即加入“今日复习”（设置 SRS due = 当前时间）
  function addToTodayReview(id) {
    const existing = getSrsCard(id) || {
      ease: 2.5,
      interval: 0,
      reps: 0,
      lapses: 0,
      lastReview: 0
    };
    existing.due = Date.now() - 1000;
    setSrsCard(id, existing);
    if (BM.app && BM.app.updateNavBadges) BM.app.updateNavBadges();
    return existing;
  }

  // 错题本：自动收集；答对 3 次自动移出
  function getWrongMap() {
    const obj = readJSON(KEYS.wrong, {});
    return obj && typeof obj === 'object' ? obj : {};
  }

  function saveWrongMap(map) {
    writeJSON(KEYS.wrong, map);
    if (BM.app && BM.app.updateNavBadges) BM.app.updateNavBadges();
  }

  function getWrongList() {
    const map = getWrongMap();
    return Object.values(map).sort((a, b) => (b.lastWrongAt || 0) - (a.lastWrongAt || 0));
  }

  function addWrong(entry) {
    if (!entry || !entry.key) return;
    const map = getWrongMap();
    const prev = map[entry.key];
    map[entry.key] = {
      key: entry.key,
      refId: entry.refId || entry.key,
      kind: entry.kind || 'quiz', // 'card' | 'cloze' | 'choice' | 'tf' | 'fill' | 'short' | 'calc'
      title: entry.title || entry.key,
      module: entry.module || 'kin',
      prompt: entry.prompt || '',
      answerText: entry.answerText || '',
      wrongCount: (prev ? prev.wrongCount : 0) + 1,
      streakCorrect: 0,
      lastWrongAt: Date.now(),
      snapshot: entry.snapshot || (prev ? prev.snapshot : null)
    };
    saveWrongMap(map);
  }

  function recordCorrectForWrong(key) {
    const map = getWrongMap();
    if (!map[key]) return { existed: false, removed: false, streak: 0 };
    map[key].streakCorrect = (map[key].streakCorrect || 0) + 1;
    let removed = false;
    if (map[key].streakCorrect >= 3) {
      delete map[key];
      removed = true;
    }
    saveWrongMap(map);
    return { existed: true, removed, streak: removed ? 3 : map[key].streakCorrect };
  }

  function removeWrong(key) {
    const map = getWrongMap();
    if (map[key]) {
      delete map[key];
      saveWrongMap(map);
    }
  }

  function getQuizHistory() {
    const arr = readJSON(KEYS.quizHistory, []);
    return Array.isArray(arr) ? arr : [];
  }

  function addQuizHistory(record) {
    const list = getQuizHistory();
    list.unshift(Object.assign({ at: Date.now() }, record));
    writeJSON(KEYS.quizHistory, list.slice(0, 30));
  }

  function getDailySession() {
    return readJSON(KEYS.dailySession, null);
  }

  function setDailySession(session) {
    if (!session) {
      getStorage().removeItem(KEYS.dailySession);
    } else {
      writeJSON(KEYS.dailySession, session);
    }
  }

  // 导出全部 bm_ 进度为 JSON 对象
  function exportAll() {
    const storage = getStorage();
    const data = {};
    Object.values(KEYS).forEach((k) => {
      const val = storage.getItem(k);
      if (val !== null) {
        data[k] = val;
      }
    });
    return {
      app: 'biomech-review',
      version: 1,
      exportedAt: new Date().toISOString(),
      data
    };
  }

  // 导入进度 JSON（支持字符串或已解析对象）
  function importAll(payload) {
    const obj = typeof payload === 'string' ? JSON.parse(payload) : payload;
    if (!obj || typeof obj !== 'object' || !obj.data || typeof obj.data !== 'object') {
      throw new Error('无效的进度备份文件格式');
    }
    const allowed = new Set(Object.values(KEYS));
    const storage = getStorage();
    resetAll();
    Object.keys(obj.data).forEach((k) => {
      if (allowed.has(k) && obj.data[k] != null) {
        storage.setItem(k, String(obj.data[k]));
      }
    });
    if (BM.app && BM.app.applyTheme) {
      BM.app.applyTheme(getSettings().theme);
    }
    if (BM.app && BM.app.updateNavBadges) {
      BM.app.updateNavBadges();
    }
    return true;
  }

  // 清空所有 bm_ 进度
  function resetAll() {
    const storage = getStorage();
    Object.values(KEYS).forEach((k) => storage.removeItem(k));
    if (BM.app && BM.app.updateNavBadges) {
      BM.app.updateNavBadges();
    }
  }

  BM.store = {
    KEYS,
    getExamDate,
    setExamDate,
    getSettings,
    updateSettings,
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
    getWrongList,
    addWrong,
    recordCorrectForWrong,
    removeWrong,
    getQuizHistory,
    addQuizHistory,
    getDailySession,
    setDailySession,
    exportAll,
    importAll,
    resetAll
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BM.store;
  }
})(typeof window !== 'undefined' ? window : globalThis);
