(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});

  // 各类任务时间估算（秒）
  const TIME_SEC = {
    card: 8,
    cloze: 40,
    choice: 30,
    short: 90,
    calc: 120
  };

  const PHASE_LABELS = {
    learn: '新学期',
    consolidate: '巩固期',
    mock: '仿真期',
    cram: '突击期',
    upcoming: '尚未进入复习期',
    unscheduled: '未设置考试日期',
    archived: '已结束'
  };

  /**
   * 按剩余天数 N 计算四阶段分配（严格符合 hub-architecture.md §4.3）
   * 标准 N=14 -> 8/3/1/2；N=10 -> 6/2/0/2；N=6 -> 3/1/0/2；N<=3 -> 0/0/0/N
   */
  function computePhaseDistribution(N) {
    const n = Math.floor(Number(N) || 0);
    if (n <= 0) return { learn: 0, consolidate: 0, mock: 0, cram: 0, total: 0 };
    if (n <= 3) return { learn: 0, consolidate: 0, mock: 0, cram: n, total: n };

    const cram = Math.min(2, n);
    let learn = Math.max(1, Math.round((n * 8) / 14));
    let consolidate = Math.round((n * 3) / 14);
    let mock = n - learn - consolidate - cram;

    while (mock < 0) {
      if (consolidate > 0) consolidate -= 1;
      else if (learn > 1) learn -= 1;
      else break;
      mock = n - learn - consolidate - cram;
    }

    return { learn, consolidate, mock: Math.max(0, mock), cram, total: n };
  }

  function getPhaseForDay(dayIndex, dist) {
    if (dayIndex <= 0 || dist.total <= 0) return 'unscheduled';
    if (dayIndex <= dist.learn) return 'learn';
    if (dayIndex <= dist.learn + dist.consolidate) return 'consolidate';
    if (dayIndex <= dist.learn + dist.consolidate + dist.mock) return 'mock';
    return 'cram';
  }

  /**
   * 按章节顺序排列科目的全部名词卡片
   */
  function getOrderedTerms(S) {
    if (!S || !S.terms) return [];
    const order = {};
    ((S.manifest && S.manifest.chapters) || []).forEach((c, idx) => { order[c.id] = idx; });
    return S.terms.slice().sort((a, b) => {
      const oa = order[a.chapter || a.module] ?? 999;
      const ob = order[b.chapter || b.module] ?? 999;
      return oa - ob;
    });
  }

  /**
   * 计算新学期第 dayIndex 天应分配的新卡列表（D1..D_learn 之和 = 全部卡数）
   */
  function getNewCardsForDay(S, dayIndex, learnDays) {
    if (!learnDays || learnDays <= 0 || dayIndex < 1 || dayIndex > learnDays) return [];
    const ordered = getOrderedTerms(S);
    const perDay = Math.ceil(ordered.length / learnDays);
    const start = (dayIndex - 1) * perDay;
    return ordered.slice(start, start + perDay);
  }

  /**
   * 获取科目 14 天计划窗口与当前阶段状态
   */
  function getSubjectPlan(sid, S, opts) {
    const o = opts || {};
    const today = o.today || APP.util.toDateStr(new Date());
    const exam = APP.store.getExamConfig(sid);

    if (!exam.examDate) {
      return {
        sid,
        status: 'unscheduled',
        phase: 'unscheduled',
        phaseLabel: PHASE_LABELS.unscheduled,
        examDate: '',
        daysUntilExam: null,
        daysUntilStart: null,
        dayIndex: 0,
        totalDays: 14,
        cramStartDay: 13,
        dist: computePhaseDistribution(14),
        autoCram: false,
        isCram: exam.cram === true,
        manualCram: exam.cram
      };
    }

    const daysUntilExam = APP.util.diffDays(today, exam.examDate);
    if (daysUntilExam < 0) {
      return {
        sid,
        status: 'archived',
        phase: 'archived',
        phaseLabel: PHASE_LABELS.archived,
        examDate: exam.examDate,
        daysUntilExam,
        daysUntilStart: null,
        dayIndex: 14,
        totalDays: 14,
        cramStartDay: 13,
        dist: computePhaseDistribution(14),
        autoCram: false,
        isCram: false,
        manualCram: exam.cram
      };
    }

    const stdStart = APP.util.addDays(exam.examDate, -13);
    const daysToStdStart = APP.util.diffDays(today, stdStart);

    // 未进入 14 天窗口且未点“提前开始”
    if (!exam.startOverride && daysToStdStart > 0) {
      return {
        sid,
        status: 'upcoming',
        phase: 'upcoming',
        phaseLabel: daysToStdStart + ' 天后进入复习期',
        examDate: exam.examDate,
        daysUntilExam,
        daysUntilStart: daysToStdStart,
        dayIndex: 0,
        totalDays: 14,
        cramStartDay: 13,
        dist: computePhaseDistribution(14),
        autoCram: false,
        isCram: exam.cram === true,
        manualCram: exam.cram
      };
    }

    let totalDays;
    let dayIndex;
    let dist;

    if (exam.startOverride) {
      const startDate = exam.startOverride;
      totalDays = Math.max(1, APP.util.diffDays(startDate, exam.examDate) + 1);
      dayIndex = Math.max(1, Math.min(totalDays, APP.util.diffDays(startDate, today) + 1));
      if (totalDays >= 14) {
        // 提前开始：依然使用 8 天新学 + 1 天仿真 + 2 天突击，多余天数归入巩固期
        dist = {
          learn: 8,
          consolidate: totalDays - 11,
          mock: 1,
          cram: 2,
          total: totalDays
        };
      } else {
        dist = computePhaseDistribution(totalDays);
      }
    } else {
      // 标准 14 天窗口内，或首次设置即剩余不足 14 天
      const windowStart = exam.windowStart && APP.util.diffDays(exam.windowStart, exam.examDate) >= 0
        ? exam.windowStart
        : (daysUntilExam < 13 && !hasAnyReviewBefore(sid, today) ? today : stdStart);
      totalDays = Math.max(1, APP.util.diffDays(windowStart, exam.examDate) + 1);
      dayIndex = Math.max(1, Math.min(totalDays, APP.util.diffDays(windowStart, today) + 1));
      dist = computePhaseDistribution(totalDays);
    }

    const phase = getPhaseForDay(dayIndex, dist);
    const cramStartDay = dist.total - dist.cram + 1;
    const autoCram = phase === 'cram';
    const isCram = exam.cram === null || typeof exam.cram === 'undefined' ? autoCram : Boolean(exam.cram);

    return {
      sid,
      status: 'active',
      phase,
      phaseLabel: PHASE_LABELS[phase] || phase,
      examDate: exam.examDate,
      daysUntilExam,
      daysUntilStart: 0,
      dayIndex,
      totalDays,
      cramStartDay,
      dist,
      autoCram,
      isCram,
      manualCram: exam.cram
    };
  }

  function hasAnyReviewBefore(sid, todayStr) {
    const map = APP.store.getSrsMap(sid);
    const keys = Object.keys(map);
    if (keys.length === 0) return false;
    const todayStart = APP.util.parseDateUTC(todayStr);
    return keys.some((k) => {
      const lr = map[k] && map[k].lastReview;
      return lr && lr < todayStart;
    });
  }

  function isCramActive(sid, S, opts) {
    return getSubjectPlan(sid, S, opts).isCram;
  }

  /**
   * 考前突击池（按优先级去重）：错题 → 收藏 → ease < 2.0 → verify:true → 其余名词
   */
  function getCramPool(sid, S) {
    if (!S) return [];
    const seen = new Set();
    const out = [];
    const pushTerm = (t) => {
      if (t && !seen.has(t.id)) {
        seen.add(t.id);
        out.push(t);
      }
    };

    const termMap = {};
    (S.terms || []).forEach((t) => { termMap[t.id] = t; });

    // 1. 错题本
    APP.store.getWrongList(sid).forEach((w) => {
      if (termMap[w.refId]) pushTerm(termMap[w.refId]);
    });
    // 2. 已收藏
    APP.store.getFavorites(sid).forEach((id) => {
      if (termMap[id]) pushTerm(termMap[id]);
    });
    // 3. 低 ease (< 2.0)
    const srsMap = APP.store.getSrsMap(sid);
    (S.terms || [])
      .filter((t) => srsMap[t.id] && srsMap[t.id].ease < 2.0)
      .sort((a, b) => srsMap[a.id].ease - srsMap[b.id].ease)
      .forEach(pushTerm);
    // 4. 待核对 verify:true
    (S.terms || []).filter((t) => t.verify || t.flag === 'x').forEach(pushTerm);
    // 5. 高频重点（多份资料重复出现）
    getOrderedTerms(S).filter((t) => t.important).forEach(pushTerm);
    // 6. 其余全部名词
    getOrderedTerms(S).forEach(pushTerm);

    return out;
  }

  function estimateMockSeconds(S) {
    const bp = (S && S.manifest && S.manifest.examBlueprint) || { term: 10, choice: 10, short: 5, calc: 0 };
    const hasCalc = Boolean(S && S.manifest && S.manifest.hasCalc);
    return (
      (bp.term || 0) * TIME_SEC.cloze +
      (bp.choice || 0) * TIME_SEC.choice +
      (bp.short || 0) * TIME_SEC.short +
      (hasCalc ? (bp.calc || 0) * TIME_SEC.calc : 0)
    );
  }

  /**
   * 生成单科今日复习任务（含保底至少 3 次复习检查）
   */
  function getDailySubjectPlan(sid, S, opts) {
    const o = opts || {};
    const today = o.today || APP.util.toDateStr(new Date());
    const now = typeof o.now === 'number' ? o.now : APP.util.endOfDayTs(today);
    const plan = getSubjectPlan(sid, S, { today });
    const log = APP.store.getPlanLog(sid)[today] || null;

    if (!S || plan.status !== 'active') {
      return Object.assign({}, plan, {
        dueCards: [],
        newCards: [],
        wrongItems: [],
        clozeItems: [],
        quizCount: 0,
        includeMock: false,
        estimatedSeconds: 0,
        rolledOver: 0,
        completed: Boolean(log && log.completed),
        summaryText: plan.status === 'upcoming'
          ? plan.phaseLabel + '，可自由浏览或点“提前开始”'
          : (plan.status === 'unscheduled' ? '设置考试日期后自动生成 14 天倒推计划' : '考试已结束')
      });
    }

    const srsMap = APP.store.getSrsMap(sid);
    const orderedTerms = getOrderedTerms(S);
    const remainingReviewDays = Math.max(1, plan.daysUntilExam);

    // 1. 到期卡片 + 考前至少 3 次复习保底强制拉取
    const dueIds = new Set();
    const dueCards = [];
    orderedTerms.forEach((t) => {
      const card = srsMap[t.id];
      if (!card) return;
      const reviews = typeof card.totalReviews === 'number' ? card.totalReviews : ((card.reps || 0) + (card.lapses || 0));
      const isDue = (card.due || 0) <= now;
      const needsMinExposure = reviews < 3 && (3 - reviews) >= remainingReviewDays;
      if (isDue || needsMinExposure) {
        dueIds.add(t.id);
        dueCards.push(t);
      }
    });
    // 按低 ease 优先排序
    dueCards.sort((a, b) => ((srsMap[a.id] && srsMap[a.id].ease) || 2.5) - ((srsMap[b.id] && srsMap[b.id].ease) || 2.5));

    const wrongItems = APP.store.getWrongList(sid);
    let newCards = [];
    let clozeItems = [];
    let quizCount = 0;
    let includeMock = false;
    let summaryText = '';

    if (plan.isCram) {
      // 突击期 / 手动突击
      const cramPool = getCramPool(sid, S);
      // 未学过的也纳入突击闪卡
      const unseen = cramPool.filter((t) => !srsMap[t.id]);
      newCards = unseen;
      quizCount = 10; // 15 分钟快测：10 选择 + 3 名词默写
      clozeItems = cramPool.slice(0, 3);
      summaryText = '突击模式：极速闪卡 ' + cramPool.length + ' 张，口诀与公式速览，15 分钟快测';
    } else if (plan.phase === 'learn') {
      // 新学期 D1-D8
      const plannedNew = getNewCardsForDay(S, plan.dayIndex, plan.dist.learn);
      // 同时吸收之前天数尚未学完的新卡（自动补课）
      const prevUnseen = [];
      for (let d = 1; d < plan.dayIndex; d++) {
        getNewCardsForDay(S, d, plan.dist.learn).forEach((t) => {
          if (!srsMap[t.id]) prevUnseen.push(t);
        });
      }
      const seenNew = new Set();
      prevUnseen.concat(plannedNew).forEach((t) => {
        if (!srsMap[t.id] && !seenNew.has(t.id)) {
          seenNew.add(t.id);
          newCards.push(t);
        }
      });
      quizCount = 5;
      const todayChapters = Array.from(new Set(newCards.map((t) => (S.chapterMap[t.chapter] && S.chapterMap[t.chapter].name) || t.chapter)));
      const parts = [];
      if (dueCards.length) parts.push('复习 ' + dueCards.length + ' 张到期卡片');
      if (newCards.length) parts.push('新学 ' + newCards.length + ' 张卡片');
      parts.push((todayChapters.length ? '完成“' + todayChapters[0] + '”等' : '完成今日') + ' 5 题小测');
      summaryText = '今天：' + parts.join('，');
    } else if (plan.phase === 'consolidate') {
      // 巩固期 D9-D11：无新卡；到期复习 + 每天 2 章节中档挖空 + 错题重做
      const chapters = (S.manifest && S.manifest.chapters) || [];
      const consIdx = Math.max(0, plan.dayIndex - plan.dist.learn - 1);
      const startCh = (consIdx * 2) % Math.max(1, chapters.length);
      const targetChIds = [
        chapters[startCh] && chapters[startCh].id,
        chapters[(startCh + 1) % Math.max(1, chapters.length)] && chapters[(startCh + 1) % Math.max(1, chapters.length)].id
      ].filter(Boolean);
      clozeItems = orderedTerms.filter((t) => targetChIds.includes(t.chapter)).slice(0, 8);
      const chNames = targetChIds.map((cid) => (S.chapterMap[cid] && S.chapterMap[cid].name) || cid);
      summaryText = '今天：复习 ' + dueCards.length + ' 张到期卡片，' +
        (chNames.length ? '完成“' + chNames.join(' / ') + '”挖空' : '完成挖空默写') +
        (wrongItems.length ? '与 ' + wrongItems.length + ' 道错题重做' : '');
    } else if (plan.phase === 'mock') {
      // 仿真期 D12
      includeMock = true;
      summaryText = '今天：完成 1 套全真仿真卷，并根据错题做针对性复盘';
    }

    let estimatedSeconds =
      dueCards.length * TIME_SEC.card +
      newCards.length * TIME_SEC.card +
      clozeItems.length * TIME_SEC.cloze +
      quizCount * TIME_SEC.choice +
      wrongItems.length * TIME_SEC.choice;
    if (includeMock) estimatedSeconds += estimateMockSeconds(S);

    return Object.assign({}, plan, {
      dueCards,
      newCards,
      wrongItems,
      clozeItems,
      quizCount,
      includeMock,
      estimatedSeconds,
      rolledOver: 0,
      completed: Boolean(log && log.completed),
      summaryText
    });
  }

  /**
   * 跨科目今日计划汇总 + 每日时长上限裁剪（考试近优先、低 ease 优先、其余顺延）
   */
  function getGlobalDailyPlan(loadedSubjects, opts) {
    const o = opts || {};
    const today = o.today || APP.util.toDateStr(new Date());
    const settings = APP.store.getGlobalSettings();
    const dailyMinutes = typeof o.dailyMinutes === 'number' ? o.dailyMinutes : (settings.dailyMinutes || 60);
    const budgetSec = Math.max(60, dailyMinutes * 60);

    const reg = APP.registry || [];
    const activePlans = [];

    reg.forEach((entry) => {
      const S = (loadedSubjects && loadedSubjects[entry.id]) || APP.loader.getSubject(entry.id);
      const plan = getSubjectPlan(entry.id, S, { today });
      if (plan.status !== 'active') return;
      const daily = S
        ? getDailySubjectPlan(entry.id, S, { today, now: o.now })
        : Object.assign({}, plan, {
            dueCards: [],
            newCards: [],
            wrongItems: [],
            clozeItems: [],
            quizCount: 0,
            includeMock: false,
            // 未加载科目时按 meta 缓存估算时长
            estimatedSeconds: estimateFallbackSeconds(entry.id, plan),
            rolledOver: 0,
            completed: Boolean((APP.store.getPlanLog(entry.id)[today] || {}).completed),
            summaryText: '进入查看今日复习任务'
          });
      activePlans.push(Object.assign({ name: entry.name, color: entry.color }, daily));
    });

    // 排序：未完成在前、已完成沉底；未完成中按考试日期由近到远排序
    activePlans.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (a.daysUntilExam ?? 999) - (b.daysUntilExam ?? 999);
    });

    // 按预算优先级裁剪：考试近的科目优先 → 低 ease 到期卡 → 错题 → 新卡 → 挖空/小测
    let remainingSec = budgetSec;
    let totalRolledOver = 0;

    activePlans.forEach((p) => {
      if (p.completed) return;
      if (p.estimatedSeconds <= remainingSec) {
        remainingSec -= p.estimatedSeconds;
        return;
      }

      // 科目数据已加载时做精细项级裁剪
      if (p.dueCards.length + p.newCards.length + p.wrongItems.length + p.clozeItems.length > 0) {
        let keptDue = [];
        let keptWrong = [];
        let keptNew = [];
        let keptCloze = [];
        let keptQuiz = 0;
        let rolled = 0;

        p.dueCards.forEach((c) => {
          if (remainingSec >= TIME_SEC.card) { remainingSec -= TIME_SEC.card; keptDue.push(c); }
          else rolled++;
        });
        p.wrongItems.forEach((w) => {
          if (remainingSec >= TIME_SEC.choice) { remainingSec -= TIME_SEC.choice; keptWrong.push(w); }
          else rolled++;
        });
        p.newCards.forEach((c) => {
          if (remainingSec >= TIME_SEC.card) { remainingSec -= TIME_SEC.card; keptNew.push(c); }
          else rolled++;
        });
        p.clozeItems.forEach((c) => {
          if (remainingSec >= TIME_SEC.cloze) { remainingSec -= TIME_SEC.cloze; keptCloze.push(c); }
          else rolled++;
        });
        for (let i = 0; i < p.quizCount; i++) {
          if (remainingSec >= TIME_SEC.choice) { remainingSec -= TIME_SEC.choice; keptQuiz++; }
          else rolled++;
        }

        p.dueCards = keptDue;
        p.wrongItems = keptWrong;
        p.newCards = keptNew;
        p.clozeItems = keptCloze;
        p.quizCount = keptQuiz;
        p.rolledOver = rolled;
        p.estimatedSeconds =
          keptDue.length * TIME_SEC.card +
          keptNew.length * TIME_SEC.card +
          keptWrong.length * TIME_SEC.choice +
          keptCloze.length * TIME_SEC.cloze +
          keptQuiz * TIME_SEC.choice;
        totalRolledOver += rolled;
      } else {
        // 未加载时的粗略时长截断
        const capped = Math.min(p.estimatedSeconds, remainingSec);
        const overflowCards = Math.max(0, Math.ceil((p.estimatedSeconds - capped) / TIME_SEC.card));
        p.estimatedSeconds = capped;
        p.rolledOver = overflowCards;
        remainingSec = Math.max(0, remainingSec - capped);
        totalRolledOver += overflowCards;
      }
    });

    const totalSeconds = activePlans.reduce((sum, p) => sum + (p.completed ? 0 : p.estimatedSeconds), 0);

    return {
      today,
      dailyMinutes,
      tasks: activePlans,
      totalSeconds,
      totalRolledOver
    };
  }

  function estimateFallbackSeconds(sid, plan) {
    const meta = APP.store.getMeta(sid);
    const termCount = (meta && meta.termCount) || 25;
    if (plan.isCram) return termCount * TIME_SEC.card + 10 * TIME_SEC.choice + 3 * TIME_SEC.cloze;
    if (plan.phase === 'mock') return 1800;
    return Math.ceil(termCount / 4) * TIME_SEC.card + 5 * TIME_SEC.choice;
  }

  APP.plan = {
    TIME_SEC,
    PHASE_LABELS,
    computePhaseDistribution,
    getPhaseForDay,
    getOrderedTerms,
    getNewCardsForDay,
    getSubjectPlan,
    isCramActive,
    getCramPool,
    getDailySubjectPlan,
    getGlobalDailyPlan
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.plan;
  }
})(typeof window !== 'undefined' ? window : globalThis);
