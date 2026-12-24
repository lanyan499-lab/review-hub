(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.views = APP.views || {};

  APP.views.home = function renderHome(container) {
    const esc = APP.util.escapeHtml;
    const icon = APP.icons.svg;

    function getOrderedRegistry() {
      const reg = (APP.registry || []).slice();
      const order = APP.store.getGlobalSettings().subjectOrder || [];
      if (!order.length) return reg;
      const rank = {};
      order.forEach((id, i) => { rank[id] = i; });
      return reg.sort((a, b) => (rank[a.id] ?? 999) - (rank[b.id] ?? 999));
    }

    function getSubjectProgress(sid) {
      const S = APP.loader.getSubject(sid);
      if (S) {
        const total = S.allItems.length;
        const mastered = S.allItems.filter((it) => APP.store.isMastered(sid, it.id)).length;
        return { total, mastered, pct: total ? Math.round((mastered / total) * 100) : 0 };
      }
      const meta = APP.store.getMeta(sid);
      if (meta && meta.total) {
        const srsMap = APP.store.getSrsMap(sid);
        const manual = new Set(APP.store.getMastered(sid));
        Object.keys(srsMap).forEach((id) => {
          if (srsMap[id].reps >= 2 && srsMap[id].interval >= 3) manual.add(id);
        });
        const mastered = Math.min(meta.total, manual.size);
        return { total: meta.total, mastered, pct: Math.round((mastered / meta.total) * 100) };
      }
      return { total: 0, mastered: 0, pct: 0 };
    }

    function paint() {
      const today = APP.util.toDateStr(new Date());
      const globalPlan = APP.plan.getGlobalDailyPlan(null, { today });
      const ordered = getOrderedRegistry();

      const activeSubjects = [];
      const archivedSubjects = [];

      ordered.forEach((entry) => {
        const S = APP.loader.getSubject(entry.id);
        const plan = APP.plan.getSubjectPlan(entry.id, S, { today });
        const prog = getSubjectProgress(entry.id);
        const row = { entry, plan, prog };
        if (plan.status === 'archived') archivedSubjects.push(row);
        else activeSubjects.push(row);
      });

      const pendingTasks = globalPlan.tasks.filter((t) => !t.completed);
      let heroSub = '';
      if (globalPlan.tasks.length > 0) {
        if (pendingTasks.length === 0) {
          heroSub = '今日全部科目复习已完成';
        } else {
          heroSub = '今天约 ' + APP.util.formatMinutes(globalPlan.totalSeconds) +
            (globalPlan.totalRolledOver > 0 ? ' · 已顺延 ' + globalPlan.totalRolledOver + ' 项' : '');
        }
      } else {
        heroSub = '为科目设置考试日期，自动生成 14 天倒推复习计划';
      }

      const taskListHtml = globalPlan.tasks.length > 0
        ? '<div class="list-group">' +
            globalPlan.tasks.map((t) => {
              const sub = t.isCram
                ? '突击模式 · 距考试 ' + t.daysUntilExam + ' 天'
                : ('第 ' + t.dayIndex + '/' + t.totalDays + ' 天 · ' + t.phaseLabel);
              const rightHtml = t.completed
                ? '<span class="status-mark" style="color:var(--ok)">' + icon('check', 'icon-sm') + '<span>已完成</span></span>'
                : '<span class="tabular">' + APP.util.formatMinutes(t.estimatedSeconds) + '</span>';
              return APP.ui.ListRow({
                title: t.name,
                subtitle: sub,
                href: '#/s/' + encodeURIComponent(t.sid),
                accentColor: t.color,
                rightHtml
              });
            }).join('') +
          '</div>'
        : '<div class="list-group">' +
            APP.ui.EmptyState('calendar', '今天暂无计划任务，点击下方科目进入设置考试日期或自由复习') +
          '</div>';

      const renderSubjectCard = ({ entry, plan, prog }) => {
        let metaLine = '未设置考试日期';
        if (plan.status === 'active') {
          metaLine = '考试 ' + APP.util.formatShortDate(plan.examDate) + ' · 剩余 ' + plan.daysUntilExam + ' 天';
        } else if (plan.status === 'upcoming') {
          metaLine = '考试 ' + APP.util.formatShortDate(plan.examDate) + ' · ' + plan.phaseLabel;
        } else if (plan.status === 'archived') {
          metaLine = '已于 ' + APP.util.formatShortDate(plan.examDate) + ' 结束';
        }

        const footHtml = prog.total > 0
          ? '<div class="subject-card-foot">' +
              '<div style="flex:1">' + APP.ui.ProgressBar(prog.pct, entry.color) + '</div>' +
              '<span class="tabular">' + prog.pct + '%</span>' +
            '</div>'
          : '<div class="subject-card-meta" style="color:var(--text-3)">点击进入查看章节与考点</div>';

        return (
          '<a class="subject-card" href="#/s/' + encodeURIComponent(entry.id) + '">' +
            '<span class="subject-card-bar" style="background:' + esc(entry.color) + '"></span>' +
            '<div class="subject-card-head">' +
              '<span class="subject-card-title">' + esc(entry.name) + '</span>' +
              (plan.isCram ? '<span class="tag-cram">突击中</span>' : icon('chevronRight', 'icon-sm')) +
            '</div>' +
            '<div class="subject-card-meta">' + esc(metaLine) + '</div>' +
            footHtml +
          '</a>'
        );
      };

      const archivedHtml = archivedSubjects.length > 0
        ? '<section class="section">' +
            '<details class="disclosure" style="border-top:1px solid var(--line)">' +
              '<summary><span>已结束（' + archivedSubjects.length + ' 科）</span>' + icon('chevronDown', 'icon-sm') + '</summary>' +
              '<div class="disclosure-body">' +
                '<div class="subject-grid">' + archivedSubjects.map(renderSubjectCard).join('') + '</div>' +
              '</div>' +
            '</details>' +
          '</section>'
        : '';

      container.innerHTML =
        '<div class="view-enter">' +
          '<section class="section">' +
            '<h1 class="t-page">' + esc(APP.util.formatTodayHeading(today)) + '</h1>' +
            '<p class="page-header-meta">' + esc(heroSub) + '</p>' +
          '</section>' +

          '<section class="section">' +
            '<div class="section-head"><h2 class="t-section">今日任务</h2></div>' +
            taskListHtml +
          '</section>' +

          '<section class="section">' +
            '<div class="section-head">' +
              '<h2 class="t-section">全部科目</h2>' +
              '<a href="#/settings" class="btn-text">' + icon('plus', 'icon-sm') + '<span>添加与管理</span></a>' +
            '</div>' +
            '<div class="subject-grid">' +
              activeSubjects.map(renderSubjectCard).join('') +
            '</div>' +
          '</section>' +

          archivedHtml +
        '</div>';
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
