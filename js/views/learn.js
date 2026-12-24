(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  BM.views.learn = function renderLearn(container, params) {
    const state = {
      module: params.get('module') || 'all',
      type: params.get('type') || 'all',
      status: params.get('status') || 'all',
      q: params.get('q') || ''
    };

    const allItems = BM.util.getAllItems();
    const modules = BM.data.modules;

    function statusLabel(st) {
      if (st === 'mastered') return '已掌握';
      if (st === 'learning') return '学习中';
      return '未开始';
    }

    function matches(item) {
      if (state.module !== 'all' && item.module !== state.module) return false;
      if (state.type === 'app') {
        if (item.subtype !== 'app') return false;
      } else if (state.type === 'principle') {
        if (item.type !== 'principle' || item.subtype === 'app') return false;
      } else if (state.type !== 'all' && item.type !== state.type) {
        return false;
      }
      const st = BM.store.getItemStatus(item.id);
      if (state.status === 'fav' && !BM.store.isFavorite(item.id)) return false;
      if (state.status !== 'all' && state.status !== 'fav' && st !== state.status) return false;
      if (state.q.trim()) {
        const q = state.q.trim().toLowerCase();
        const hay = [
          item.title,
          item.page || '',
          item.def ? BM.util.stripBrackets(item.def) : '',
          item.content || '',
          (item.points || []).join(' '),
          BM.util.getModule(item.module).name
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }

    function renderCard(item) {
      const st = BM.store.getItemStatus(item.id);
      const fav = BM.store.isFavorite(item.id);
      const excerpt = item.def
        ? BM.util.stripBrackets(item.def)
        : (item.points ? item.points.join('；') : (item.content || ''));
      const thumbHtml = item.img
        ? '<div class="learn-card-thumb" aria-hidden="true">' + BM.svgs.get(item.img, item.imgCaption) + '</div>'
        : '<div class="learn-card-thumb no-img">无图 · 纯文字要点</div>';

      return (
        '<a class="learn-card" href="#/item/' + item.id + '">' +
          '<div class="learn-card-top">' +
            '<span class="learn-card-title">' +
              BM.util.escapeHtml(item.title) +
              (fav ? ' <span title="已收藏" style="color:var(--accent)">★</span>' : '') +
            '</span>' +
            '<span class="status-dot ' + st + '" title="' + statusLabel(st) + '"></span>' +
          '</div>' +
          thumbHtml +
          '<div class="learn-card-excerpt">' + BM.util.escapeHtml(excerpt) + '</div>' +
          '<div class="learn-card-meta">' +
            (item.subtype === 'app'
              ? '<span class="badge badge-supp">🔥 压轴应用大题</span>'
              : '<span class="badge badge-neutral">' + BM.util.typeLabel(item) + '</span>') +
            (item.page ? '<span class="badge badge-page">' + BM.util.escapeHtml(item.page) + '</span>' : '') +
            (item.flag === 'x' ? '<span class="badge badge-danger">⚠ 笔记标记存疑</span>' : '') +
            (item.verify && item.flag !== 'x' ? '<span class="badge badge-warn">待核对</span>' : '') +
          '</div>' +
        '</a>'
      );
    }

    function paint() {
      const filtered = allItems.filter(matches);
      const modGroups = modules
        .map((mod) => ({
          mod,
          items: filtered.filter((it) => it.module === mod.id)
        }))
        .filter((g) => g.items.length > 0);

      const appCount = BM.data.principles.filter((p) => p.subtype === 'app').length;
      const typeCounts = {
        all: allItems.length,
        term: BM.data.terms.length,
        principle: BM.data.principles.length - appCount,
        app: appCount,
        choice: BM.data.choicePoints.length
      };

      container.innerHTML =
        '<div class="page-head">' +
          '<div>' +
            '<h1 class="page-title">知识图鉴</h1>' +
            '<p class="page-sub">按 6 大力学模块浏览全部 ' + allItems.length + ' 条核心考点（点击进入左文右图详情页）</p>' +
          '</div>' +
          '<div style="min-width:220px;flex:0 1 280px">' +
            '<input id="learnSearchInput" type="search" class="search-input" style="padding-left:12px" placeholder="筛选当前列表（术语/页码/关键词）..." value="' + BM.util.escapeHtml(state.q) + '" aria-label="筛选知识图鉴" />' +
          '</div>' +
        '</div>' +

        '<div class="filter-bar" role="group" aria-label="按模块筛选">' +
          '<button type="button" class="pill ' + (state.module === 'all' ? 'active' : '') + '" data-filter-module="all">全部模块</button>' +
          modules.map((m) =>
            '<button type="button" class="pill ' + (state.module === m.id ? 'active' : '') + '" data-filter-module="' + m.id + '">' + BM.util.escapeHtml(m.shortName) + '</button>'
          ).join('') +
        '</div>' +

        '<div class="filter-bar" role="group" aria-label="按题型与状态筛选">' +
          '<button type="button" class="pill ' + (state.type === 'all' ? 'active' : '') + '" data-filter-type="all">全部题型 (' + typeCounts.all + ')</button>' +
          '<button type="button" class="pill ' + (state.type === 'term' ? 'active' : '') + '" data-filter-type="term">名词解释 (' + typeCounts.term + ')</button>' +
          '<button type="button" class="pill ' + (state.type === 'principle' ? 'active' : '') + '" data-filter-type="principle">简答/论述 (' + typeCounts.principle + ')</button>' +
          '<button type="button" class="pill ' + (state.type === 'app' ? 'active' : '') + '" data-filter-type="app">🔥 应用大题 (' + typeCounts.app + ')</button>' +
          '<button type="button" class="pill ' + (state.type === 'choice' ? 'active' : '') + '" data-filter-type="choice">选择考点 (' + typeCounts.choice + ')</button>' +
          '<span style="width:1px;height:20px;background:var(--border);margin:0 4px"></span>' +
          '<select id="learnStatusSelect" class="input-select" style="height:34px;font-size:0.84rem" aria-label="按掌握状态筛选">' +
            '<option value="all"' + (state.status === 'all' ? ' selected' : '') + '>全部状态</option>' +
            '<option value="new"' + (state.status === 'new' ? ' selected' : '') + '>⚪ 未开始</option>' +
            '<option value="learning"' + (state.status === 'learning' ? ' selected' : '') + '>🟠 学习中</option>' +
            '<option value="mastered"' + (state.status === 'mastered' ? ' selected' : '') + '>🟢 已掌握</option>' +
            '<option value="fav"' + (state.status === 'fav' ? ' selected' : '') + '>★ 仅看收藏</option>' +
          '</select>' +
        '</div>' +

        (modGroups.length === 0
          ? '<div class="card empty-state"><strong>没有符合条件的考点</strong><p>尝试切换筛选条件或清空搜索词。</p></div>'
          : modGroups.map((g) =>
              '<section class="module-section">' +
                '<div class="module-section-head">' +
                  '<div class="module-section-title">' +
                    '<span class="badge badge-module" style="background:' + g.mod.color + '">' + BM.util.escapeHtml(g.mod.shortName) + '</span>' +
                    '<span>' + BM.util.escapeHtml(g.mod.name) + '</span>' +
                  '</div>' +
                  '<span class="badge badge-neutral">' + g.items.length + ' 条</span>' +
                '</div>' +
                '<div class="learn-grid">' + g.items.map(renderCard).join('') + '</div>' +
              '</section>'
            ).join(''));

      container.querySelectorAll('[data-filter-module]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.module = btn.getAttribute('data-filter-module');
          paint();
        });
      });
      container.querySelectorAll('[data-filter-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.type = btn.getAttribute('data-filter-type');
          paint();
        });
      });
      const statusSel = container.querySelector('#learnStatusSelect');
      if (statusSel) {
        statusSel.addEventListener('change', () => {
          state.status = statusSel.value;
          paint();
        });
      }
      const searchInput = container.querySelector('#learnSearchInput');
      if (searchInput) {
        searchInput.addEventListener('input', () => {
          state.q = searchInput.value;
          paint();
          const newInput = container.querySelector('#learnSearchInput');
          if (newInput) {
            newInput.focus();
            newInput.setSelectionRange(newInput.value.length, newInput.value.length);
          }
        });
      }
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
