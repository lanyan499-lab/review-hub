(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});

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

  // 原文关键词高亮：加粗 + 科目色下划线（无背景色块），严格保持逐字不变
  function highlightDef(def) {
    const escaped = escapeHtml(def);
    return escaped.replace(/【([^】]+)】/g, '<strong class="kw">$1</strong>');
  }

  function stripBrackets(def) {
    return String(def || '').replace(/[【】]/g, '');
  }

  function typeLabel(typeOrItem) {
    if (typeOrItem && typeof typeOrItem === 'object') {
      if (typeOrItem.subtype === 'app') return '应用大题';
      return typeLabel(typeOrItem.type);
    }
    const map = {
      term: '名词解释',
      principle: '简答',
      choice: '选择考点',
      formula: '公式',
      calc: '计算',
      app: '应用大题'
    };
    return map[typeOrItem] || '知识点';
  }

  function formatDuration(seconds) {
    const s = Math.max(0, Math.floor(seconds || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? m + ' 分 ' + rem + ' 秒' : rem + ' 秒';
  }

  function formatMinutes(seconds) {
    const mins = Math.max(1, Math.round((seconds || 0) / 60));
    return mins + ' 分钟';
  }

  // ---------- 本地日期工具（使用 UTC 午夜避免夏令时偏差） ----------
  function toDateStr(date) {
    const d = date instanceof Date ? date : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function parseDateUTC(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  }

  function diffDays(fromStr, toStr) {
    const a = parseDateUTC(fromStr);
    const b = parseDateUTC(toStr);
    if (a === null || b === null) return null;
    return Math.round((b - a) / (24 * 60 * 60 * 1000));
  }

  function addDays(dateStr, delta) {
    const ms = parseDateUTC(dateStr);
    if (ms === null) return '';
    const d = new Date(ms + delta * 24 * 60 * 60 * 1000);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function endOfDayTs(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return 0;
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
  }

  function formatShortDate(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
    const parts = dateStr.split('-').map(Number);
    return parts[1] + ' 月 ' + parts[2] + ' 日';
  }

  function formatTodayHeading(dateStr) {
    const str = dateStr || toDateStr(new Date());
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return m + ' 月 ' + d + ' 日 · ' + weekdays[dt.getDay()];
  }

  function showToast(msg) {
    if (typeof document === 'undefined') return;
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  APP.util = {
    escapeHtml,
    renderLatex,
    highlightDef,
    stripBrackets,
    typeLabel,
    formatDuration,
    formatMinutes,
    toDateStr,
    parseDateUTC,
    diffDays,
    addDays,
    endOfDayTs,
    formatShortDate,
    formatTodayHeading,
    showToast
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.util;
  }
})(typeof window !== 'undefined' ? window : globalThis);
