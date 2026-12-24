(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  BM.views.cloze = function renderCloze(container, params) {
    const isDaily = params.get('daily') === '1';
    const initialId = params.get('id') || '';
    const terms = BM.data.terms || [];

    function pickDailyTerms() {
      // 优先挑选未掌握或错题中的名词，共 5 题
      const shuffled = terms.slice().sort((a, b) => {
        const ma = BM.store.isMastered(a.id) ? 1 : 0;
        const mb = BM.store.isMastered(b.id) ? 1 : 0;
        if (ma !== mb) return ma - mb;
        return Math.random() - 0.5;
      });
      return shuffled.slice(0, 5);
    }

    const state = {
      difficulty: params.get('diff') || 'medium', // easy | medium | hard
      module: 'all',
      queue: isDaily ? pickDailyTerms() : terms.slice(),
      index: 0,
      submitted: false,
      result: null,
      userInputs: [],
      hardText: '',
      seed: 0,
      dailyPassed: 0
    };

    if (initialId) {
      const idx = state.queue.findIndex((t) => t.id === initialId);
      if (idx >= 0) state.index = idx;
    }

    function rebuildQueue(keepCurrentId) {
      if (isDaily) return;
      const prevId = keepCurrentId && state.queue[state.index] ? state.queue[state.index].id : '';
      state.queue = state.module === 'all'
        ? terms.slice()
        : terms.filter((t) => t.module === state.module);
      const found = prevId ? state.queue.findIndex((t) => t.id === prevId) : -1;
      state.index = found >= 0 ? found : 0;
      resetAttempt();
    }

    function resetAttempt() {
      state.submitted = false;
      state.result = null;
      state.userInputs = [];
      state.hardText = '';
      state.seed += 1;
    }

    function currentTerm() {
      return state.queue[state.index] || null;
    }

    function paint() {
      const term = currentTerm();
      const modules = BM.data.modules;

      const dailyBanner = isDaily
        ? '<div class="exam-tip-bar" style="margin-bottom:14px">' +
            '<span><strong>今日复习 2/3：</strong>挖空默写（第 ' + Math.min(state.index + 1, state.queue.length) + '/' + state.queue.length + ' 题）→ 下一步：5 道选择</span>' +
            '<a href="#/quiz?daily=1" class="btn btn-sm btn-primary">进入下一步：5 道选择 →</a>' +
          '</div>'
        : '';

      if (!term) {
        container.innerHTML =
          '<div class="page-head"><div><h1 class="page-title">挖空默写</h1></div></div>' +
          dailyBanner +
          '<div class="card empty-state">' +
            '<strong>🎉 本轮挖空默写完成！</strong>' +
            '<p style="margin-bottom:16px">共完成 ' + state.queue.length + ' 道名词解释默写。</p>' +
            '<div class="btn-group" style="justify-content:center">' +
              (isDaily
                ? '<a href="#/quiz?daily=1" class="btn btn-accent">下一步：5 道单选自测 →</a>'
                : '<button type="button" id="restartClozeBtn" class="btn btn-primary">再练一轮</button>') +
              '<a href="#/" class="btn">返回首页</a>' +
            '</div>' +
          '</div>';
        const restartBtn = container.querySelector('#restartClozeBtn');
        if (restartBtn) {
          restartBtn.addEventListener('click', () => {
            state.index = 0;
            resetAttempt();
            paint();
          });
        }
        return;
      }

      const mod = BM.util.getModule(term.module);
      const clozeObj = BM.cloze.generateCloze(term, state.difficulty, state.seed);

      let workAreaHtml = '';
      if (state.difficulty === 'hard') {
        workAreaHtml =
          '<div style="margin-bottom:10px;font-size:0.9rem;color:var(--text-secondary)">' +
            '请根据术语名称<strong>整段默写原文定义</strong>（判分忽略标点与空格，提交后生成逐字 Diff）：' +
          '</div>' +
          '<textarea id="clozeHardInput" class="cloze-textarea" placeholder="在此默写“' + BM.util.escapeHtml(term.title) + '”的完整定义..."' + (state.submitted ? ' readonly' : '') + '>' +
            BM.util.escapeHtml(state.hardText) +
          '</textarea>';

        if (state.submitted && state.result) {
          const diff = state.result;
          const diffHtml = diff.tokens.map((tk) => {
            const cls = tk.type === 'ok' ? 'diff-ok' : (tk.type === 'miss' ? 'diff-miss' : 'diff-extra');
            return '<span class="' + cls + '">' + BM.util.escapeHtml(tk.text) + '</span>';
          }).join('');

          workAreaHtml +=
            '<div style="margin-top:14px">' +
              '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">' +
                '<strong>逐字比对结果 · 相似度 <span class="tabular" style="font-size:1.15rem;color:' + (diff.similarity >= 90 ? 'var(--success)' : 'var(--danger)') + '">' + diff.similarity + '%</span></strong>' +
                '<span style="font-size:0.82rem;color:var(--text-muted)">' +
                  '<span class="diff-ok">绿=正确(' + diff.matched + ')</span> · ' +
                  '<span class="diff-miss">红=漏字(' + diff.missed + ')</span> · ' +
                  '<span class="diff-extra">删除线=多字(' + diff.extra + ')</span>' +
                '</span>' +
              '</div>' +
              '<div class="diff-box">' + diffHtml + '</div>' +
              '<div class="detail-block" style="margin-top:10px">' +
                '<div class="detail-block-title">标准原文对照</div>' +
                '<div>' + BM.util.highlightDef(term.def) + '</div>' +
              '</div>' +
            '</div>';
        }
      } else {
        const sentenceHtml = clozeObj.parts.map((part) => {
          if (part.type === 'input') {
            const b = part.blank;
            const val = state.userInputs[b.id] || '';
            let cls = 'cloze-input';
            if (state.submitted && state.result) {
              cls += state.result.results[b.id].correct ? ' is-correct' : ' is-wrong';
            }
            const widthCh = Math.max(6, Math.min(18, b.answer.length * 2 + 2));
            return (
              '<input type="text" class="' + cls + '" data-blank-id="' + b.id + '" ' +
              'style="width:' + widthCh + 'ch" ' +
              'placeholder="' + BM.util.escapeHtml(b.hint || '填写关键词') + '" ' +
              'value="' + BM.util.escapeHtml(val) + '" ' +
              (state.submitted ? 'readonly ' : '') +
              'aria-label="第 ' + (b.id + 1) + ' 空" />'
            );
          }
          if (part.isKeyword) {
            return '<mark class="kw">' + BM.util.escapeHtml(part.text) + '</mark>';
          }
          return BM.util.escapeHtml(part.text);
        }).join('');

        workAreaHtml =
          '<div class="cloze-sentence">' + sentenceHtml + '</div>' +
          (state.difficulty === 'easy'
            ? '<p style="font-size:0.82rem;color:var(--text-muted);margin-top:8px">提示：易档仅挖 1 个核心关键词，输入框内已给出首字提示。</p>'
            : '<p style="font-size:0.82rem;color:var(--text-muted);margin-top:8px">提示：中档挖去全部核心关键词，严格按原文判分（忽略标点与空格）。</p>');

        if (state.submitted && state.result) {
          const r = state.result;
          workAreaHtml +=
            '<div class="detail-block" style="margin-top:12px;border-color:' + (r.allCorrect ? 'var(--success)' : 'var(--danger)') + '">' +
              '<div class="detail-block-title" style="color:' + (r.allCorrect ? 'var(--success)' : 'var(--danger)') + '">' +
                (r.allCorrect ? '✅ 全部答对！' : '❌ 命中 ' + r.correctCount + ' / ' + r.total + ' 空') +
              '</div>' +
              '<div style="font-size:0.95rem">' + BM.util.highlightDef(term.def) + '</div>' +
            '</div>';
        }
      }

      container.innerHTML =
        '<div class="page-head">' +
          '<div>' +
            '<h1 class="page-title">挖空默写</h1>' +
            '<p class="page-sub">专攻名词解释逐字背诵 · 自动识别原文【关键词】</p>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<span class="badge badge-neutral tabular">第 ' + (state.index + 1) + ' / ' + state.queue.length + ' 题</span>' +
            (!isDaily
              ? '<select id="clozeTermJump" class="input-select" style="height:34px;font-size:0.84rem" aria-label="跳转指定名词">' +
                  state.queue.map((t, i) =>
                    '<option value="' + i + '"' + (i === state.index ? ' selected' : '') + '>' + (i + 1) + '. ' + BM.util.escapeHtml(t.title) + '</option>'
                  ).join('') +
                '</select>'
              : '') +
          '</div>' +
        '</div>' +
        dailyBanner +

        '<div class="filter-bar">' +
          '<button type="button" class="pill ' + (state.difficulty === 'easy' ? 'active' : '') + '" data-diff="easy">易 · 挖 1 词（首字提示）</button>' +
          '<button type="button" class="pill ' + (state.difficulty === 'medium' ? 'active' : '') + '" data-diff="medium">中 · 挖全部关键词</button>' +
          '<button type="button" class="pill ' + (state.difficulty === 'hard' ? 'active' : '') + '" data-diff="hard">难 · 整段默写 Diff</button>' +
          (!isDaily
            ? '<select id="clozeModSelect" class="input-select" style="height:34px;font-size:0.84rem;margin-left:auto" aria-label="按模块筛选挖空">' +
                '<option value="all">全部模块 (' + terms.length + ')</option>' +
                modules.map((m) =>
                  '<option value="' + m.id + '"' + (state.module === m.id ? ' selected' : '') + '>' + BM.util.escapeHtml(m.shortName) + '</option>'
                ).join('') +
              '</select>'
            : '') +
        '</div>' +

        '<div class="card">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:14px">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">' +
              '<span class="badge badge-module" style="background:' + mod.color + '">' + BM.util.escapeHtml(mod.shortName) + '</span>' +
              '<h2 style="font-size:1.25rem">' + BM.util.escapeHtml(term.title) + '</h2>' +
              (term.page ? '<span class="badge badge-page">' + BM.util.escapeHtml(term.page) + '</span>' : '') +
              (term.flag === 'x' ? '<span class="badge badge-danger">⚠ 笔记标记存疑</span>' : '') +
            '</div>' +
            '<a href="#/item/' + term.id + '" class="btn btn-sm">查看图解详情</a>' +
          '</div>' +

          workAreaHtml +

          '<div class="btn-group" style="margin-top:16px">' +
            (!state.submitted
              ? '<button type="button" id="submitClozeBtn" class="btn btn-primary">提交判分</button>'
              : '<button type="button" id="retryClozeBtn" class="btn">重默本题</button>' +
                '<button type="button" id="nextClozeBtn" class="btn btn-primary">' +
                  (state.index < state.queue.length - 1 ? '下一题 →' : (isDaily ? '完成挖空，进入 5 道选择 →' : '完成本轮')) +
                '</button>') +
            (state.index > 0 ? '<button type="button" id="prevClozeBtn" class="btn">← 上一题</button>' : '') +
            (!state.submitted ? '<button type="button" id="skipClozeBtn" class="btn" style="margin-left:auto">跳过</button>' : '') +
          '</div>' +
        '</div>';

      // 事件绑定
      container.querySelectorAll('[data-diff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.difficulty = btn.getAttribute('data-diff');
          resetAttempt();
          paint();
        });
      });

      const modSel = container.querySelector('#clozeModSelect');
      if (modSel) {
        modSel.addEventListener('change', () => {
          state.module = modSel.value;
          rebuildQueue(false);
          paint();
        });
      }

      const jumpSel = container.querySelector('#clozeTermJump');
      if (jumpSel) {
        jumpSel.addEventListener('change', () => {
          state.index = Number(jumpSel.value);
          resetAttempt();
          paint();
        });
      }

      function doSubmit() {
        const wrongKey = 'cloze_' + term.id;
        if (state.difficulty === 'hard') {
          const ta = container.querySelector('#clozeHardInput');
          state.hardText = ta ? ta.value : '';
          state.result = BM.cloze.diffCharacters(clozeObj.plainExpected, state.hardText);
          state.submitted = true;
          if (state.result.similarity >= 95) {
            BM.store.recordCorrectForWrong(wrongKey);
          } else {
            BM.store.addWrong({
              key: wrongKey,
              refId: term.id,
              kind: 'cloze',
              title: term.title + '（默写）',
              module: term.module,
              prompt: '整段默写：' + term.title,
              answerText: clozeObj.plainExpected
            });
          }
        } else {
          const inputs = Array.from(container.querySelectorAll('.cloze-input'));
          state.userInputs = inputs.map((el) => el.value);
          state.result = BM.cloze.gradeBlanks(clozeObj, state.userInputs);
          state.submitted = true;
          if (state.result.allCorrect) {
            BM.store.recordCorrectForWrong(wrongKey);
          } else {
            BM.store.addWrong({
              key: wrongKey,
              refId: term.id,
              kind: 'cloze',
              title: term.title + '（挖空）',
              module: term.module,
              prompt: '关键词挖空：' + term.title,
              answerText: clozeObj.plainExpected
            });
          }
        }
        paint();
      }

      const submitBtn = container.querySelector('#submitClozeBtn');
      if (submitBtn) submitBtn.addEventListener('click', doSubmit);

      // 易/中档按回车快速提交
      container.querySelectorAll('.cloze-input').forEach((inp, idx, arr) => {
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (idx < arr.length - 1) {
              arr[idx + 1].focus();
            } else {
              doSubmit();
            }
          }
        });
      });

      const retryBtn = container.querySelector('#retryClozeBtn');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          resetAttempt();
          paint();
        });
      }

      const nextBtn = container.querySelector('#nextClozeBtn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (state.index < state.queue.length - 1) {
            state.index += 1;
            resetAttempt();
            paint();
          } else if (isDaily) {
            BM.app.navigate('#/quiz?daily=1');
          } else {
            state.index += 1;
            paint();
          }
        });
      }

      const prevBtn = container.querySelector('#prevClozeBtn');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (state.index > 0) {
            state.index -= 1;
            resetAttempt();
            paint();
          }
        });
      }

      const skipBtn = container.querySelector('#skipClozeBtn');
      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          if (state.index < state.queue.length - 1) {
            state.index += 1;
            resetAttempt();
            paint();
          }
        });
      }

      if (!state.submitted) {
        const firstFocus = container.querySelector('.cloze-input, #clozeHardInput');
        if (firstFocus) firstFocus.focus();
      }
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
