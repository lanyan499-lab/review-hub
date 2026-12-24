(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderLatex(latex, plainFallback, displayMode) {
    const fallback = '<span class="math-fallback">' + escapeHtml(plainFallback || latex) + '</span>';
    if (typeof window !== 'undefined' && window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(latex, {
          displayMode: Boolean(displayMode),
          throwOnError: false,
          strict: false
        });
      } catch (_e) {
        return fallback;
      }
    }
    return fallback;
  }

  // 把原文中的 【关键词】 高亮显示，保留原字一字不改
  function highlightDef(def) {
    const escaped = escapeHtml(def);
    return escaped.replace(/【([^】]+)】/g, '<mark class="kw">$1</mark>');
  }

  // 去掉 【】 获取纯文本原文
  function stripBrackets(def) {
    return String(def || '').replace(/[【】]/g, '');
  }

  // 统一检索所有可进入详情页的知识条目（25 名词 + 18 简答 + 14 选择考点）
  function getAllItems() {
    const terms = (BM.data && BM.data.terms) || [];
    const principles = (BM.data && BM.data.principles) || [];
    const choices = (BM.data && BM.data.choicePoints) || [];
    return [...terms, ...principles, ...choices];
  }

  function getItemById(id) {
    return getAllItems().find((it) => it.id === id) || null;
  }

  function getModule(moduleId) {
    return (BM.data && BM.data.moduleMap && BM.data.moduleMap[moduleId]) || {
      id: moduleId,
      name: moduleId,
      shortName: moduleId,
      color: '#2563eb'
    };
  }

  function typeLabel(typeOrItem) {
    if (typeOrItem && typeof typeOrItem === 'object') {
      if (typeOrItem.subtype === 'app') return '应用大题';
      return typeLabel(typeOrItem.type);
    }
    if (typeOrItem === 'term') return '名词解释';
    if (typeOrItem === 'principle') return '简答/论述';
    if (typeOrItem === 'choice') return '选择考点';
    if (typeOrItem === 'app') return '应用大题';
    return '考点';
  }

  function formatDuration(seconds) {
    const s = Math.max(0, Math.floor(seconds || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? m + ' 分 ' + rem + ' 秒' : rem + ' 秒';
  }

  function showToast(msg) {
    if (typeof document === 'undefined') return;
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 2400);
  }

  BM.util = {
    escapeHtml,
    renderLatex,
    highlightDef,
    stripBrackets,
    getAllItems,
    getItemById,
    getModule,
    typeLabel,
    formatDuration,
    showToast
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BM.util;
  }
})(typeof window !== 'undefined' ? window : globalThis);
