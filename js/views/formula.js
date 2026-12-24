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

      const listHtml = visible.length > 0
        ? '<div class="list-group">' +
            visible.map((f) => {
              const masked = state.maskMode && !state.revealed.has(f.id);
              const exp = state.expanded.has(f.id);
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
                '<div class="list-row clickable" style="flex-direction:column;align-items:stretch;gap:12px" data-fid="' + esc(f.id) + '" role="button" tabindex="0" aria-expanded="' + exp + '">' +
                  '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
                    '<span style="font-size:15px;font-weight:500">' + esc(f.name) + (f.verify ? ' <span class="hint-dot" title="待核对教材原文"></span>' : '') + '</span>' +
                    '<span style="font-size:13px;color:var(--text-3)">' + (exp ? '收起' : '详情') + '</span>' +
                  '</div>' +
                  '<div class="math-display">' + mathHtml + '</div>' +
                  (exp
                    ? '<div style="font-size:14px;color:var(--text-2);display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px solid var(--line)">' +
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
              '<h1 class="t-page">公式速查</h1>' +
              '<p class="page-header-meta">共 ' + formulas.length + ' 条公式 · 点击条目展开符号含义与适用条件</p>' +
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
