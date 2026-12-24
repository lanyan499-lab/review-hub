(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});

  const PUNCT_SPACE_RE = /[\s\u3000，。、；：？！“”‘’"'（）()《》〈〉【】\[\],.;:?!—–\-·/\\]/g;

  function normalizeForGrade(str) {
    return String(str || '').replace(PUNCT_SPACE_RE, '').toLowerCase();
  }

  function parseDefinition(def) {
    const src = String(def || '');
    const regex = /【([^】]+)】/g;
    const parts = [];
    const keywords = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(src)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', text: src.slice(lastIndex, match.index) });
      }
      const kw = match[1];
      parts.push({ type: 'blank', text: kw, blankIndex: keywords.length });
      keywords.push(kw);
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < src.length) {
      parts.push({ type: 'text', text: src.slice(lastIndex) });
    }

    return { parts, keywords, plain: src.replace(/[【】]/g, '') };
  }

  function generateCloze(term, difficulty, seedIndex) {
    const parsed = parseDefinition(term.def);
    const diff = difficulty || 'medium';

    if (diff === 'hard') {
      return {
        term,
        difficulty: 'hard',
        plainExpected: parsed.plain,
        keywords: parsed.keywords,
        parts: [],
        blanks: []
      };
    }

    const activeBlankSet = new Set();
    if (diff === 'easy') {
      const pick = parsed.keywords.length > 0
        ? (typeof seedIndex === 'number' ? seedIndex % parsed.keywords.length : Math.floor(Math.random() * parsed.keywords.length))
        : 0;
      activeBlankSet.add(pick);
    } else {
      parsed.keywords.forEach((_, idx) => activeBlankSet.add(idx));
    }

    const blanks = [];
    const parts = parsed.parts.map((p) => {
      if (p.type === 'blank' && activeBlankSet.has(p.blankIndex)) {
        const b = {
          id: blanks.length,
          answer: p.text,
          hint: diff === 'easy' ? p.text.slice(0, 1) + '...' : ''
        };
        blanks.push(b);
        return { type: 'input', blank: b };
      }
      return { type: 'text', text: p.text, isKeyword: p.type === 'blank' };
    });

    return {
      term,
      difficulty: diff,
      plainExpected: parsed.plain,
      keywords: parsed.keywords,
      parts,
      blanks
    };
  }

  function gradeBlanks(clozeObj, userInputs) {
    const results = clozeObj.blanks.map((b, idx) => {
      const raw = (userInputs[idx] || '').trim();
      const ok = normalizeForGrade(raw) === normalizeForGrade(b.answer);
      return { index: idx, expected: b.answer, actual: raw, correct: ok };
    });
    const correctCount = results.filter((r) => r.correct).length;
    const total = results.length;
    return {
      results,
      correctCount,
      total,
      allCorrect: total > 0 && correctCount === total,
      accuracy: total > 0 ? Math.round((correctCount / total) * 100) : 100
    };
  }

  function diffCharacters(expectedRaw, actualRaw) {
    const expStr = normalizeForGrade(expectedRaw);
    const actStr = normalizeForGrade(actualRaw);
    const a = Array.from(expStr);
    const b = Array.from(actStr);
    const m = a.length;
    const n = b.length;

    const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
        else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }

    const ops = [];
    let i = 0;
    let j = 0;
    let matched = 0;
    let missed = 0;
    let extra = 0;

    while (i < m && j < n) {
      if (a[i] === b[j]) {
        ops.push({ type: 'ok', char: a[i] });
        matched++;
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        ops.push({ type: 'miss', char: a[i] });
        missed++;
        i++;
      } else {
        ops.push({ type: 'extra', char: b[j] });
        extra++;
        j++;
      }
    }
    while (i < m) { ops.push({ type: 'miss', char: a[i++] }); missed++; }
    while (j < n) { ops.push({ type: 'extra', char: b[j++] }); extra++; }

    const tokens = [];
    ops.forEach((op) => {
      const last = tokens[tokens.length - 1];
      if (last && last.type === op.type) last.text += op.char;
      else tokens.push({ type: op.type, text: op.char });
    });

    const denom = Math.max(m, n, 1);
    const similarity = Math.round((matched / denom) * 100);

    return {
      tokens,
      matched,
      missed,
      extra,
      expectedLen: m,
      actualLen: n,
      similarity,
      isExact: missed === 0 && extra === 0 && m > 0
    };
  }

  APP.cloze = {
    normalizeForGrade,
    parseDefinition,
    generateCloze,
    gradeBlanks,
    diffCharacters
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.cloze;
  }
})(typeof window !== 'undefined' ? window : globalThis);
