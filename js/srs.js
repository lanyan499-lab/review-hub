(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});

  const DAY_MS = 24 * 60 * 60 * 1000;
  const TEN_MIN_MS = 10 * 60 * 1000;
  const FOUR_HOUR_MS = 4 * 60 * 60 * 1000;

  function createDefaultState() {
    return {
      ease: 2.5,
      interval: 0,
      reps: 0,
      lapses: 0,
      totalReviews: 0,
      due: 0,
      lastReview: 0
    };
  }

  /**
   * 简化 SM-2 算法 + 14 天考试封顶 + 突击模式 0.5 天上限
   * q ∈ {0: 忘记, 1: 模糊, 2: 想起, 3: 秒答}
   */
  function computeNext(prevState, q, options) {
    const opts = options || {};
    const now = typeof opts.now === 'number' ? opts.now : Date.now();
    const todayStr = opts.todayStr || APP.util.toDateStr(new Date(now));
    const examDate = opts.examDate || '';
    const cramActive = Boolean(opts.cramActive);

    const prev = Object.assign(createDefaultState(), prevState || {});
    let ease = typeof prev.ease === 'number' ? prev.ease : 2.5;
    let interval = typeof prev.interval === 'number' ? prev.interval : 0;
    let reps = typeof prev.reps === 'number' ? prev.reps : 0;
    let lapses = typeof prev.lapses === 'number' ? prev.lapses : 0;
    const totalReviews = (typeof prev.totalReviews === 'number' ? prev.totalReviews : (reps + lapses)) + 1;
    let due = now;

    if (q === 0) {
      reps = 0;
      interval = 10 / 1440;
      lapses += 1;
      due = now + TEN_MIN_MS;
    } else if (q === 1) {
      const baseInt = interval >= 1 ? interval : 0;
      interval = Math.max(1, Number((baseInt * 1.2).toFixed(2)));
      ease = Math.max(1.3, Number((ease - 0.15).toFixed(2)));
      reps = Math.max(1, reps);
    } else if (q === 2) {
      if (reps === 0) interval = 1;
      else if (reps === 1) interval = 3;
      else interval = Number((Math.max(1, interval) * ease).toFixed(2));
      reps += 1;
    } else {
      let base;
      if (reps === 0) base = 1;
      else if (reps === 1) base = 3;
      else base = Math.max(1, interval) * ease;
      interval = Number((base * 1.3).toFixed(2));
      ease = Math.max(1.3, Number((ease + 0.15).toFixed(2)));
      reps += 1;
    }

    ease = Math.max(1.3, ease);

    if (q > 0) {
      // 考前突击模式：间隔封顶 0.5 天（12 小时）
      if (cramActive) {
        interval = Math.min(interval, 0.5);
      }

      // 考试日期封顶：interval ≤ daysUntilExam - 1，且 due ≤ examDate - 1 天
      if (examDate) {
        const daysUntilExam = APP.util.diffDays(todayStr, examDate);
        if (daysUntilExam !== null && daysUntilExam >= 0) {
          if (daysUntilExam <= 1) {
            interval = Math.min(interval, cramActive ? 0.5 : 4 / 24);
            due = now + (cramActive ? Math.round(interval * DAY_MS) : FOUR_HOUR_MS);
            if (daysUntilExam === 1) {
              const prevDayEnd = APP.util.endOfDayTs(APP.util.addDays(examDate, -1));
              due = Math.min(due, prevDayEnd);
            }
          } else {
            const capDays = Math.max(0.5, daysUntilExam - 1);
            interval = Math.min(interval, capDays);
            const prevDayEnd = APP.util.endOfDayTs(APP.util.addDays(examDate, -1));
            due = Math.min(now + Math.round(interval * DAY_MS), prevDayEnd);
          }
        } else {
          due = now + Math.round(interval * DAY_MS);
        }
      } else {
        due = now + Math.round(interval * DAY_MS);
      }
    }

    return {
      ease,
      interval,
      reps,
      lapses,
      totalReviews,
      due,
      lastReview: now
    };
  }

  function formatInterval(days) {
    if (days < 0.05) return '10 分钟';
    if (days < 1) return Math.max(1, Math.round(days * 24)) + ' 小时';
    const rounded = days < 10 ? Number(days.toFixed(1)) : Math.round(days);
    return rounded + ' 天';
  }

  function getCardOptions(sid, S, opts) {
    const o = opts || {};
    const exam = APP.store.getExamConfig(sid);
    const cramActive = typeof o.cramActive === 'boolean'
      ? o.cramActive
      : (APP.plan ? APP.plan.isCramActive(sid, S, o) : exam.cram === true);
    return {
      now: typeof o.now === 'number' ? o.now : Date.now(),
      todayStr: o.todayStr || APP.util.toDateStr(new Date(typeof o.now === 'number' ? o.now : Date.now())),
      examDate: exam.examDate || '',
      cramActive
    };
  }

  function previewRatings(sid, iid, S, opts) {
    const prev = APP.store.getSrsCard(sid, iid);
    const cardOpts = getCardOptions(sid, S, opts);
    return [0, 1, 2, 3].map((q) => {
      const next = computeNext(prev, q, cardOpts);
      return formatInterval(next.interval);
    });
  }

  function reviewCard(sid, iid, q, S, opts) {
    const prev = APP.store.getSrsCard(sid, iid);
    const cardOpts = getCardOptions(sid, S, opts);
    const next = computeNext(prev, q, cardOpts);
    APP.store.setSrsCard(sid, iid, next);

    const subj = S || APP.loader.getSubject(sid);
    const term = subj && subj.terms ? subj.terms.find((t) => t.id === iid) : null;
    const wrongKey = 'card_' + iid;
    if (q === 0 && next.lapses >= 2 && term) {
      APP.store.addWrong(sid, {
        key: wrongKey,
        refId: iid,
        kind: 'card',
        title: term.title,
        chapter: term.chapter || term.module || '',
        prompt: '名词解释：' + term.title + (term.page ? '（' + term.page + '）' : ''),
        answerText: APP.util.stripBrackets(term.def)
      });
    } else if (q >= 2) {
      APP.store.recordCorrectForWrong(sid, wrongKey);
    }

    return next;
  }

  function isCardDue(sid, iid, now) {
    const ts = typeof now === 'number' ? now : Date.now();
    const state = APP.store.getSrsCard(sid, iid);
    if (!state) return true;
    return (state.due || 0) <= ts;
  }

  function getDueList(sid, S, scope, includeNotDue, opts) {
    const subj = S || APP.loader.getSubject(sid);
    if (!subj) return [];
    const now = opts && typeof opts.now === 'number' ? opts.now : Date.now();
    let pool = (subj.terms || []).slice();

    if (scope === 'fav') {
      const favs = new Set(APP.store.getFavorites(sid));
      pool = pool.filter((t) => favs.has(t.id));
    } else if (scope === 'wrong') {
      const wrongIds = new Set(APP.store.getWrongList(sid).map((w) => w.refId));
      pool = pool.filter((t) => wrongIds.has(t.id));
    } else if (scope && scope !== 'all' && scope !== 'due') {
      pool = pool.filter((t) => (t.chapter || t.module) === scope);
    }

    if (!includeNotDue) {
      pool = pool.filter((t) => isCardDue(sid, t.id, now));
    }

    return pool.sort((a, b) => {
      const sa = APP.store.getSrsCard(sid, a.id);
      const sb = APP.store.getSrsCard(sid, b.id);
      // 优先低 ease 且已到期的复习卡，其次新卡
      const da = sa ? sa.due : Number.MAX_SAFE_INTEGER - 1;
      const db = sb ? sb.due : Number.MAX_SAFE_INTEGER - 1;
      if (da !== db) return da - db;
      return (sa ? sa.ease : 2.5) - (sb ? sb.ease : 2.5);
    });
  }

  APP.srs = {
    DAY_MS,
    createDefaultState,
    computeNext,
    formatInterval,
    previewRatings,
    reviewCard,
    isCardDue,
    getDueList
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.srs;
  }
})(typeof window !== 'undefined' ? window : globalThis);
