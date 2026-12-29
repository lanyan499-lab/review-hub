(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});

  function esc(s) {
    return APP.util.escapeHtml(s);
  }

  function icon(name, cls) {
    return APP.icons ? APP.icons.svg(name, cls) : '';
  }

  // ---------- 1. Breadcrumb ----------
  function renderBreadcrumb(items) {
    if (!items || items.length === 0) return '';
    return items.map((it, idx) => {
      const isLast = idx === items.length - 1;
      const isMid = idx > 0 && idx < items.length - 1 && items.length >= 3;
      const sep = idx > 0 ? '<span class="breadcrumb-sep" aria-hidden="true">/</span>' : '';
      if (isLast) {
        return sep + '<span class="breadcrumb-current">' + esc(it.label) + '</span>';
      }
      if (isMid) {
        return (
          sep +
          '<a class="breadcrumb-link breadcrumb-mid" href="' + esc(it.href) + '">' + esc(it.label) + '</a>' +
          '<span class="breadcrumb-ellipsis" aria-hidden="true">…</span>'
        );
      }
      return sep + '<a class="breadcrumb-link" href="' + esc(it.href) + '">' + esc(it.label) + '</a>';
    }).join('');
  }

  // ---------- 2. ProgressBar ----------
  function ProgressBar(pct, color) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct || 0)));
    const style = 'width:' + clamped + '%' + (color ? ';background:' + color : '');
    return '<div class="progress-bar" role="progressbar" aria-valuenow="' + clamped + '" aria-valuemin="0" aria-valuemax="100">' +
      '<div class="progress-bar-fill" style="' + style + '"></div>' +
    '</div>';
  }

  // ---------- 3. PlanDots (14 圆点计划进度条) ----------
  function PlanDots(totalDays, currentDay, cramStartDay, isCramActive) {
    const total = Math.max(1, Math.min(20, totalDays || 14));
    const dots = [];
    for (let d = 1; d <= total; d++) {
      const classes = ['plan-dot'];
      if (isCramActive || (cramStartDay && d >= cramStartDay)) classes.push('cram');
      if (currentDay && d < currentDay) classes.push('past');
      else if (currentDay && d === currentDay) classes.push('today');
      dots.push('<span class="' + classes.join(' ') + '" title="第 ' + d + ' 天"></span>');
    }
    return '<div class="plan-dots" aria-label="复习计划进度">' + dots.join('') + '</div>';
  }

  // ---------- 4. Segmented ----------
  function Segmented(options, activeValue, dataAttr) {
    const attr = dataAttr || 'data-seg';
    return (
      '<div class="segmented" role="tablist">' +
        options.map((opt) =>
          '<button type="button" role="tab" class="segmented-item' + (opt.value === activeValue ? ' active' : '') + '" ' +
            'aria-selected="' + (opt.value === activeValue) + '" ' +
            attr + '="' + esc(opt.value) + '">' +
            esc(opt.label) +
          '</button>'
        ).join('') +
      '</div>'
    );
  }

  // ---------- 5. ListRow ----------
  function ListRow(opts) {
    const tag = opts.href ? 'a' : (opts.onClickAttr ? 'button' : 'div');
    const hrefAttr = opts.href ? ' href="' + esc(opts.href) + '"' : '';
    const btnAttr = tag === 'button' ? ' type="button" ' + opts.onClickAttr : '';
    const clickable = (opts.href || opts.onClickAttr || opts.clickable) ? ' clickable' : '';
    const accentCls = opts.accentColor ? ' has-accent-bar' : '';
    const barHtml = opts.accentColor
      ? '<span class="list-row-bar" style="background:' + esc(opts.accentColor) + '"></span>'
      : '';
    const badgeHtml = opts.badgeText
      ? '<span class="tag-important"' + (opts.badgeTitle ? ' title="' + esc(opts.badgeTitle) + '"' : '') + '>' + esc(opts.badgeText) + '</span>'
      : '';
    const hintHtml = opts.hintTooltip
      ? '<span class="hint-dot" title="' + esc(opts.hintTooltip) + '" aria-label="' + esc(opts.hintTooltip) + '"></span>'
      : '';
    const subHtml = opts.subtitle
      ? '<span class="list-row-sub">' + esc(opts.subtitle) + '</span>'
      : '';
    const chevronHtml = opts.chevron !== false && (opts.href || opts.onClickAttr)
      ? '<span class="list-row-chevron">' + icon('chevronRight', 'icon-sm') + '</span>'
      : '';

    return (
      '<' + tag + ' class="list-row' + clickable + accentCls + '"' + hrefAttr + btnAttr + '>' +
        barHtml +
        '<div class="list-row-main">' +
          '<span class="list-row-title">' +
            '<span class="list-row-title-text">' + esc(opts.title) + '</span>' +
            badgeHtml +
            hintHtml +
          '</span>' +
          subHtml +
        '</div>' +
        '<div class="list-row-right">' +
          (opts.rightHtml || '') +
          chevronHtml +
        '</div>' +
      '</' + tag + '>'
    );
  }

  // ---------- 6. PrimaryButton ----------
  function PrimaryButton(label, attrs) {
    return '<button type="button" class="btn-primary" ' + (attrs || '') + '>' + esc(label) + '</button>';
  }

  // ---------- 7. EmptyState ----------
  function EmptyState(iconName, message, actionHtml) {
    return (
      '<div class="empty-state">' +
        icon(iconName || 'book', 'icon-lg') +
        '<p>' + esc(message) + '</p>' +
        (actionHtml || '') +
      '</div>'
    );
  }

  // ---------- 8. StatusMarker ----------
  function StatusMarker(status) {
    const labels = { mastered: '已掌握', learning: '学习中', new: '未学' };
    return (
      '<span class="status-mark">' +
        '<span class="status-dot ' + esc(status) + '"></span>' +
        '<span>' + (labels[status] || '未学') + '</span>' +
      '</span>'
    );
  }

  // ---------- 8b. DataTable（表格题原题表格渲染） ----------
  function renderItemTable(table) {
    if (!table || !Array.isArray(table.headers) || !Array.isArray(table.rows)) return '';
    return (
      '<div class="detail-table-wrap">' +
        '<table class="detail-table">' +
          '<thead><tr>' +
            table.headers.map((h) => '<th>' + esc(h) + '</th>').join('') +
          '</tr></thead>' +
          '<tbody>' +
            table.rows.map((row) =>
              '<tr>' + row.map((cell) => '<td class="tabular">' + esc(cell) + '</td>').join('') + '</tr>'
            ).join('') +
          '</tbody>' +
        '</table>' +
      '</div>'
    );
  }

  // ---------- 9. 手机端底部固定主按钮栏 ----------
  function setMobilePrimaryDock(html, onBind) {
    if (typeof document === 'undefined') return;
    const dock = document.getElementById('mobilePrimaryDock');
    if (!dock) return;
    if (!html) {
      dock.innerHTML = '';
      dock.hidden = true;
      return;
    }
    dock.innerHTML = html;
    dock.hidden = false;
    if (typeof onBind === 'function') onBind(dock);
  }

  // ---------- 10. BottomSheet：统一“开始复习”弹出面板 ----------
  function closeBottomSheet() {
    if (typeof document === 'undefined') return;
    const rootEl = document.getElementById('sheetRoot');
    if (!rootEl) return;
    rootEl.hidden = true;
    rootEl.innerHTML = '';
  }

  function openStartReviewSheet(opts) {
    if (typeof document === 'undefined') return;
    const rootEl = document.getElementById('sheetRoot');
    if (!rootEl) return;

    const sid = opts.sid;
    const S = APP.loader.getSubject(sid);
    if (!S) return;

    const initialScope = opts.scope || 'all';
    const isChapterLevel = initialScope !== 'all';
    const chapterObj = isChapterLevel ? S.chapterMap[initialScope] : null;
    const planState = APP.plan.getSubjectPlan(sid, S);
    const isCram = planState.isCram;

    const state = {
      scope: initialScope,
      mode: isCram ? 'cram' : 'plan',
      clozeLevel: 'medium'
    };

    function scopeCount(sc) {
      return sc === 'all' ? S.allItems.length : S.getChapterItems(sc).length;
    }

    function scopeHasCalc(sc) {
      if (!S.manifest || !S.manifest.hasCalc) return false;
      if (sc === 'all') return S.calc.length > 0;
      return S.calc.some((k) => k.chapter === sc);
    }

    function paint() {
      const hasCalc = scopeHasCalc(state.scope);
      const isWholeSubject = state.scope === 'all';
      const todayTask = APP.plan.getDailySubjectPlan(sid, S);
      const planEst = todayTask && todayTask.estimatedSeconds > 0
        ? '约 ' + APP.util.formatMinutes(todayTask.estimatedSeconds) + ' · 推荐'
        : '到期闪卡 + 挖空 + 小测';

      const modes = [];
      if (isCram) {
        modes.push({ id: 'cram', label: '考前突击（极速闪卡 + 速览 + 快测）', meta: '突击推荐' });
      }
      modes.push({ id: 'plan', label: '今日计划', meta: planEst });
      modes.push({ id: 'cards', label: '闪卡背诵', meta: '' });
      modes.push({ id: 'cloze', label: '挖空默写', meta: '易 / 中 / 难', hasLevels: true });
      modes.push({ id: 'quiz', label: '小测验', meta: '10 题' });
      const scopeShortCount = state.scope === 'all'
        ? (S.principles || []).length
        : (S.principles || []).filter((p) => p.chapter === state.scope).length;
      if (scopeShortCount > 0) {
        modes.push({ id: 'short', label: '简答分步练', meta: scopeShortCount + ' 题' });
      }
      if (hasCalc) {
        modes.push({ id: 'calc', label: '计算训练', meta: '' });
      }
      if (isWholeSubject) {
        const bp = (S.manifest && S.manifest.examBlueprint) || { term: 10, choice: 10, short: 5, calc: 0 };
        const totalMock = (bp.term || 0) + (bp.choice || 0) + (bp.short || 0) + (S.manifest && S.manifest.hasCalc ? (bp.calc || 0) : 0);
        modes.push({ id: 'mock', label: '仿真卷', meta: totalMock + ' 题' });
      }

      if (!modes.some((m) => m.id === state.mode)) {
        state.mode = 'plan';
      }

      const scopeOptions = [
        ...(chapterObj ? [{ value: chapterObj.id, label: chapterObj.name + '（' + scopeCount(chapterObj.id) + ' 个知识点）' }] : []),
        { value: 'all', label: '整科：' + S.manifest.name + '（' + scopeCount('all') + ' 个知识点）' }
      ];

      rootEl.innerHTML =
        '<div class="sheet-backdrop" data-close-sheet></div>' +
        '<div class="sheet-panel" id="sheetPanel">' +
          '<div class="sheet-handle" aria-hidden="true"></div>' +
          '<div class="sheet-scope-row">' +
            '<span style="font-size:14px;color:var(--text-2);flex-shrink:0">复习范围</span>' +
            '<select id="sheetScopeSelect" class="select-input" style="flex:1;min-width:0" aria-label="选择复习范围">' +
              scopeOptions.map((o) =>
                '<option value="' + esc(o.value) + '"' + (o.value === state.scope ? ' selected' : '') + '>' + esc(o.label) + '</option>'
              ).join('') +
            '</select>' +
          '</div>' +

          '<div class="sheet-mode-list" role="radiogroup" aria-label="选择复习方式">' +
            modes.map((m) => {
              const selected = m.id === state.mode;
              const subHtml = m.hasLevels && selected
                ? '<div class="sheet-sub-opts">' +
                    Segmented([
                      { value: 'easy', label: '易' },
                      { value: 'medium', label: '中' },
                      { value: 'hard', label: '难' }
                    ], state.clozeLevel, 'data-sheet-level') +
                  '</div>'
                : '';
              return (
                '<div class="sheet-mode-row' + (selected ? ' selected' : '') + '" role="radio" tabindex="0" aria-checked="' + selected + '" data-sheet-mode="' + m.id + '">' +
                  '<span class="sheet-mode-left">' +
                    '<span class="sheet-radio" aria-hidden="true"></span>' +
                    '<span>' + esc(m.label) + '</span>' +
                  '</span>' +
                  '<span style="font-size:13px;color:var(--text-3)">' + esc(m.meta) + '</span>' +
                '</div>' +
                subHtml
              );
            }).join('') +
          '</div>' +

          '<button type="button" id="sheetStartBtn" class="btn-primary" style="width:100%">开始</button>' +
        '</div>';

      rootEl.hidden = false;

      rootEl.querySelectorAll('[data-close-sheet]').forEach((el) => {
        el.addEventListener('click', closeBottomSheet);
      });

      const scopeSel = rootEl.querySelector('#sheetScopeSelect');
      if (scopeSel) {
        scopeSel.addEventListener('change', () => {
          state.scope = scopeSel.value;
          paint();
        });
      }

      rootEl.querySelectorAll('[data-sheet-mode]').forEach((row) => {
        const pick = () => {
          state.mode = row.getAttribute('data-sheet-mode');
          paint();
        };
        row.addEventListener('click', pick);
        row.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pick();
          }
        });
      });

      rootEl.querySelectorAll('[data-sheet-level]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          state.clozeLevel = btn.getAttribute('data-sheet-level');
          paint();
        });
      });

      const startBtn = rootEl.querySelector('#sheetStartBtn');
      if (startBtn) {
        startBtn.addEventListener('click', () => {
          const qs = new URLSearchParams();
          qs.set('scope', state.scope);
          qs.set('mode', state.mode);
          if (state.mode === 'cloze') qs.set('level', state.clozeLevel);
          closeBottomSheet();
          APP.router.navigate('#/s/' + encodeURIComponent(sid) + '/session?' + qs.toString());
        });
      }

      // 下滑关闭面板（手机端）
      const panel = rootEl.querySelector('#sheetPanel');
      if (panel) {
        let sy = 0;
        panel.addEventListener('touchstart', (e) => {
          if (e.touches.length === 1 && panel.scrollTop === 0) sy = e.touches[0].clientY;
        }, { passive: true });
        panel.addEventListener('touchend', (e) => {
          if (sy && e.changedTouches.length && e.changedTouches[0].clientY - sy > 80) {
            closeBottomSheet();
          }
          sy = 0;
        }, { passive: true });
      }
    }

    paint();
  }

  // ---------- 11. 开发态组件演示页（#/__ui） ----------
  function renderDevGallery(container) {
    let segVal = 'all';
    const paint = () => {
      container.innerHTML =
        '<div class="view-enter">' +
          '<div class="page-header">' +
            '<div><h1 class="t-page">组件规范演示（#/__ui）</h1><p class="page-header-meta">设计系统组件库 · 明暗双色验收</p></div>' +
            '<div class="page-header-actions">' + PrimaryButton('唯一主按钮', 'id="uiDemoBtn"') + '</div>' +
          '</div>' +

          '<section class="section"><h2 class="t-section">PlanDots &amp; ProgressBar</h2>' +
            '<div class="plan-strip">' +
              '<div class="plan-dots-row">' + PlanDots(14, 6, 13, false) + '<span class="plan-summary">第 6 天 · 巩固期</span></div>' +
              '<div class="plan-dots-row">' + PlanDots(14, 13, 13, true) + '<span class="tag-cram">突击中</span></div>' +
              ProgressBar(62) +
            '</div>' +
          '</section>' +

          '<section class="section"><h2 class="t-section">Segmented</h2>' +
            '<div style="margin-top:12px">' + Segmented([
              { value: 'all', label: '全部' },
              { value: 'term', label: '名词解释' },
              { value: 'principle', label: '简答' },
              { value: 'formula', label: '公式' }
            ], segVal) + '</div>' +
          '</section>' +

          '<section class="section"><h2 class="t-section">ListRow</h2>' +
            '<div class="list-group" style="margin-top:12px">' +
              ListRow({ title: '骨杠杆分类', subtitle: '第一类平衡 · 第二类省力 · 第三类速度', href: '#/__ui', rightHtml: '<span class="mono">P56</span>' + StatusMarker('mastered') }) +
              ListRow({ title: '肌力矩', hintTooltip: '待核对教材 P54', href: '#/__ui', rightHtml: '<span class="mono">P54</span>' + StatusMarker('learning') }) +
              ListRow({ title: '运动生物力学', subtitle: '第 6/14 天 · 巩固期', accentColor: '#2563eb', href: '#/__ui', rightHtml: '<span>25 分钟</span>' }) +
            '</div>' +
          '</section>' +

          '<section class="section"><h2 class="t-section">Icons（全部线性 SVG）</h2>' +
            '<div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;padding:16px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius)">' +
              APP.icons.names.map((n) => '<span title="' + n + '" style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--text-2)">' + icon(n) + n + '</span>').join('') +
            '</div>' +
          '</section>' +

          '<section class="section"><h2 class="t-section">EmptyState</h2>' +
            EmptyState('book', '当前没有待处理内容', '<button type="button" class="btn-text">返回总览</button>') +
          '</section>' +
        '</div>';

      container.querySelectorAll('[data-seg]').forEach((b) => {
        b.addEventListener('click', () => { segVal = b.getAttribute('data-seg'); paint(); });
      });
    };
    paint();
  }

  APP.ui = {
    renderBreadcrumb,
    ProgressBar,
    PlanDots,
    Segmented,
    ListRow,
    PrimaryButton,
    EmptyState,
    StatusMarker,
    renderItemTable,
    setMobilePrimaryDock,
    openStartReviewSheet,
    closeBottomSheet,
    renderDevGallery
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.ui;
  }
})(typeof window !== 'undefined' ? window : globalThis);
