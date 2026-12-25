(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.views = APP.views || {};

  APP.views.chapter = function renderChapter(container, sid, cid, S) {
    const esc = APP.util.escapeHtml;
    const ch = S.chapterMap[cid];
    if (!ch) {
      container.innerHTML = APP.ui.EmptyState('alert', '未找到章节：' + cid, '<a href="#/s/' + encodeURIComponent(sid) + '" class="btn-text">返回科目主页</a>');
      return;
    }

    const chapterItems = S.getChapterItems(cid);
    const allowedTypes = (S.manifest && S.manifest.itemTypes) || ['term', 'principle', 'choice', 'formula', 'calc'];
    const typeNames = {
      term: '名词解释',
      principle: '简答',
      choice: '选择考点',
      formula: '公式',
      calc: '计算'
    };

    const importantCount = chapterItems.filter((it) => it.important).length;
    const availableTabs = [{ value: 'all', label: '全部' }];
    if (importantCount > 0) {
      availableTabs.push({ value: 'important', label: '重点 (' + importantCount + ')' });
    }
    allowedTypes.forEach((tp) => {
      if (chapterItems.some((it) => it.type === tp)) {
        availableTabs.push({ value: tp, label: typeNames[tp] || tp });
      }
    });

    let activeType = 'all';

    function openSheet() {
      APP.ui.openStartReviewSheet({ sid, scope: cid });
    }

    function paint() {
      const masteredCount = chapterItems.filter((it) => APP.store.isMastered(sid, it.id)).length;
      const visible = activeType === 'all'
        ? chapterItems
        : (activeType === 'important'
          ? chapterItems.filter((it) => it.important)
          : chapterItems.filter((it) => it.type === activeType));

      const rowsHtml = visible.length > 0
        ? '<div class="list-group">' +
            visible.map((it) => {
              const status = APP.store.getItemStatus(sid, it.id);
              const statusLabels = { mastered: '已掌握', learning: '学习中', new: '未学' };
              let hintTooltip = '';
              if (it.flag === 'x' || it.verify) hintTooltip = it.verifyNote || '待核对教材原文';
              else if (it.source === '补充') hintTooltip = '补充拓展题型';

              const subParts = [];
              if (activeType === 'all' || activeType === 'important') subParts.push(APP.util.typeLabel(it));
              if (it.page) subParts.push(it.page);

              const statusDotHtml = '<span class="status-dot ' + esc(status) + '" title="' + (statusLabels[status] || '未学') + '" aria-label="' + (statusLabels[status] || '未学') + '"></span>';
              return APP.ui.ListRow({
                title: it.title || it.name,
                subtitle: subParts.join(' · '),
                href: '#/s/' + encodeURIComponent(sid) + '/i/' + encodeURIComponent(it.id),
                badgeText: it.important ? '重点' : '',
                badgeTitle: it.importantNote || '多份资料重复出现的高频重点',
                hintTooltip,
                rightHtml: statusDotHtml
              });
            }).join('') +
          '</div>'
        : APP.ui.EmptyState('book', '当前分类下暂无知识点');

      container.innerHTML =
        '<div class="view-enter">' +
          '<div class="page-header">' +
            '<div>' +
              '<h1 class="t-page">' + esc(ch.name) + '</h1>' +
              '<p class="page-header-meta">' + chapterItems.length + ' 个知识点 · 已掌握 ' + masteredCount + '</p>' +
            '</div>' +
            '<div class="page-header-actions">' +
              '<button type="button" id="chapterStartBtn" class="btn-primary btn-primary-desktop">开始复习</button>' +
            '</div>' +
          '</div>' +

          (availableTabs.length > 2
            ? '<div style="margin-top:20px">' + APP.ui.Segmented(availableTabs, activeType, 'data-chap-seg') + '</div>'
            : '') +

          '<section class="section" style="margin-top:16px">' +
            rowsHtml +
          '</section>' +
        '</div>';

      APP.ui.setMobilePrimaryDock(
        APP.ui.PrimaryButton('开始复习', 'id="mobileChapterStartBtn"'),
        (dock) => {
          const btn = dock.querySelector('#mobileChapterStartBtn');
          if (btn) btn.addEventListener('click', openSheet);
        }
      );

      const startBtn = container.querySelector('#chapterStartBtn');
      if (startBtn) startBtn.addEventListener('click', openSheet);

      container.querySelectorAll('[data-chap-seg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeType = btn.getAttribute('data-chap-seg');
          paint();
        });
      });
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
