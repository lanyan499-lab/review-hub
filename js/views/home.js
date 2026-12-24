(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  BM.views.home = function renderHome(container) {
    function getDaysLeft(dateStr) {
      if (!dateStr) return null;
      const target = new Date(dateStr + 'T00:00:00');
      if (isNaN(target.getTime())) return null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return Math.ceil((target.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
    }

    function paint() {
      const allItems = BM.util.getAllItems();
      const terms = BM.data.terms || [];
      const modules = BM.data.modules || [];
      const dueCards = BM.srs.getDueList('all');
      const wrongList = BM.store.getWrongList();
      const favList = BM.store.getFavorites();
      const examDate = BM.store.getExamDate();
      const daysLeft = getDaysLeft(examDate);

      const totalCount = allItems.length;
      const masteredCount = allItems.filter((it) => BM.store.isMastered(it.id)).length;
      const masteredPct = totalCount ? Math.round((masteredCount / totalCount) * 100) : 0;

      const termsMastered = terms.filter((t) => BM.store.isMastered(t.id)).length;
      const radius = 44;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference * (1 - masteredPct / 100);

      let countdownHtml = '';
      if (daysLeft === null) {
        countdownHtml = '<button type="button" id="setExamDateBtn" class="btn btn-sm">📅 设置考试日期</button>';
      } else if (daysLeft > 0) {
        countdownHtml =
          '<button type="button" id="setExamDateBtn" class="btn btn-sm">' +
            '⏳ 距考试还有 <strong class="tabular" style="color:var(--accent)">' + daysLeft + '</strong> 天（' + BM.util.escapeHtml(examDate) + '）' +
          '</button>';
      } else if (daysLeft === 0) {
        countdownHtml = '<button type="button" id="setExamDateBtn" class="btn btn-sm btn-accent">🔥 今天考试！加油</button>';
      } else {
        countdownHtml = '<button type="button" id="setExamDateBtn" class="btn btn-sm">📅 考试日期：' + BM.util.escapeHtml(examDate) + '（修改）</button>';
      }

      const moduleBarsHtml = modules.map((mod) => {
        const modItems = allItems.filter((it) => it.module === mod.id);
        const modMastered = modItems.filter((it) => BM.store.isMastered(it.id)).length;
        const pct = modItems.length ? Math.round((modMastered / modItems.length) * 100) : 0;
        return (
          '<a href="#/learn?module=' + mod.id + '" class="module-bar-row" style="color:inherit;text-decoration:none">' +
            '<div class="module-bar-head">' +
              '<span><strong>' + BM.util.escapeHtml(mod.name) + '</strong></span>' +
              '<span class="tabular" style="color:var(--text-muted)">' + modMastered + '/' + modItems.length + ' (' + pct + '%)</span>' +
            '</div>' +
            '<div class="progress-track">' +
              '<div class="progress-fill" style="width:' + pct + '%;background:' + mod.color + '"></div>' +
            '</div>' +
          '</a>'
        );
      }).join('');

      container.innerHTML =
        '<div class="exam-tip-bar">' +
          '<span><strong>题型提示：</strong>名词解释×10 · 单选×10 · 简答×5 · 应用计算</span>' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            countdownHtml +
            '<input type="date" id="examDateInline" value="' + BM.util.escapeHtml(examDate) + '" style="display:none" aria-label="选择考试日期" />' +
          '</div>' +
        '</div>' +

        '<section class="hero-dashboard">' +
          '<div class="card hero-cta-card">' +
            '<div>' +
              '<h1 class="page-title" style="color:#fff">今日复习计划</h1>' +
              '<p class="page-sub" style="margin-top:6px">依次推送：到期闪卡 → 5 道挖空默写 → 5 道精选单选</p>' +
            '</div>' +

            '<div class="hero-stats-row">' +
              '<div class="hero-stat">' +
                '<span class="hero-stat-num">' + dueCards.length + '</span>' +
                '<span class="hero-stat-label">今日待复习闪卡</span>' +
              '</div>' +
              '<div class="hero-stat">' +
                '<span class="hero-stat-num">' + wrongList.length + '</span>' +
                '<span class="hero-stat-label">错题本待攻克</span>' +
              '</div>' +
              '<div class="hero-stat">' +
                '<span class="hero-stat-num">' + favList.length + '</span>' +
                '<span class="hero-stat-label">重点收藏</span>' +
              '</div>' +
            '</div>' +

            '<div class="btn-group">' +
              '<button type="button" id="startDailyReviewBtn" class="btn btn-lg hero-btn">▶ 一键开始今日复习</button>' +
              '<a href="#/quiz?mode=mock" class="btn btn-lg" style="background:rgba(255,255,255,0.16);border-color:rgba(255,255,255,0.35);color:#fff">📝 仿真卷自测</a>' +
            '</div>' +
          '</div>' +

          '<div class="card ring-card">' +
            '<svg class="ring-svg" viewBox="0 0 108 108" role="img" aria-label="总掌握率 ' + masteredPct + '%">' +
              '<circle class="ring-track" cx="54" cy="54" r="' + radius + '"></circle>' +
              '<circle class="ring-progress" cx="54" cy="54" r="' + radius + '" stroke-dasharray="' + circumference.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"></circle>' +
              '<text class="ring-text" x="54" y="54">' + masteredPct + '%</text>' +
            '</svg>' +
            '<div style="flex:1;min-width:0">' +
              '<h2 style="font-size:1.05rem;margin-bottom:6px">总掌握进度</h2>' +
              '<p style="font-size:0.88rem;color:var(--text-secondary)">全部考点：<strong>' + masteredCount + ' / ' + totalCount + '</strong></p>' +
              '<p style="font-size:0.88rem;color:var(--text-secondary);margin-top:4px">名词解释：<strong>' + termsMastered + ' / ' + terms.length + '</strong></p>' +
              '<p style="font-size:0.78rem;color:var(--text-muted);margin-top:8px">闪卡间隔 ≥3 天或手动“已掌握”均计入掌握率</p>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
            '<h2 style="font-size:1.05rem">各模块掌握率</h2>' +
            '<a href="#/learn" style="font-size:0.85rem">查看全部图鉴 →</a>' +
          '</div>' +
          '<div class="module-bars">' + moduleBarsHtml + '</div>' +
        '</section>' +

        '<section class="quick-grid" aria-label="学习功能入口">' +
          '<a href="#/learn" class="quick-tile">' +
            '<span class="quick-tile-title">📚 知识图鉴</span>' +
            '<span class="quick-tile-desc">6 大模块 · 图文对照与口诀辨析</span>' +
          '</a>' +
          '<a href="#/cards" class="quick-tile">' +
            '<span class="quick-tile-title">🃏 闪卡背诵</span>' +
            '<span class="quick-tile-desc">3D 翻转 · SM-2 算法 · 考前突击</span>' +
          '</a>' +
          '<a href="#/cloze" class="quick-tile">' +
            '<span class="quick-tile-title">✍️ 挖空默写</span>' +
            '<span class="quick-tile-desc">易/中/难三档 · 整段逐字 Diff</span>' +
          '</a>' +
          '<a href="#/quiz" class="quick-tile">' +
            '<span class="quick-tile-title">🧪 模拟自测</span>' +
            '<span class="quick-tile-desc">单选/判断/填空/简答自评/仿真卷</span>' +
          '</a>' +
          '<a href="#/calc" class="quick-tile">' +
            '<span class="quick-tile-title">📐 计算训练</span>' +
            '<span class="quick-tile-desc">' + (BM.data.calcTemplates || []).length + ' 类随机化参数 · 含压轴应用大题</span>' +
          '</a>' +
          '<a href="#/formula" class="quick-tile">' +
            '<span class="quick-tile-title">∑ 公式墙</span>' +
            '<span class="quick-tile-desc">' + (BM.data.formulas || []).length + ' 条公式 · KaTeX · 遮盖自测</span>' +
          '</a>' +
          '<a href="#/wrong" class="quick-tile">' +
            '<span class="quick-tile-title">★ 错题与收藏</span>' +
            '<span class="quick-tile-desc">连对 3 次自动移出 · 专项重练</span>' +
          '</a>' +
          '<a href="#/settings" class="quick-tile">' +
            '<span class="quick-tile-title">⚙ 设置与备份</span>' +
            '<span class="quick-tile-desc">g 值切换 · 深色模式 · JSON 导出</span>' +
          '</a>' +
        '</section>';

      const setDateBtn = container.querySelector('#setExamDateBtn');
      const dateInput = container.querySelector('#examDateInline');
      if (setDateBtn && dateInput) {
        setDateBtn.addEventListener('click', () => {
          dateInput.style.display = 'inline-block';
          dateInput.focus();
          if (typeof dateInput.showPicker === 'function') {
            try { dateInput.showPicker(); } catch (_e) {}
          }
        });
        dateInput.addEventListener('change', () => {
          BM.store.setExamDate(dateInput.value);
          BM.util.showToast(dateInput.value ? '考试日期已保存：' + dateInput.value : '已清除考试日期');
          paint();
        });
      }

      const startBtn = container.querySelector('#startDailyReviewBtn');
      if (startBtn) {
        startBtn.addEventListener('click', () => {
          BM.store.setDailySession({ startedAt: Date.now(), step: 1 });
          if (dueCards.length > 0) {
            BM.app.navigate('#/cards?daily=1');
          } else {
            BM.util.showToast('今日暂无到期闪卡，直接进入 5 道挖空默写');
            BM.app.navigate('#/cloze?daily=1');
          }
        });
      }
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
