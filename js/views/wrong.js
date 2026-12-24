(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.views = APP.views || {};

  APP.views.wrong = function renderWrong(container, sid, S, params) {
    const esc = APP.util.escapeHtml;
    const icon = APP.icons.svg;
    let tab = (params && params.get('tab')) || 'wrong';

    function paint() {
      const wrongs = APP.store.getWrongList(sid);
      const favIds = APP.store.getFavorites(sid);
      const favItems = favIds.map((id) => S.getItem(id)).filter(Boolean);

      let bodyHtml = '';
      if (tab === 'wrong') {
        if (wrongs.length === 0) {
          bodyHtml = '<div class="list-group">' +
            APP.ui.EmptyState('check', '错题本目前为空。答错的题目与闪卡忘记 ≥ 2 次的卡片会自动收录，连对 3 次自动移出。') +
          '</div>';
        } else {
          bodyHtml =
            '<div class="list-group">' +
              wrongs.map((w) => {
                const targetItem = S.getItem(w.refId);
                const href = targetItem
                  ? '#/s/' + encodeURIComponent(sid) + '/i/' + encodeURIComponent(targetItem.id)
                  : '#/s/' + encodeURIComponent(sid);
                return (
                  '<div class="list-row">' +
                    '<div class="list-row-main">' +
                      '<a href="' + href + '" class="list-row-title">' + esc(w.title || w.prompt) + '</a>' +
                      '<span class="list-row-sub">错 ' + (w.wrongCount || 1) + ' 次 · 消错进度 ' + (w.streakCorrect || 0) + '/3' + (w.answerText ? ' · ' + esc(w.answerText) : '') + '</span>' +
                    '</div>' +
                    '<div class="list-row-right">' +
                      '<button type="button" class="btn-text" data-rm-wrong="' + esc(w.key) + '">移出</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>';
        }
      } else {
        if (favItems.length === 0) {
          bodyHtml = '<div class="list-group">' +
            APP.ui.EmptyState('star', '暂无收藏知识点。在知识点详情或闪卡中点击星标即可收藏。') +
          '</div>';
        } else {
          bodyHtml =
            '<div class="list-group">' +
              favItems.map((it) => {
                const ch = S.chapterMap[it.chapter];
                return (
                  '<div class="list-row">' +
                    '<div class="list-row-main">' +
                      '<a href="#/s/' + encodeURIComponent(sid) + '/i/' + encodeURIComponent(it.id) + '" class="list-row-title">' + esc(it.title || it.name) + '</a>' +
                      '<span class="list-row-sub">' + esc((ch ? ch.name + ' · ' : '') + APP.util.typeLabel(it)) + '</span>' +
                    '</div>' +
                    '<div class="list-row-right">' +
                      '<button type="button" class="btn-text" data-unfav="' + esc(it.id) + '">取消收藏</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>';
        }
      }

      const primaryActionHtml = tab === 'wrong' && wrongs.length > 0
        ? '<a href="#/s/' + encodeURIComponent(sid) + '/session?scope=all&mode=wrong" class="btn-primary btn-primary-desktop">' + icon('play', 'icon-sm') + '<span>专项重练</span></a>'
        : '';

      container.innerHTML =
        '<div class="view-enter">' +
          '<div class="page-header">' +
            '<div>' +
              '<h1 class="t-page">错题与收藏</h1>' +
              '<p class="page-header-meta">' + esc(S.manifest.name) + ' · 错题连对 3 次自动移出</p>' +
            '</div>' +
            '<div class="page-header-actions">' + primaryActionHtml + '</div>' +
          '</div>' +

          '<div style="margin-top:20px">' +
            APP.ui.Segmented([
              { value: 'wrong', label: '错题本 (' + wrongs.length + ')' },
              { value: 'fav', label: '我的收藏 (' + favItems.length + ')' }
            ], tab, 'data-wtab') +
          '</div>' +

          '<section class="section" style="margin-top:16px">' + bodyHtml + '</section>' +
        '</div>';

      if (tab === 'wrong' && wrongs.length > 0) {
        APP.ui.setMobilePrimaryDock('<a href="#/s/' + encodeURIComponent(sid) + '/session?scope=all&mode=wrong" class="btn-primary">专项重练错题</a>');
      } else {
        APP.ui.setMobilePrimaryDock('');
      }

      container.querySelectorAll('[data-wtab]').forEach((b) => {
        b.addEventListener('click', () => {
          tab = b.getAttribute('data-wtab');
          paint();
        });
      });

      container.querySelectorAll('[data-rm-wrong]').forEach((b) => {
        b.addEventListener('click', () => {
          APP.store.removeWrong(sid, b.getAttribute('data-rm-wrong'));
          APP.util.showToast('已移出错题本');
          paint();
        });
      });

      container.querySelectorAll('[data-unfav]').forEach((b) => {
        b.addEventListener('click', () => {
          APP.store.toggleFavorite(sid, b.getAttribute('data-unfav'));
          APP.util.showToast('已取消收藏');
          paint();
        });
      });
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
