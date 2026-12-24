(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  BM.views.wrong = function renderWrong(container, params) {
    const state = {
      tab: params.get('tab') || 'wrong' // 'wrong' | 'fav'
    };

    function kindLabel(kind) {
      const m = {
        card: '闪卡忘记',
        cloze: '挖空/默写',
        choice: '单选题',
        tf: '判断题',
        fill: '填空题',
        short: '简答自评',
        calc: '应用计算'
      };
      return m[kind] || '错题';
    }

    function paint() {
      const wrongs = BM.store.getWrongList();
      const favIds = BM.store.getFavorites();
      const favItems = favIds.map((id) => BM.util.getItemById(id)).filter(Boolean);

      let bodyHtml = '';
      if (state.tab === 'wrong') {
        if (wrongs.length === 0) {
          bodyHtml =
            '<div class="card empty-state">' +
              '<strong>✨ 错题本目前为空！</strong>' +
              '<p style="margin-bottom:14px">在自测、挖空、计算中答错，或闪卡评“忘记”≥2 次的条目会自动收录到这里；连续答对 3 次后自动移出。</p>' +
              '<a href="#/quiz?mode=mock" class="btn btn-primary">去做一套仿真卷检验</a>' +
            '</div>';
        } else {
          bodyHtml =
            '<div class="btn-group" style="margin-bottom:14px">' +
              '<a href="#/quiz?mode=wrong" class="btn btn-accent">⚡ 一键生成错题专项测验（' + wrongs.length + ' 题）</a>' +
              '<a href="#/cards?scope=wrong" class="btn btn-soft">🃏 错题名词闪卡重背</a>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:10px">' +
              wrongs.map((w) => {
                const mod = BM.util.getModule(w.module);
                const link = w.kind === 'calc'
                  ? '#/calc'
                  : (BM.util.getItemById(w.refId) ? '#/item/' + w.refId : '#/learn');
                const dots = [0, 1, 2].map((i) =>
                  '<span class="status-dot ' + (i < (w.streakCorrect || 0) ? 'mastered' : 'new') + '"></span>'
                ).join(' ');
                return (
                  '<div class="card">' +
                    '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">' +
                      '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
                        '<span class="badge badge-module" style="background:' + mod.color + '">' + BM.util.escapeHtml(mod.shortName) + '</span>' +
                        '<span class="badge badge-danger">' + kindLabel(w.kind) + ' · 错 ' + w.wrongCount + ' 次</span>' +
                        '<span class="badge badge-neutral" title="连续答对 3 次自动移出">消错进度 ' + dots + ' (' + (w.streakCorrect || 0) + '/3)</span>' +
                      '</div>' +
                      '<div class="btn-group">' +
                        '<a href="' + link + '" class="btn btn-sm">查看考点</a>' +
                        '<button type="button" class="btn btn-sm" data-remove-wrong="' + BM.util.escapeHtml(w.key) + '">手动移出</button>' +
                      '</div>' +
                    '</div>' +
                    '<div style="font-weight:700;margin-bottom:4px">' + BM.util.escapeHtml(w.prompt || w.title) + '</div>' +
                    (w.answerText
                      ? '<div style="font-size:0.88rem;color:var(--text-secondary)">参考答案：' + BM.util.escapeHtml(w.answerText) + '</div>'
                      : '') +
                  '</div>'
                );
              }).join('') +
            '</div>';
        }
      } else {
        if (favItems.length === 0) {
          bodyHtml =
            '<div class="card empty-state">' +
              '<strong>暂无收藏考点</strong>' +
              '<p style="margin-bottom:14px">在考点详情页或闪卡页面点击“⭐收藏”，可把重难点整理到这里集中突破。</p>' +
              '<a href="#/learn" class="btn btn-primary">浏览知识图鉴</a>' +
            '</div>';
        } else {
          bodyHtml =
            '<div class="btn-group" style="margin-bottom:14px">' +
              '<a href="#/cards?scope=fav" class="btn btn-primary">🃏 仅背收藏闪卡</a>' +
            '</div>' +
            '<div class="learn-grid">' +
              favItems.map((item) => {
                const mod = BM.util.getModule(item.module);
                return (
                  '<div class="card" style="display:flex;flex-direction:column;gap:8px">' +
                    '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
                      '<span class="badge badge-module" style="background:' + mod.color + '">' + BM.util.escapeHtml(mod.shortName) + '</span>' +
                      (item.page ? '<span class="badge badge-page">' + BM.util.escapeHtml(item.page) + '</span>' : '') +
                    '</div>' +
                    '<a href="#/item/' + item.id + '" style="font-weight:700;color:var(--text)">' + BM.util.escapeHtml(item.title) + '</a>' +
                    '<div class="learn-card-excerpt">' + BM.util.escapeHtml(item.def ? BM.util.stripBrackets(item.def) : (item.points ? item.points[0] : item.content || '')) + '</div>' +
                    '<div class="btn-group" style="margin-top:auto">' +
                      '<a href="#/item/' + item.id + '" class="btn btn-sm btn-soft">查看详情</a>' +
                      '<button type="button" class="btn btn-sm" data-unfav="' + item.id + '">取消收藏</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>';
        }
      }

      container.innerHTML =
        '<div class="page-head">' +
          '<div>' +
            '<h1 class="page-title">错题本与收藏</h1>' +
            '<p class="page-sub">错题答对 3 次自动移出 · 支持一键生成专项测验</p>' +
          '</div>' +
        '</div>' +

        '<div class="filter-bar">' +
          '<button type="button" class="pill ' + (state.tab === 'wrong' ? 'active' : '') + '" data-tab="wrong">错题本（' + wrongs.length + '）</button>' +
          '<button type="button" class="pill ' + (state.tab === 'fav' ? 'active' : '') + '" data-tab="fav">我的收藏（' + favItems.length + '）</button>' +
        '</div>' +

        bodyHtml;

      container.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.tab = btn.getAttribute('data-tab');
          paint();
        });
      });
      container.querySelectorAll('[data-remove-wrong]').forEach((btn) => {
        btn.addEventListener('click', () => {
          BM.store.removeWrong(btn.getAttribute('data-remove-wrong'));
          BM.util.showToast('已移出错题本');
          paint();
        });
      });
      container.querySelectorAll('[data-unfav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          BM.store.toggleFavorite(btn.getAttribute('data-unfav'));
          BM.util.showToast('已取消收藏');
          paint();
        });
      });
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
