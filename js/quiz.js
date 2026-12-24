(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});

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

  /**
   * 由 choice_points.js 手工题 + terms.js 自动生成单选题池
   */
  function buildChoicePool(moduleFilter) {
    const terms = BM.data.terms || [];
    const choices = BM.data.choicePoints || [];
    const list = [];

    // 1. 手工选择题（来自 §6.3）
    choices.forEach((cp) => {
      if (moduleFilter && moduleFilter !== 'all' && cp.module !== moduleFilter) return;
      if (!cp.question) return;
      const indexed = cp.question.options.map((text, idx) => ({ text, isCorrect: idx === cp.question.answer }));
      const mixed = shuffle(indexed);
      const ansIdx = mixed.findIndex((o) => o.isCorrect);
      list.push({
        id: 'q_choice_' + cp.id,
        refId: cp.id,
        kind: 'choice',
        module: cp.module,
        title: cp.title,
        stem: cp.question.stem,
        options: mixed.map((o) => o.text),
        answer: ansIdx,
        explain: cp.question.explain,
        verify: Boolean(cp.verify)
      });
    });

    // 2. 由名词解释自动生成单选（题干=定义挖去术语，干扰项=同模块其他术语）
    terms.forEach((t) => {
      if (moduleFilter && moduleFilter !== 'all' && t.module !== moduleFilter) return;
      const sameMod = terms.filter((o) => o.id !== t.id && o.module === t.module);
      const otherMod = terms.filter((o) => o.id !== t.id && o.module !== t.module);
      const distractors = shuffle(sameMod).concat(shuffle(otherMod)).slice(0, 3);
      const cleanDef = BM.util.stripBrackets(t.def).replace(new RegExp(t.title, 'g'), '___');
      const optionObjs = shuffle([
        { text: t.title, isCorrect: true },
        ...distractors.map((d) => ({ text: d.title, isCorrect: false }))
      ]);
      list.push({
        id: 'q_term_mc_' + t.id,
        refId: t.id,
        kind: 'choice',
        module: t.module,
        title: t.title + '（概念单选）',
        stem: '以下描述对应的运动生物力学概念是（ ）：“' + cleanDef + '”',
        options: optionObjs.map((o) => o.text),
        answer: optionObjs.findIndex((o) => o.isCorrect),
        explain: '正确概念为【' + t.title + '】' + (t.page ? '（' + t.page + '）' : '') + '：' + BM.util.stripBrackets(t.def),
        verify: Boolean(t.verify)
      });
    });

    return shuffle(list);
  }

  function buildTrueFalsePool(moduleFilter) {
    const bank = BM.data.trueFalseBank || [];
    const filtered = bank.filter((it) => !moduleFilter || moduleFilter === 'all' || it.module === moduleFilter);
    return shuffle(filtered).map((it) => ({
      id: 'q_tf_' + it.id,
      refId: it.refId || it.id,
      kind: 'tf',
      module: it.module,
      title: '判断题（' + BM.util.getModule(it.module).shortName + '）',
      stem: it.statement,
      answer: it.answer, // boolean
      explain: it.explain
    }));
  }

  function buildFillPool(moduleFilter) {
    const bank = BM.data.fillBank || [];
    const filtered = bank.filter((it) => !moduleFilter || moduleFilter === 'all' || it.module === moduleFilter);
    return shuffle(filtered).map((it) => ({
      id: 'q_fill_' + it.id,
      refId: it.refId || it.id,
      kind: 'fill',
      module: it.module,
      title: '填空题（' + BM.util.getModule(it.module).shortName + '）',
      stem: it.prompt,
      blanks: it.blanks,
      aliases: it.aliases || null,
      explain: it.explain
    }));
  }

  function buildShortPool(moduleFilter) {
    const principles = BM.data.principles || [];
    const filtered = principles.filter((p) => !moduleFilter || moduleFilter === 'all' || p.module === moduleFilter);
    return shuffle(filtered).map((p) => ({
      id: 'q_short_' + p.id,
      refId: p.id,
      kind: 'short',
      module: p.module,
      title: p.title,
      page: p.page,
      stem: p.title + (p.page ? '（' + p.page + '）' : ''),
      points: p.points.slice(),
      verify: Boolean(p.verify)
    }));
  }

  function buildTermWritePool(moduleFilter) {
    const terms = BM.data.terms || [];
    const filtered = terms.filter((t) => !moduleFilter || moduleFilter === 'all' || t.module === moduleFilter);
    return shuffle(filtered).map((t) => ({
      id: 'q_term_write_' + t.id,
      refId: t.id,
      kind: 'term',
      module: t.module,
      title: t.title,
      page: t.page,
      stem: '请写出名词解释：' + t.title + (t.page ? '（' + t.page + '）' : ''),
      defRaw: t.def,
      expectedPlain: BM.util.stripBrackets(t.def),
      verify: Boolean(t.verify),
      flag: t.flag || ''
    }));
  }

  function buildCalcPool(count, g) {
    // 优先保证核心原题与纲要应用计算题
    const coreIds = ['k01', 'k02', 'k03', 'k07', 'k08'];
    const extraIds = shuffle(['k04', 'k05', 'k06']);
    const order = shuffle(coreIds).concat(extraIds).slice(0, count);
    return order.map((tid, idx) => {
      const prob = BM.calc.generateProblem(tid, { useOriginal: false, g });
      return {
        id: 'q_calc_' + tid + '_' + idx,
        refId: tid,
        kind: 'calc',
        module: prob.module,
        title: prob.title,
        stem: prob.prompt,
        problem: prob
      };
    });
  }

  /**
   * 仿真卷生成器（严格按 §4.5 与 §8：名词 10 + 单选 10 + 简答 5 + 计算 3 = 28 题）
   */
  function generateMockPaper(g) {
    const terms = buildTermWritePool('all').slice(0, 10);
    // 单选优先纳入 §6.3 手工题与术语自动题，确保 10 题
    const choices = buildChoicePool('all').slice(0, 10);
    const shorts = buildShortPool('all').slice(0, 5);
    const calcs = buildCalcPool(3, g);

    return {
      mode: 'mock',
      name: '《运动生物力学》全真仿真卷',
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
   * 自定义组卷生成器
   */
  function generateCustomPaper(opts) {
    const options = opts || {};
    const types = options.types && options.types.length ? options.types : ['choice', 'tf', 'fill', 'short'];
    const total = Math.max(1, Math.min(40, Number(options.count) || 10));
    const mod = options.module || 'all';
    const g = options.g || 9.8;

    const pools = {
      choice: buildChoicePool(mod),
      tf: buildTrueFalsePool(mod),
      fill: buildFillPool(mod),
      short: buildShortPool(mod),
      term: buildTermWritePool(mod),
      calc: buildCalcPool(6, g)
    };

    const selected = [];
    let guard = 0;
    while (selected.length < total && guard < 100) {
      let addedAny = false;
      for (let i = 0; i < types.length && selected.length < total; i++) {
        const tp = types[i];
        if (pools[tp] && pools[tp].length > 0) {
          selected.push(pools[tp].shift());
          addedAny = true;
        }
      }
      if (!addedAny) break;
      guard++;
    }

    return {
      mode: 'custom',
      name: options.name || '自定义专项自测',
      questions: selected
    };
  }

  /**
   * 从错题本重建专项测验
   */
  function generateWrongPaper(g) {
    const wrongList = BM.store.getWrongList();
    const questions = [];

    wrongList.forEach((w) => {
      if (w.kind === 'choice') {
        const cp = (BM.data.choicePoints || []).find((c) => c.id === w.refId);
        if (cp && cp.question) {
          const indexed = cp.question.options.map((text, idx) => ({ text, isCorrect: idx === cp.question.answer }));
          const mixed = shuffle(indexed);
          questions.push({
            id: w.key,
            wrongKey: w.key,
            refId: cp.id,
            kind: 'choice',
            module: cp.module,
            title: cp.title,
            stem: cp.question.stem,
            options: mixed.map((o) => o.text),
            answer: mixed.findIndex((o) => o.isCorrect),
            explain: cp.question.explain
          });
          return;
        }
        const term = (BM.data.terms || []).find((t) => t.id === w.refId);
        if (term) {
          const pool = buildChoicePool('all').find((q) => q.refId === term.id && q.id.startsWith('q_term_mc_'));
          if (pool) {
            pool.wrongKey = w.key;
            questions.push(pool);
            return;
          }
        }
      }

      if (w.kind === 'tf') {
        const tf = (BM.data.trueFalseBank || []).find((x) => ('q_tf_' + x.id) === w.key || x.refId === w.refId);
        if (tf) {
          questions.push({
            id: w.key,
            wrongKey: w.key,
            refId: tf.refId || tf.id,
            kind: 'tf',
            module: tf.module,
            title: w.title,
            stem: tf.statement,
            answer: tf.answer,
            explain: tf.explain
          });
          return;
        }
      }

      if (w.kind === 'fill') {
        const fl = (BM.data.fillBank || []).find((x) => ('q_fill_' + x.id) === w.key || x.refId === w.refId);
        if (fl) {
          questions.push({
            id: w.key,
            wrongKey: w.key,
            refId: fl.refId || fl.id,
            kind: 'fill',
            module: fl.module,
            title: w.title,
            stem: fl.prompt,
            blanks: fl.blanks,
            aliases: fl.aliases || null,
            explain: fl.explain
          });
          return;
        }
      }

      if (w.kind === 'short') {
        const p = (BM.data.principles || []).find((x) => x.id === w.refId);
        if (p) {
          questions.push({
            id: w.key,
            wrongKey: w.key,
            refId: p.id,
            kind: 'short',
            module: p.module,
            title: p.title,
            stem: p.title + (p.page ? '（' + p.page + '）' : ''),
            points: p.points.slice()
          });
          return;
        }
      }

      if (w.kind === 'calc') {
        const prob = BM.calc.generateProblem(w.refId || 'k01', { useOriginal: false, g });
        questions.push({
          id: w.key,
          wrongKey: w.key,
          refId: prob.templateId,
          kind: 'calc',
          module: prob.module,
          title: prob.title,
          stem: prob.prompt,
          problem: prob
        });
        return;
      }

      // 闪卡 / 挖空 / 名词默写错题：以名词默写形式重测
      const term = (BM.data.terms || []).find((t) => t.id === w.refId);
      if (term) {
        questions.push({
          id: w.key,
          wrongKey: w.key,
          refId: term.id,
          kind: 'term',
          module: term.module,
          title: term.title,
          page: term.page,
          stem: '【错题重默】请写出名词解释：' + term.title + (term.page ? '（' + term.page + '）' : ''),
          defRaw: term.def,
          expectedPlain: BM.util.stripBrackets(term.def)
        });
      }
    });

    return {
      mode: 'wrong',
      name: '错题本专项重练',
      questions
    };
  }

  function gradeFill(q, userValues) {
    const norm = BM.cloze.normalizeForGrade;
    const checks = q.blanks.map((expected, idx) => {
      const val = norm(userValues[idx] || '');
      const aliasList = (q.aliases && q.aliases[idx]) ? q.aliases[idx] : [expected];
      const ok = aliasList.some((cand) => norm(cand) === val);
      return { expected, actual: userValues[idx] || '', correct: ok };
    });
    const hit = checks.filter((c) => c.correct).length;
    return {
      checks,
      ratio: q.blanks.length ? hit / q.blanks.length : 1,
      correct: hit === q.blanks.length
    };
  }

  BM.quiz = {
    buildChoicePool,
    buildTrueFalsePool,
    buildFillPool,
    buildShortPool,
    buildTermWritePool,
    buildCalcPool,
    generateMockPaper,
    generateCustomPaper,
    generateWrongPaper,
    gradeFill
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BM.quiz;
  }
})(typeof window !== 'undefined' ? window : globalThis);
