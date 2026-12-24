(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  BM.views.formula = function renderFormula(container) {
    const formulas = BM.data.formulas || [];
    const modules = BM.data.modules || [];

    const state = {
      module: 'all',
      maskMode: false,
      revealedIds: new Set(),
      expandedIds: new Set()
    };

    function paint() {
      const list = state.module === 'all'
        ? formulas
        : formulas.filter((f) => f.module === state.module);

      const usedModIds = new Set(formulas.map((f) => f.module));

      container.innerHTML =
        '<div class="page-head">' +
          '<div>' +
            '<h1 class="page-title">公式墙（共 ' + formulas.length + ' 条）</h1>' +
            '<p class="page-sub">点击卡片展开符号含义、单位与适用条件 · 开启“遮盖模式”隐藏公式右侧自测</p>' +
          '</div>' +
          '<div class="btn-group">' +
            '<button type="button" id="toggleMaskBtn" class="btn ' + (state.maskMode ? 'btn-accent' : 'btn-soft') + '" aria-pressed="' + state.maskMode + '">' +
              (state.maskMode ? '🙈 遮盖模式：开启中' : '👁 开启遮盖自测模式') +
            '</button>' +
            (state.maskMode
              ? '<button type="button" id="resetMaskBtn" class="btn btn-sm">全部重新遮盖</button>'
              : '') +
          '</div>' +
        '</div>' +

        '<div class="filter-bar">' +
          '<button type="button" class="pill ' + (state.module === 'all' ? 'active' : '') + '" data-fmod="all">全部公式 (' + formulas.length + ')</button>' +
          modules.filter((m) => usedModIds.has(m.id)).map((m) =>
            '<button type="button" class="pill ' + (state.module === m.id ? 'active' : '') + '" data-fmod="' + m.id + '">' + BM.util.escapeHtml(m.shortName) + '</button>'
          ).join('') +
        '</div>' +

        '<div class="formula-grid">' +
          list.map((f) => {
            const mod = BM.util.getModule(f.module);
            const masked = state.maskMode && !state.revealedIds.has(f.id);
            const expanded = state.expandedIds.has(f.id);

            let mathHtml = '';
            if (masked) {
              mathHtml =
                BM.util.renderLatex(f.lhsLatex + ' =', f.plainLhs + ' =', false) +
                '<span class="formula-mask">点击揭示右侧</span>';
            } else {
              mathHtml = BM.util.renderLatex(f.latex, f.plain, false);
            }

            const refLinks = (f.refIds || [])
              .map((rid) => BM.util.getItemById(rid))
              .filter(Boolean)
              .map((it) => '<a href="#/item/' + it.id + '" class="badge badge-page" data-stop-card>' + BM.util.escapeHtml(it.title) + ' →</a>')
              .join(' ');

            return (
              '<article class="card card-interactive formula-card" data-fid="' + f.id + '" tabindex="0" role="button" aria-expanded="' + expanded + '">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
                  '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
                    '<span class="badge badge-module" style="background:' + mod.color + '">' + BM.util.escapeHtml(mod.shortName) + '</span>' +
                    '<strong>' + BM.util.escapeHtml(f.name) + '</strong>' +
                    (f.verify ? '<span class="badge badge-warn">待核对</span>' : '') +
                  '</div>' +
                  '<span style="font-size:0.78rem;color:var(--text-muted)">' + (expanded ? '收起 ▲' : '详情 ▼') + '</span>' +
                '</div>' +

                '<div class="formula-math-box">' + mathHtml + '</div>' +

                (expanded
                  ? '<div style="font-size:0.86rem;display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px solid var(--border)">' +
                      '<div><strong>符号含义：</strong>' + BM.util.escapeHtml(f.symbols) + '</div>' +
                      '<div><strong>常用单位：</strong><span class="mono">' + BM.util.escapeHtml(f.units) + '</span></div>' +
                      '<div><strong>适用条件：</strong>' + BM.util.escapeHtml(f.condition) + '</div>' +
                      (refLinks ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;align-items:center"><strong>对应考点：</strong>' + refLinks + '</div>' : '') +
                    '</div>'
                  : '') +
              '</article>'
            );
          }).join('') +
        '</div>';

      const maskBtn = container.querySelector('#toggleMaskBtn');
      if (maskBtn) {
        maskBtn.addEventListener('click', () => {
          state.maskMode = !state.maskMode;
          state.revealedIds.clear();
          paint();
        });
      }

      const resetBtn = container.querySelector('#resetMaskBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.revealedIds.clear();
          paint();
        });
      }

      container.querySelectorAll('[data-fmod]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.module = btn.getAttribute('data-fmod');
          paint();
        });
      });

      container.querySelectorAll('.formula-card').forEach((card) => {
        const fid = card.getAttribute('data-fid');
        const toggleCard = () => {
          if (state.maskMode && !state.revealedIds.has(fid)) {
            state.revealedIds.add(fid);
          } else if (state.expandedIds.has(fid)) {
            state.expandedIds.delete(fid);
          } else {
            state.expandedIds.add(fid);
          }
          paint();
        };
        card.addEventListener('click', (e) => {
          if (e.target.closest('[data-stop-card]')) return;
          toggleCard();
        });
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleCard();
          }
        });
      });
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
