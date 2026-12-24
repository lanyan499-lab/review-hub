(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});

  const DAY_MS = 24 * 60 * 60 * 1000;
  const TEN_MIN_MS = 10 * 60 * 1000;

  function createDefaultState() {
    return {
      ease: 2.5,
      interval: 0, // 天
      reps: 0,
      due: 0,
      lapses: 0,
      lastReview: 0
    };
  }

  /**
   * 简化 SM-2 算法（严格按 §4.3 规格）
   * q ∈ {0: 忘记, 1: 模糊, 2: 想起, 3: 秒答}
   */
  function computeNext(prevState, q, options) {
    const opts = options || {};
    const now = typeof opts.now === 'number' ? opts.now : Date.now();
    const cramMode = Boolean(opts.cramMode);
    const prev = Object.assign(createDefaultState(), prevState || {});

    let ease = typeof prev.ease === 'number' ? prev.ease : 2.5;
    let interval = typeof prev.interval === 'number' ? prev.interval : 0;
    let reps = typeof prev.reps === 'number' ? prev.reps : 0;
    let lapses = typeof prev.lapses === 'number' ? prev.lapses : 0;
    let due = now;

    if (q === 0) {
      // 忘记：reps 归零，10 分钟后再看
      reps = 0;
      interval = 10 / 1440;
      lapses += 1;
      due = now + TEN_MIN_MS;
    } else if (q === 1) {
      // 模糊：interval = max(1天, interval × 1.2)，ease - 0.15
      const baseInt = interval >= 1 ? interval : 0;
      interval = Math.max(1, Number((baseInt * 1.2).toFixed(2)));
      ease = Math.max(1.3, Number((ease - 0.15).toFixed(2)));
      reps = Math.max(1, reps);
      if (cramMode) interval = Math.min(interval, 2);
      due = now + Math.round(interval * DAY_MS);
    } else if (q === 2) {
      // 想起：1天 -> 3天 -> interval × ease
      if (reps === 0) {
        interval = 1;
      } else if (reps === 1) {
        interval = 3;
      } else {
        interval = Number((Math.max(1, interval) * ease).toFixed(2));
      }
      reps += 1;
      if (cramMode) interval = Math.min(interval, 2);
      due = now + Math.round(interval * DAY_MS);
    } else {
      // 秒答（q === 3）：同上再 × 1.3，ease + 0.15
      let base;
      if (reps === 0) {
        base = 1;
      } else if (reps === 1) {
        base = 3;
      } else {
        base = Math.max(1, interval) * ease;
      }
      interval = Number((base * 1.3).toFixed(2));
      ease = Math.max(1.3, Number((ease + 0.15).toFixed(2)));
      reps += 1;
      if (cramMode) interval = Math.min(interval, 2);
      due = now + Math.round(interval * DAY_MS);
    }

    ease = Math.max(1.3, ease);

    return {
      ease,
      interval,
      reps,
      lapses,
      due,
      lastReview: now
    };
  }

  function formatInterval(days) {
    if (days < 0.05) return '10 分钟';
    if (days < 1) return Math.round(days * 24) + ' 小时';
    const rounded = days < 10 ? Number(days.toFixed(1)) : Math.round(days);
    return rounded + ' 天';
  }

  function previewRatings(cardId, cramMode) {
    const prev = BM.store ? BM.store.getSrsCard(cardId) : null;
    return [0, 1, 2, 3].map((q) => {
      const next = computeNext(prev, q, { cramMode });
      return formatInterval(next.interval);
    });
  }

  function reviewCard(cardId, q) {
    const settings = BM.store.getSettings();
    const prev = BM.store.getSrsCard(cardId);
    const next = computeNext(prev, q, { cramMode: settings.cramMode });
    BM.store.setSrsCard(cardId, next);

    // 关联错题本规则（§4.8）：评“忘记”≥2 次自动进错题本；评“想起/秒答”累计答对 3 次自动移出
    const term = (BM.data.terms || []).find((t) => t.id === cardId);
    const wrongKey = 'card_' + cardId;
    if (q === 0 && next.lapses >= 2 && term) {
      BM.store.addWrong({
        key: wrongKey,
        refId: cardId,
        kind: 'card',
        title: term.title,
        module: term.module,
        prompt: '名词解释：' + term.title + (term.page ? '（' + term.page + '）' : ''),
        answerText: BM.util.stripBrackets(term.def)
      });
    } else if (q >= 2) {
      BM.store.recordCorrectForWrong(wrongKey);
    }

    if (BM.app && BM.app.updateNavBadges) BM.app.updateNavBadges();
    return next;
  }

  function isCardDue(cardId, now) {
    const ts = typeof now === 'number' ? now : Date.now();
    const state = BM.store ? BM.store.getSrsCard(cardId) : null;
    if (!state) return true; // 新卡默认纳入待复习
    return (state.due || 0) <= ts;
  }

  /**
   * 获取到期闪卡列表
   * scope: 'all' | 'fav' | 'wrong' | moduleId
   */
  function getDueList(scope, includeNotDue) {
    const terms = (BM.data && BM.data.terms) || [];
    const now = Date.now();
    let pool = terms.slice();

    if (scope === 'fav') {
      const favs = new Set(BM.store.getFavorites());
      pool = pool.filter((t) => favs.has(t.id));
    } else if (scope === 'wrong') {
      const wrongIds = new Set(
        BM.store.getWrongList()
          .map((w) => w.refId)
          .filter(Boolean)
      );
      pool = pool.filter((t) => wrongIds.has(t.id));
    } else if (scope && scope !== 'all' && scope !== 'due') {
      pool = pool.filter((t) => t.module === scope);
    }

    if (!includeNotDue) {
      pool = pool.filter((t) => isCardDue(t.id, now));
    }

    // 优先排序：已学过且到期 > 新卡 > 未到期按到期时间升序
    return pool.sort((a, b) => {
      const sa = BM.store.getSrsCard(a.id);
      const sb = BM.store.getSrsCard(b.id);
      const da = sa ? sa.due : Number.MAX_SAFE_INTEGER - 1;
      const db = sb ? sb.due : Number.MAX_SAFE_INTEGER - 1;
      return da - db;
    });
  }

  BM.srs = {
    createDefaultState,
    computeNext,
    formatInterval,
    previewRatings,
    reviewCard,
    isCardDue,
    getDueList
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BM.srs;
  }
})(typeof window !== 'undefined' ? window : globalThis);
