(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.views = APP.views || {};

  APP.views.stats = function renderStats(container, sid, S) {
    const esc = APP.util.escapeHtml;
    const allItems = S.allItems || [];
    const terms = S.terms || [];
    const chapters = (S.manifest && S.manifest.chapters) || [];
    const srsMap = APP.store.getSrsMap(sid);
    const plan = APP.plan.getDailySubjectPlan(sid, S);
    const history = APP.store.getQuizHistory(sid).slice(0, 10);

    const total = allItems.length;
    const mastered = allItems.filter((it) => APP.store.isMastered(sid, it.id)).length;
    const pct = total ? Math.round((mastered / total) * 100) : 0;

    const termsReviewed = terms.filter((t) => Boolean(srsMap[t.id])).length;
    const terms3x = terms.filter((t) => srsMap[t.id] && (srsMap[t.id].totalReviews || 0) >= 3).length;
    const wrongCount = APP.store.getWrongList(sid).length;
    const favCount = APP.store.getFavorites(sid).length;

    const chapterBars = chapters.map((ch) => {
      const items = S.getChapterItems(ch.id);
      const m = items.filter((it) => APP.store.isMastered(sid, it.id)).length;
      const p = items.length ? Math.round((m / items.length) * 100) : 0;
      return (
        '<div style="display:flex;flex-direction:column;gap:6px;padding:10px 0;border-bottom:1px solid var(--line)">' +
          '<div style="display:flex;justify-content:space-between;font-size:14px">' +
            '<span>' + esc(ch.name) + '</span>' +
            '<span class="tabular" style="color:var(--text-2)">' + m + ' / ' + items.length + ' (' + p + '%)</span>' +
          '</div>' +
          APP.ui.ProgressBar(p) +
        '</div>'
      );
    }).join('');

    const historyHtml = history.length > 0
      ? '<div class="list-group">' +
          history.map((h) => {
            const hp = h.total ? Math.round((h.score / h.total) * 100) : 0;
            return APP.ui.ListRow({
              title: h.name || '测验',
              subtitle: APP.util.formatDuration(h.durationSec),
              chevron: false,
              rightHtml: '<span class="tabular">' + h.score + ' / ' + h.total + '（' + hp + '%）</span>'
            });
          }).join('') +
        '</div>'
      : '<div class="list-group">' + APP.ui.EmptyState('barChart', '暂无测验与仿真卷记录') + '</div>';

    container.innerHTML =
      '<div class="view-enter">' +
        '<div class="page-header">' +
          '<div>' +
            '<h1 class="t-page">学习统计</h1>' +
            '<p class="page-header-meta">' + esc(S.manifest.name) + (plan.status === 'active' ? ' · 第 ' + plan.dayIndex + '/' + plan.totalDays + ' 天（' + esc(plan.phaseLabel) + '）' : '') + '</p>' +
          '</div>' +
        '</div>' +

        '<section class="section">' +
          '<div class="stats-grid">' +
            '<div class="stats-card">' +
              '<h2 class="t-section">总掌握进度</h2>' +
              '<div style="font-size:32px;font-weight:600;margin:10px 0 6px" class="tabular">' + pct + '%</div>' +
              APP.ui.ProgressBar(pct) +
              '<p style="margin-top:10px;font-size:14px;color:var(--text-2)">已掌握 ' + mastered + ' / ' + total + ' 个知识点</p>' +
            '</div>' +

            '<div class="stats-card">' +
              '<h2 class="t-section">14 天考前曝光达标（≥ 3 次）</h2>' +
              '<div style="font-size:32px;font-weight:600;margin:10px 0 6px" class="tabular">' + terms3x + ' / ' + terms.length + '</div>' +
              APP.ui.ProgressBar(terms.length ? Math.round((terms3x / terms.length) * 100) : 0) +
              '<p style="margin-top:10px;font-size:14px;color:var(--text-2)">已学名词 ' + termsReviewed + ' · 错题 ' + wrongCount + ' · 收藏 ' + favCount + '</p>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="section">' +
          '<div class="section-head"><h2 class="t-section">各章节掌握率</h2></div>' +
          '<div class="stats-card" style="padding:8px 20px">' + chapterBars + '</div>' +
        '</section>' +

        '<section class="section">' +
          '<div class="section-head"><h2 class="t-section">近期测验记录</h2></div>' +
          historyHtml +
        '</section>' +
      '</div>';
  };
})(typeof window !== 'undefined' ? window : globalThis);
