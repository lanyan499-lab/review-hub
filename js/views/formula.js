(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.views = APP.views || {};

  APP.views.formula = function renderFormula(container, sid, S) {
    const esc = APP.util.escapeHtml;
    const icon = APP.icons.svg;
    const formulas = S.formulas || [];
    const chapters = (S.manifest && S.manifest.chapters) || [];
    const usedChapters = new Set(formulas.map((f) => f.chapter));

    const state = {
      chapter: 'all',
      maskMode: false,
      revealed: new Set(),
      expanded: new Set()
    };

    function paint() {
      const visible = state.chapter === 'all'
        ? formulas
        : formulas.filter((f) => f.chapter === state.chapter);

      const segOptions = [{ value: 'all', label: '全部 (' + formulas.length + ')' }]
        .concat(chapters.filter((c) => usedChapters.has(c.id)).map((c) => ({ value: c.id, label: c.name })));

      const masteredTotal = formulas.filter((f) => APP.store.isMastered(sid, f.id)).length;

      const listHtml = visible.length > 0
        ? '<div class="formula-wall">' +
            visible.map((f) => {
              const masked = state.maskMode && !state.revealed.has(f.id);
              const exp = state.expanded.has(f.id);
              const ch = S.chapterMap[f.chapter];
              const status = APP.store.getItemStatus(sid, f.id);
              const isMastered = status === 'mastered';
              const mathHtml = masked
                ? APP.util.renderLatex((f.lhsLatex || '') + ' =', (f.plainLhs || '') + ' =', false) +
                  '<span class="formula-mask">点击揭示右侧</span>'
                : APP.util.renderLatex(f.latex, f.plain, false);

              const refs = (f.refIds || [])
                .map((rid) => S.getItem(rid))
                .filter(Boolean)
                .map((it) => '<a href="#/s/' + encodeURIComponent(sid) + '/i/' + encodeURIComponent(it.id) + '" class="btn-text is-active" data-stop-card style="height:28px;padding:0 6px">' + esc(it.title) + '</a>')
                .join('');

              return (
                '<div class="formula-card" data-fid="' + esc(f.id) + '" role="button" tabindex="0" aria-expanded="' + exp + '">' +
                  '<div class="formula-card-head">' +
                    '<div style="min-width:0">' +
                      '<span class="formula-card-title">' + esc(f.name) + (f.important ? ' <span class="tag-important" title="高频重点公式">重点</span>' : '') + (f.verify ? ' <span class="hint-dot" title="待核对教材原文"></span>' : '') + '</span>' +
                      (ch ? '<span class="formula-card-chapter">' + esc(ch.name) + '</span>' : '') +
                    '</div>' +
                    '<div class="formula-card-meta">' +
                      '<button type="button" class="formula-status-btn" data-toggle-master="' + esc(f.id) + '" data-stop-card aria-pressed="' + isMastered + '" title="点击切换已掌握/未学">' +
                        APP.ui.StatusMarker(status) +
                      '</button>' +
                      '<span style="font-size:13px;color:var(--text-3);flex-shrink:0">' + (exp ? '收起' : '详情') + '</span>' +
                    '</div>' +
                  '</div>' +
                  '<div class="math-display">' + mathHtml + '</div>' +
                  (exp
                    ? '<div class="formula-card-detail">' +
                        (f.symbols ? '<div><strong>符号：</strong>' + esc(typeof f.symbols === 'string' ? f.symbols : JSON.stringify(f.symbols)) + '</div>' : '') +
                        (f.units ? '<div><strong>单位：</strong><span class="mono">' + esc(f.units) + '</span></div>' : '') +
                        (f.condition ? '<div><strong>适用条件：</strong>' + esc(f.condition) + '</div>' : '') +
                        (refs ? '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px"><strong>对应考点：</strong>' + refs + '</div>' : '') +
                      '</div>'
                    : '') +
                '</div>'
              );
            }).join('') +
          '</div>'
        : APP.ui.EmptyState('sigma', '当前章节暂无公式');

      container.innerHTML =
        '<div class="view-enter">' +
          '<div class="page-header">' +
            '<div>' +
              '<h1 class="t-page">公式墙</h1>' +
              '<p class="page-header-meta">' + esc(S.manifest.name) + ' · 共 ' + formulas.length + ' 条公式 · 已掌握 ' + masteredTotal + ' · 点击状态标签可切换</p>' +
            '</div>' +
            '<div class="page-header-actions">' +
              (state.maskMode ? '<button type="button" id="resetMaskBtn" class="btn-text">重新遮盖</button>' : '') +
              '<button type="button" id="toggleMaskBtn" class="btn-primary">' +
                icon(state.maskMode ? 'eyeOff' : 'eye', 'icon-sm') +
                '<span>' + (state.maskMode ? '关闭遮盖自测' : '遮盖右侧自测') + '</span>' +
              '</button>' +
            '</div>' +
          '</div>' +

          (segOptions.length > 2
            ? '<div style="margin-top:20px">' + APP.ui.Segmented(segOptions, state.chapter, 'data-fchap') + '</div>'
            : '') +

          '<section class="section" style="margin-top:16px">' + listHtml + '</section>' +
        '</div>';

      container.querySelector('#toggleMaskBtn').addEventListener('click', () => {
        state.maskMode = !state.maskMode;
        state.revealed.clear();
        paint();
      });

      const resetBtn = container.querySelector('#resetMaskBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.revealed.clear();
          paint();
        });
      }

      container.querySelectorAll('[data-fchap]').forEach((b) => {
        b.addEventListener('click', () => {
          state.chapter = b.getAttribute('data-fchap');
          paint();
        });
      });

      container.querySelectorAll('[data-toggle-master]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const fid = btn.getAttribute('data-toggle-master');
          const nowMastered = APP.store.toggleMastered(sid, fid);
          APP.util.showToast(nowMastered ? '已标记为掌握' : '已取消掌握');
          paint();
        });
      });

      container.querySelectorAll('[data-fid]').forEach((row) => {
        const fid = row.getAttribute('data-fid');
        const toggle = () => {
          if (state.maskMode && !state.revealed.has(fid)) state.revealed.add(fid);
          else if (state.expanded.has(fid)) state.expanded.delete(fid);
          else state.expanded.add(fid);
          paint();
        };
        row.addEventListener('click', (e) => {
          if (e.target.closest('[data-stop-card]')) return;
          toggle();
        });
        row.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
        });
      });
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
