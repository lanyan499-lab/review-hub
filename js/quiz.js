(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function inScope(item, scope) {
    if (!scope || scope === 'all') return true;
    return (item.chapter || item.module) === scope;
  }

  function buildChoicePool(S, scope) {
    const terms = (S && S.terms) || [];
    const choices = (S && S.choicePoints) || [];
    const list = [];

    choices.forEach((cp) => {
      if (!inScope(cp, scope)) return;
      const mcqs = cp.question ? [cp.question] : (Array.isArray(cp.mcq) ? cp.mcq : []);
      mcqs.forEach((q, qi) => {
        const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
        const mixed = shuffle(indexed);
        list.push({
          id: 'q_choice_' + cp.id + (qi ? '_' + qi : ''),
          refId: cp.id,
          kind: 'choice',
          chapter: cp.chapter || cp.module || '',
          title: cp.title,
          stem: q.stem,
          options: mixed.map((o) => o.text),
          answer: mixed.findIndex((o) => o.isCorrect),
          explain: q.explain || cp.content || '',
          verify: Boolean(cp.verify)
        });
      });
    });

    // 从名词解释自动生成单选（至少有 4 个术语时）
    if (terms.length >= 4) {
      terms.forEach((t) => {
        if (!inScope(t, scope)) return;
        const ch = t.chapter || t.module;
        const sameCh = terms.filter((o) => o.id !== t.id && (o.chapter || o.module) === ch);
        const otherCh = terms.filter((o) => o.id !== t.id && (o.chapter || o.module) !== ch);
        const distractors = shuffle(sameCh).concat(shuffle(otherCh)).slice(0, 3);
        const cleanDef = APP.util.stripBrackets(t.def).replace(new RegExp(t.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '___');
        const optionObjs = shuffle([
          { text: t.title, isCorrect: true },
          ...distractors.map((d) => ({ text: d.title, isCorrect: false }))
        ]);
        list.push({
          id: 'q_term_mc_' + t.id,
          refId: t.id,
          kind: 'choice',
          chapter: ch,
          title: t.title + '（概念单选）',
          stem: '以下描述对应的概念是（ ）：“' + cleanDef + '”',
          options: optionObjs.map((o) => o.text),
          answer: optionObjs.findIndex((o) => o.isCorrect),
          explain: '正确概念为【' + t.title + '】' + (t.page ? '（' + t.page + '）' : '') + '：' + APP.util.stripBrackets(t.def),
          verify: Boolean(t.verify)
        });
      });
    }

    return shuffle(list);
  }

  function buildTrueFalsePool(S, scope) {
    const bank = (S && S.trueFalseBank) || [];
    return shuffle(bank.filter((it) => inScope(it, scope))).map((it) => ({
      id: 'q_tf_' + it.id,
      refId: it.refId || it.id,
      kind: 'tf',
      chapter: it.chapter || it.module || '',
      title: '判断题',
      stem: it.statement,
      answer: Boolean(it.answer),
      explain: it.explain || ''
    }));
  }

  function buildFillPool(S, scope) {
    const bank = (S && S.fillBank) || [];
    return shuffle(bank.filter((it) => inScope(it, scope))).map((it) => ({
      id: 'q_fill_' + it.id,
      refId: it.refId || it.id,
      kind: 'fill',
      chapter: it.chapter || it.module || '',
      title: '填空题',
      stem: it.prompt || it.stem || '',
      blanks: Array.isArray(it.blanks) ? it.blanks : [it.answer || ''],
      aliases: it.aliases || null,
      explain: it.explain || ''
    }));
  }

  function buildShortPool(S, scope) {
    const principles = (S && S.principles) || [];
    return shuffle(principles.filter((p) => inScope(p, scope))).map((p) => ({
      id: 'q_short_' + p.id,
      refId: p.id,
      kind: 'short',
      chapter: p.chapter || p.module || '',
      title: p.title,
      page: p.page,
      stem: p.prompt || (p.title + (p.page ? '（' + p.page + '）' : '')),
      table: p.table || null,
      points: (p.points || []).slice(),
      verify: Boolean(p.verify)
    }));
  }

  function buildTermWritePool(S, scope) {
    const terms = (S && S.terms) || [];
    return shuffle(terms.filter((t) => inScope(t, scope))).map((t) => ({
      id: 'q_term_write_' + t.id,
      refId: t.id,
      kind: 'term',
      chapter: t.chapter || t.module || '',
      title: t.title,
      page: t.page,
      stem: '请写出名词解释：' + t.title + (t.page ? '（' + t.page + '）' : ''),
      defRaw: t.def,
      expectedPlain: APP.util.stripBrackets(t.def),
      verify: Boolean(t.verify),
      flag: t.flag || ''
    }));
  }

  function buildCalcPool(S, scope, count, g) {
    if (!S || !S.manifest || !S.manifest.hasCalc || !(S.calc || []).length) return [];
    const pool = shuffle(S.calc.filter((k) => inScope(k, scope)));
    return pool.slice(0, count).map((tpl, idx) => {
      const prob = APP.calc.generateProblem(S, tpl.id, { useOriginal: false, g });
      return {
        id: 'q_calc_' + tpl.id + '_' + idx,
        refId: tpl.id,
        kind: 'calc',
        chapter: prob.chapter,
        title: prob.title,
        stem: prob.prompt,
        problem: prob
      };
    });
  }

  /**
   * 仿真卷生成器：严格按照 S.manifest.examBlueprint 组卷
   */
  function generateMockPaper(S, g) {
    const bp = (S && S.manifest && S.manifest.examBlueprint) || { term: 10, choice: 10, short: 5, calc: 0 };
    const hasCalc = Boolean(S && S.manifest && S.manifest.hasCalc);
    const terms = buildTermWritePool(S, 'all').slice(0, bp.term || 0);
    const choices = buildChoicePool(S, 'all').slice(0, bp.choice || 0);
    const shorts = buildShortPool(S, 'all').slice(0, bp.short || 0);
    const calcs = hasCalc ? buildCalcPool(S, 'all', bp.calc || 0, g) : [];

    return {
      mode: 'mock',
      name: (S && S.manifest ? S.manifest.name : '') + ' · 仿真卷',
      questions: [...terms, ...choices, ...shorts, ...calcs],
      counts: {
        term: terms.length,
        choice: choices.length,
        short: shorts.length,
        calc: calcs.length
      }
    };
  }

  /**
   * 小测验（作用域可为整科或单章）
   */
  function generateScopeQuiz(S, scope, count, g) {
    const target = count || 10;
    const pools = {
      choice: buildChoicePool(S, scope),
      tf: buildTrueFalsePool(S, scope),
      fill: buildFillPool(S, scope),
      short: buildShortPool(S, scope)
    };
    const order = ['choice', 'tf', 'fill', 'short'];
    const selected = [];
    let guard = 0;
    while (selected.length < target && guard < 120) {
      let added = false;
      for (const tp of order) {
        if (selected.length >= target) break;
        if (pools[tp].length > 0) {
          selected.push(pools[tp].shift());
          added = true;
        }
      }
      if (!added) break;
      guard++;
    }
    return { mode: 'quiz', name: '小测验', questions: selected };
  }

  /**
   * 15 分钟考前快测（§4.5：10 选择 + 3 名词默写）
   */
  function generateCramQuickTest(S) {
    const choices = buildChoicePool(S, 'all').slice(0, 10);
    const terms = buildTermWritePool(S, 'all').slice(0, 3);
    return {
      mode: 'cram_test',
      name: '15 分钟考前快测',
      questions: [...choices, ...terms]
    };
  }

  /**
   * 错题本专项测验
   */
  function generateWrongPaper(sid, S, g) {
    const wrongList = APP.store.getWrongList(sid);
    const questions = [];

    wrongList.forEach((w) => {
      if (w.kind === 'choice') {
        const cp = (S.choicePoints || []).find((c) => c.id === w.refId);
        const q = cp && (cp.question || (cp.mcq && cp.mcq[0]));
        if (q) {
          const mixed = shuffle(q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer })));
          questions.push({
            id: w.key, wrongKey: w.key, refId: cp.id, kind: 'choice', chapter: cp.chapter || '',
            title: cp.title, stem: q.stem, options: mixed.map((o) => o.text),
            answer: mixed.findIndex((o) => o.isCorrect), explain: q.explain || cp.content || ''
          });
          return;
        }
      }
      if (w.kind === 'tf') {
        const tf = (S.trueFalseBank || []).find((x) => ('q_tf_' + x.id) === w.key || x.refId === w.refId);
        if (tf) {
          questions.push({
            id: w.key, wrongKey: w.key, refId: tf.refId || tf.id, kind: 'tf', chapter: tf.chapter || '',
            title: w.title, stem: tf.statement, answer: Boolean(tf.answer), explain: tf.explain || ''
          });
          return;
        }
      }
      if (w.kind === 'fill') {
        const fl = (S.fillBank || []).find((x) => ('q_fill_' + x.id) === w.key || x.refId === w.refId);
        if (fl) {
          questions.push({
            id: w.key, wrongKey: w.key, refId: fl.refId || fl.id, kind: 'fill', chapter: fl.chapter || '',
            title: w.title, stem: fl.prompt || fl.stem || '',
            blanks: Array.isArray(fl.blanks) ? fl.blanks : [fl.answer || ''],
            aliases: fl.aliases || null, explain: fl.explain || ''
          });
          return;
        }
      }
      if (w.kind === 'short') {
        const p = (S.principles || []).find((x) => x.id === w.refId);
        if (p) {
          questions.push({
            id: w.key, wrongKey: w.key, refId: p.id, kind: 'short', chapter: p.chapter || '',
            title: p.title, stem: p.title, points: (p.points || []).slice()
          });
          return;
        }
      }
      if (w.kind === 'calc' && S.manifest && S.manifest.hasCalc) {
        const prob = APP.calc.generateProblem(S, w.refId, { useOriginal: false, g });
        if (prob) {
          questions.push({
            id: w.key, wrongKey: w.key, refId: prob.templateId, kind: 'calc', chapter: prob.chapter,
            title: prob.title, stem: prob.prompt, problem: prob
          });
          return;
        }
      }
      const term = (S.terms || []).find((t) => t.id === w.refId);
      if (term) {
        questions.push({
          id: w.key, wrongKey: w.key, refId: term.id, kind: 'term', chapter: term.chapter || '',
          title: term.title, page: term.page, stem: '请默写名词解释：' + term.title,
          defRaw: term.def, expectedPlain: APP.util.stripBrackets(term.def)
        });
      }
    });

    return { mode: 'wrong', name: '错题本专项重练', questions };
  }

  function gradeFill(q, userValues) {
    const norm = APP.cloze.normalizeForGrade;
    const checks = q.blanks.map((expected, idx) => {
      const val = norm(userValues[idx] || '');
      const aliasList = (q.aliases && q.aliases[idx]) ? q.aliases[idx] : [expected];
      const ok = aliasList.some((cand) => norm(cand) === val);
      return { expected, actual: userValues[idx] || '', correct: ok };
    });
    const hit = checks.filter((c) => c.correct).length;
    return { checks, ratio: q.blanks.length ? hit / q.blanks.length : 1, correct: hit === q.blanks.length };
  }

  APP.quiz = {
    buildChoicePool,
    buildTrueFalsePool,
    buildFillPool,
    buildShortPool,
    buildTermWritePool,
    buildCalcPool,
    generateMockPaper,
    generateScopeQuiz,
    generateCramQuickTest,
    generateWrongPaper,
    gradeFill
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.quiz;
  }
})(typeof window !== 'undefined' ? window : globalThis);
