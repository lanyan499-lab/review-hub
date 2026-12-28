(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};

  // 集中版本号常量：每次发布更新递增，防止微信/手机端缓存旧脚本
  APP.VERSION = APP.VERSION || '10';

  const loadPromises = {};

  function getRegistryEntry(sid) {
    return (APP.registry || []).find((s) => s.id === sid) || null;
  }

  function normalizeSubject(sid) {
    const S = APP.subjects[sid];
    if (!S) return null;
    S.terms = S.terms || [];
    S.principles = S.principles || [];
    S.choicePoints = S.choicePoints || [];
    S.trueFalseBank = S.trueFalseBank || [];
    S.fillBank = S.fillBank || [];
    S.formulas = S.formulas || [];
    S.calc = S.calc || [];
    S.mnemonics = S.mnemonics || [];

    // 兼容旧数据中的 module 字段，统一映射为 chapter；确保每条带 type 和 title
    const normalizeList = (arr, defaultType) => {
      arr.forEach((it) => {
        if (!it.chapter && it.module) it.chapter = it.module;
        if (!it.module && it.chapter) it.module = it.chapter;
        if (!it.type && defaultType) it.type = defaultType;
        if (!it.title && it.name) it.title = it.name;
      });
    };

    normalizeList(S.terms, 'term');
    normalizeList(S.principles, 'principle');
    normalizeList(S.choicePoints, 'choice');
    normalizeList(S.trueFalseBank, 'tf');
    normalizeList(S.fillBank, 'fill');
    normalizeList(S.formulas, 'formula');
    normalizeList(S.calc, 'calc');

    // 便捷索引与辅助方法
    S.allItems = [].concat(S.terms, S.principles, S.choicePoints, S.formulas, S.calc);
    S.itemMap = {};
    S.allItems.forEach((it) => { S.itemMap[it.id] = it; });

    S.chapterMap = {};
    ((S.manifest && S.manifest.chapters) || []).forEach((c) => { S.chapterMap[c.id] = c; });

    S.getItem = function (iid) {
      return S.itemMap[iid] || null;
    };

    S.getChapterItems = function (cid) {
      return S.allItems.filter((it) => it.chapter === cid);
    };

    S.getMnemonicsFor = function (iid) {
      return S.mnemonics.filter((m) => {
        if (Array.isArray(m.refIds)) return m.refIds.includes(iid);
        if (m.target) return m.target === iid;
        return false;
      });
    };

    S.getSvg = function (filename) {
      if (!filename || !S.svgs || typeof S.svgs.get !== 'function') return '';
      return S.svgs.get(filename);
    };

    // 缓存计数元信息供总览页离线读取
    if (APP.store && typeof APP.store.setMeta === 'function') {
      const chapters = {};
      ((S.manifest && S.manifest.chapters) || []).forEach((c) => {
        chapters[c.id] = S.allItems.filter((it) => it.chapter === c.id).length;
      });
      APP.store.setMeta(sid, {
        total: S.allItems.length,
        termCount: S.terms.length,
        principleCount: S.principles.length,
        choiceCount: S.choicePoints.length,
        formulaCount: S.formulas.length,
        calcCount: S.calc.length,
        chapters
      });
    }

    return S;
  }

  function injectScript(src) {
    return new Promise((resolve, reject) => {
      if (typeof document === 'undefined') {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('无法加载科目脚本：' + src));
      document.head.appendChild(script);
    });
  }

  function loadSubject(sid) {
    if (loadPromises[sid]) return loadPromises[sid];

    const entry = getRegistryEntry(sid);
    if (!entry) {
      return Promise.reject(new Error('未在科目注册表中找到科目：' + sid));
    }

    // Node 或已预加载场景直接规范化返回
    if (APP.subjects[sid] && APP.subjects[sid].manifest && APP.subjects[sid].terms) {
      const p = Promise.resolve(normalizeSubject(sid));
      loadPromises[sid] = p;
      return p;
    }

    const v = encodeURIComponent(APP.VERSION || '10');
    const files = entry.files || [];

    const chain = files.reduce((promise, file) => {
      return promise.then(() => injectScript('subjects/' + sid + '/' + file + '.js?v=' + v));
    }, Promise.resolve()).then(() => normalizeSubject(sid));

    loadPromises[sid] = chain.catch((err) => {
      delete loadPromises[sid];
      throw err;
    });

    return loadPromises[sid];
  }

  function getSubject(sid) {
    if (APP.subjects[sid] && !APP.subjects[sid].allItems && APP.subjects[sid].manifest) {
      normalizeSubject(sid);
    }
    return APP.subjects[sid] || null;
  }

  function resetLoaderCache() {
    Object.keys(loadPromises).forEach((k) => delete loadPromises[k]);
  }

  APP.loadSubject = loadSubject;
  APP.loader = {
    getRegistryEntry,
    loadSubject,
    getSubject,
    normalizeSubject,
    resetLoaderCache
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.loader;
  }
})(typeof window !== 'undefined' ? window : globalThis);
