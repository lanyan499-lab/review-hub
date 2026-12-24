(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.views = APP.views || {};

  APP.views.subject = function renderSubject(container, sid, S) {
    const esc = APP.util.escapeHtml;
    const icon = APP.icons.svg;
    let moreOpen = false;
    let showDatePicker = false;

    function onDocClick(e) {
      if (moreOpen && !e.target.closest('#subjectMoreWrap')) {
        moreOpen = false;
        const pop = container.querySelector('#subjectMorePopover');
        if (pop) pop.hidden = true;
      }
    }
    document.addEventListener('click', onDocClick);

    function openSheet() {
      APP.ui.openStartReviewSheet({ sid, scope: 'all' });
    }

    function paint() {
      const today = APP.util.toDateStr(new Date());
      const plan = APP.plan.getDailySubjectPlan(sid, S, { today });
      const exam = APP.store.getExamConfig(sid);
      const wrongCount = APP.store.getWrongList(sid).length;
      const chapters = (S.manifest && S.manifest.chapters) || [];

      let metaHtml = '';
      if (plan.status === 'active') {
        metaHtml = '<span>距考试 ' + plan.daysUntilExam + ' 天 · ' + esc(APP.util.formatShortDate(plan.examDate)) + '</span>';
      } else if (plan.status === 'upcoming') {
        metaHtml =
          '<span>' + esc(plan.phaseLabel) + ' · 考试 ' + esc(APP.util.formatShortDate(plan.examDate)) + '</span>' +
          '<button type="button" id="earlyStartBtn" class="btn-text is-active" style="height:28px;padding:0 8px">提前开始</button>';
      } else if (plan.status === 'archived') {
        metaHtml = '<span>考试已于 ' + esc(APP.util.formatShortDate(plan.examDate)) + ' 结束</span>';
      } else {
        metaHtml =
          '<span>未设置考试日期</span>' +
          '<button type="button" id="quickSetDateBtn" class="btn-text is-active" style="height:28px;padding:0 8px">设置日期</button>';
      }

      const dateEditorHtml = showDatePicker
        ? '<div style="margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;gap:8px">' +
            '<label for="subjectExamDateInput" style="font-size:14px;color:var(--text-2)">考试日期</label>' +
            '<input id="subjectExamDateInput" type="date" class="text-input" value="' + esc(exam.examDate || '') + '" />' +
            '<button type="button" id="saveSubjectDateBtn" class="btn-outline">保存</button>' +
            (exam.examDate ? '<button type="button" id="clearSubjectDateBtn" class="btn-text">清除</button>' : '') +
            '<button type="button" id="cancelSubjectDateBtn" class="btn-text">取消</button>' +
          '</div>'
        : '';

      const planStripHtml = plan.status === 'active'
        ? '<div class="plan-strip">' +
            '<div class="plan-dots-row">' +
              APP.ui.PlanDots(plan.totalDays, plan.dayIndex, plan.cramStartDay, plan.isCram) +
              '<span style="font-size:14px;color:var(--text-2)">第 ' + plan.dayIndex + ' 天 · ' + esc(plan.phaseLabel) + '</span>' +
            '</div>' +
            '<p class="plan-summary">' + esc(plan.summaryText) + '</p>' +
          '</div>'
        : '<div class="plan-strip"><p class="plan-summary">' + esc(plan.summaryText) + '</p></div>';

      const chapterRowsHtml = chapters.map((ch) => {
        const items = S.getChapterItems(ch.id);
        const mastered = items.filter((it) => APP.store.isMastered(sid, it.id)).length;
        const pct = items.length ? Math.round((mastered / items.length) * 100) : 0;
        return APP.ui.ListRow({
          title: ch.name,
          subtitle: items.length + ' 个知识点',
          href: '#/s/' + encodeURIComponent(sid) + '/c/' + encodeURIComponent(ch.id),
          rightHtml:
            '<div style="width:72px">' + APP.ui.ProgressBar(pct) + '</div>' +
            '<span class="tabular" style="min-width:34px;text-align:right">' + pct + '%</span>'
        });
      }).join('');

      const formulaList = S.formulas || [];
      const formulaCount = formulaList.length;
      const formulaMastered = formulaList.filter((f) => APP.store.isMastered(sid, f.id)).length;
      const formulaPct = formulaCount ? Math.round((formulaMastered / formulaCount) * 100) : 0;
      const summarySectionHtml = formulaCount > 0
        ? '<section class="section">' +
            '<div class="section-head"><h2 class="t-section">汇总</h2></div>' +
            '<div class="list-group">' +
              APP.ui.ListRow({
                title: '公式墙',
                subtitle: '共 ' + formulaCount + ' 条公式 · 已掌握 ' + formulaMastered,
                href: '#/s/' + encodeURIComponent(sid) + '/formula',
                rightHtml:
                  '<div style="width:72px">' + APP.ui.ProgressBar(formulaPct) + '</div>' +
                  '<span class="tabular" style="min-width:34px;text-align:right">' + formulaPct + '%</span>'
              }) +
            '</div>' +
          '</section>'
        : '';

      const cramMenuLabel = plan.isCram ? '关闭考前突击' : '开启考前突击';

      container.innerHTML =
        '<div class="view-enter">' +
          '<div class="page-header">' +
            '<div style="min-width:0;flex:1">' +
              '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                '<h1 class="t-page">' + esc(S.manifest.name) + '</h1>' +
                (plan.isCram ? '<span class="tag-cram">突击中</span>' : '') +
              '</div>' +
              '<div class="page-header-meta">' + metaHtml + '</div>' +
              dateEditorHtml +
            '</div>' +

            '<div class="page-header-actions">' +
              '<div class="more-wrap" id="subjectMoreWrap">' +
                '<button type="button" id="subjectMoreBtn" class="btn-text" aria-haspopup="menu" aria-expanded="' + moreOpen + '">' +
                  '<span>更多</span>' + icon('more', 'icon-sm') +
                '</button>' +
                '<div id="subjectMorePopover" class="more-popover"' + (moreOpen ? '' : ' hidden') + ' role="menu">' +
                  '<a href="#/s/' + encodeURIComponent(sid) + '/formula" class="more-item" role="menuitem">' +
                    '<span class="more-item-left">' + icon('sigma', 'icon-sm') + '<span>公式墙</span></span>' +
                  '</a>' +
                  '<a href="#/s/' + encodeURIComponent(sid) + '/wrong" class="more-item" role="menuitem">' +
                    '<span class="more-item-left">' + icon('alert', 'icon-sm') + '<span>错题与收藏</span></span>' +
                    (wrongCount > 0 ? '<span class="count-pill tabular">' + wrongCount + '</span>' : '') +
                  '</a>' +
                  '<a href="#/s/' + encodeURIComponent(sid) + '/stats" class="more-item" role="menuitem">' +
                    '<span class="more-item-left">' + icon('barChart', 'icon-sm') + '<span>学习统计</span></span>' +
                  '</a>' +
                  '<div class="more-divider"></div>' +
                  '<button type="button" id="moreExamDateBtn" class="more-item" role="menuitem">' +
                    '<span class="more-item-left">' + icon('calendar', 'icon-sm') + '<span>考试日期设置</span></span>' +
                  '</button>' +
                  '<button type="button" id="moreCramToggleBtn" class="more-item" role="menuitem">' +
                    '<span class="more-item-left">' + icon('flame', 'icon-sm') + '<span>' + cramMenuLabel + '</span></span>' +
                    '<span style="font-size:12px;color:var(--text-3)">' + (plan.isCram ? '已开' : '关闭') + '</span>' +
                  '</button>' +
                '</div>' +
              '</div>' +

              '<button type="button" id="subjectStartBtn" class="btn-primary btn-primary-desktop">开始复习</button>' +
            '</div>' +
          '</div>' +

          planStripHtml +

          '<section class="section">' +
            '<div class="section-head"><h2 class="t-section">章节</h2></div>' +
            '<div class="list-group">' + chapterRowsHtml + '</div>' +
          '</section>' +

          summarySectionHtml +
        '</div>';

      // 手机端底部固定唯一主按钮
      APP.ui.setMobilePrimaryDock(
        APP.ui.PrimaryButton('开始复习', 'id="mobileSubjectStartBtn"'),
        (dock) => {
          const btn = dock.querySelector('#mobileSubjectStartBtn');
          if (btn) btn.addEventListener('click', openSheet);
        }
      );

      const startBtn = container.querySelector('#subjectStartBtn');
      if (startBtn) startBtn.addEventListener('click', openSheet);

      const moreBtn = container.querySelector('#subjectMoreBtn');
      if (moreBtn) {
        moreBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          moreOpen = !moreOpen;
          const pop = container.querySelector('#subjectMorePopover');
          if (pop) pop.hidden = !moreOpen;
          moreBtn.setAttribute('aria-expanded', String(moreOpen));
        });
      }

      const openDateEditor = () => {
        moreOpen = false;
        showDatePicker = true;
        paint();
        const inp = container.querySelector('#subjectExamDateInput');
        if (inp) inp.focus();
      };

      const quickDateBtn = container.querySelector('#quickSetDateBtn');
      if (quickDateBtn) quickDateBtn.addEventListener('click', openDateEditor);

      const moreDateBtn = container.querySelector('#moreExamDateBtn');
      if (moreDateBtn) moreDateBtn.addEventListener('click', openDateEditor);

      const saveDateBtn = container.querySelector('#saveSubjectDateBtn');
      if (saveDateBtn) {
        saveDateBtn.addEventListener('click', () => {
          const inp = container.querySelector('#subjectExamDateInput');
          const val = inp ? inp.value : '';
          const diff = val ? APP.util.diffDays(today, val) : null;
          APP.store.updateExamConfig(sid, {
            examDate: val,
            startOverride: '',
            windowStart: (diff !== null && diff >= 0 && diff < 13) ? today : ''
          });
          showDatePicker = false;
          APP.util.showToast(val ? '考试日期已保存' : '已清除考试日期');
          paint();
        });
      }

      const clearDateBtn = container.querySelector('#clearSubjectDateBtn');
      if (clearDateBtn) {
        clearDateBtn.addEventListener('click', () => {
          APP.store.updateExamConfig(sid, { examDate: '', startOverride: '', windowStart: '' });
          showDatePicker = false;
          APP.util.showToast('已清除考试日期');
          paint();
        });
      }

      const cancelDateBtn = container.querySelector('#cancelSubjectDateBtn');
      if (cancelDateBtn) {
        cancelDateBtn.addEventListener('click', () => {
          showDatePicker = false;
          paint();
        });
      }

      const earlyBtn = container.querySelector('#earlyStartBtn');
      if (earlyBtn) {
        earlyBtn.addEventListener('click', () => {
          APP.store.updateExamConfig(sid, { startOverride: today });
          APP.util.showToast('已提前进入复习计划，今天为第 1 天');
          paint();
        });
      }

      const cramBtn = container.querySelector('#moreCramToggleBtn');
      if (cramBtn) {
        cramBtn.addEventListener('click', () => {
          moreOpen = false;
          const nextCram = !plan.isCram;
          APP.store.updateExamConfig(sid, { cram: nextCram });
          APP.util.showToast(nextCram ? '已开启考前突击模式（间隔上限 0.5 天）' : '已关闭考前突击模式，恢复正常计划');
          paint();
        });
      }
    }

    paint();

    return function cleanup() {
      document.removeEventListener('click', onDocClick);
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
