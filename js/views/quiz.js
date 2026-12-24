(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  BM.views.quiz = function renderQuiz(container, params) {
    const modeParam = params.get('mode') || '';
    const isDaily = params.get('daily') === '1';

    const state = {
      phase: 'setup', // 'setup' | 'running' | 'summary'
      paper: null,
      index: 0,
      startedAt: 0,
      finishedAt: 0,
      // 每题的回答与判分结果
      answers: {},
      // 自定义配置
      cfgTypes: new Set(['choice', 'tf', 'fill', 'short']),
      cfgModule: 'all',
      cfgCount: 10
    };

    function startPaper(paper) {
      if (!paper || !paper.questions || paper.questions.length === 0) {
        BM.util.showToast('当前筛选条件下暂无可用题目');
        state.phase = 'setup';
        paint();
        return;
      }
      state.paper = paper;
      state.index = 0;
      state.answers = {};
      state.startedAt = Date.now();
      state.finishedAt = 0;
      state.phase = 'running';
      paint();
    }

    // 路由直达模式
    const gVal = BM.store.getSettings().g || 9.8;
    if (modeParam === 'mock') {
      startPaper(BM.quiz.generateMockPaper(gVal));
      return;
    } else if (modeParam === 'wrong') {
      startPaper(BM.quiz.generateWrongPaper(gVal));
      return;
    } else if (isDaily) {
      startPaper(BM.quiz.generateCustomPaper({
        name: '今日复习 3/3 · 5 道单选',
        types: ['choice'],
        count: 5,
        module: 'all',
        g: gVal
      }));
      return;
    }

    function kindName(k) {
      const map = {
        term: '名词解释',
        choice: '单选题',
        tf: '判断题',
        fill: '填空题',
        short: '简答自评',
        calc: '应用计算'
      };
      return map[k] || k;
    }

    function recordOutcome(q, isCorrect, scoreRatio, summaryAnswer) {
      state.answers[q.id] = {
        submitted: true,
        correct: isCorrect,
        score: scoreRatio, // 0..1
        summaryAnswer
      };
      const wrongKey = q.wrongKey || q.id;
      if (isCorrect) {
        BM.store.recordCorrectForWrong(wrongKey);
      } else {
        BM.store.addWrong({
          key: wrongKey,
          refId: q.refId || q.id,
          kind: q.kind === 'term' ? 'cloze' : q.kind,
          title: q.title || q.stem.slice(0, 24),
          module: q.module || 'kin',
          prompt: q.stem,
          answerText: summaryAnswer || ''
        });
      }
    }

    function finishQuiz() {
      state.finishedAt = Date.now();
      state.phase = 'summary';
      const qs = state.paper.questions;
      const total = qs.length;
      const scoreSum = qs.reduce((acc, q) => acc + ((state.answers[q.id] && state.answers[q.id].score) || 0), 0);
      const wrongCount = qs.filter((q) => !(state.answers[q.id] && state.answers[q.id].correct)).length;
      BM.store.addQuizHistory({
        mode: state.paper.mode,
        name: state.paper.name,
        score: Number(scoreSum.toFixed(1)),
        total,
        durationSec: Math.round((state.finishedAt - state.startedAt) / 1000),
        wrongCount
      });
      paint();
    }

    function paintSetup() {
      const history = BM.store.getQuizHistory().slice(0, 5);
      const modules = BM.data.modules;
      const wrongCount = BM.store.getWrongList().length;

      container.innerHTML =
        '<div class="page-head">' +
          '<div>' +
            '<h1 class="page-title">模拟自测</h1>' +
            '<p class="page-sub">贴合考卷题型 · 支持单选、判断、填空、简答自评与全真仿真卷</p>' +
          '</div>' +
        '</div>' +

        '<div class="hero-dashboard" style="margin-bottom:18px">' +
          '<div class="card hero-cta-card">' +
            '<div>' +
              '<span class="badge" style="background:rgba(255,255,255,0.2);color:#fff;margin-bottom:8px">推荐模考</span>' +
              '<h2 style="font-size:1.3rem;color:#fff">一键生成全真仿真卷</h2>' +
              '<p class="page-sub" style="margin-top:6px">严格按考纲配置：名词解释 10 + 单选 10 + 简答 5 + 计算 3（共 28 题）</p>' +
            '</div>' +
            '<div class="btn-group">' +
              '<button type="button" id="startMockBtn" class="btn btn-lg hero-btn">📝 开始仿真卷（28 题）</button>' +
              (wrongCount > 0
                ? '<button type="button" id="startWrongBtn" class="btn btn-lg" style="background:rgba(255,255,255,0.16);border-color:rgba(255,255,255,0.35);color:#fff">⚡ 错题专项（' + wrongCount + ' 题）</button>'
                : '') +
            '</div>' +
          '</div>' +

          '<div class="card">' +
            '<h2 style="font-size:1.08rem;margin-bottom:12px">自定义组卷</h2>' +
            '<div style="display:flex;flex-direction:column;gap:12px">' +
              '<div>' +
                '<div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:6px">选择题型（可多选）：</div>' +
                '<div class="filter-bar" style="margin-bottom:0">' +
                  [
                    ['choice', '单选'],
                    ['tf', '判断'],
                    ['fill', '填空'],
                    ['short', '简答自评'],
                    ['term', '名词默写'],
                    ['calc', '应用计算']
                  ].map(([k, label]) =>
                    '<button type="button" class="pill ' + (state.cfgTypes.has(k) ? 'active' : '') + '" data-cfg-type="' + k + '">' + label + '</button>'
                  ).join('') +
                '</div>' +
              '</div>' +

              '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">' +
                '<label style="font-size:0.86rem">模块：' +
                  '<select id="cfgModuleSel" class="input-select" style="height:36px;margin-left:4px">' +
                    '<option value="all">全部模块</option>' +
                    modules.map((m) =>
                      '<option value="' + m.id + '"' + (state.cfgModule === m.id ? ' selected' : '') + '>' + BM.util.escapeHtml(m.shortName) + '</option>'
                    ).join('') +
                  '</select>' +
                '</label>' +
                '<label style="font-size:0.86rem">题量：' +
                  '<select id="cfgCountSel" class="input-select" style="height:36px;margin-left:4px">' +
                    [5, 10, 15, 20, 28].map((n) =>
                      '<option value="' + n + '"' + (state.cfgCount === n ? ' selected' : '') + '>' + n + ' 题</option>'
                    ).join('') +
                  '</select>' +
                '</label>' +
              '</div>' +

              '<button type="button" id="startCustomBtn" class="btn btn-primary">开始自定义自测</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        (history.length > 0
          ? '<div class="card">' +
              '<h3 style="font-size:1rem;margin-bottom:10px">最近自测记录</h3>' +
              '<div style="display:flex;flex-direction:column;gap:8px">' +
                history.map((h) => {
                  const pct = h.total ? Math.round((h.score / h.total) * 100) : 0;
                  return (
                    '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;background:var(--bg-subtle);border-radius:8px;font-size:0.88rem">' +
                      '<span><strong>' + BM.util.escapeHtml(h.name) + '</strong></span>' +
                      '<span class="tabular">得分 <strong>' + h.score + '/' + h.total + '</strong>（' + pct + '%） · 用时 ' + BM.util.formatDuration(h.durationSec) + '</span>' +
                    '</div>'
                  );
                }).join('') +
              '</div>' +
            '</div>'
          : '');

      container.querySelector('#startMockBtn').addEventListener('click', () => {
        startPaper(BM.quiz.generateMockPaper(BM.store.getSettings().g || 9.8));
      });
      const wrongBtn = container.querySelector('#startWrongBtn');
      if (wrongBtn) {
        wrongBtn.addEventListener('click', () => {
          startPaper(BM.quiz.generateWrongPaper(BM.store.getSettings().g || 9.8));
        });
      }
      container.querySelectorAll('[data-cfg-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.getAttribute('data-cfg-type');
          if (state.cfgTypes.has(k)) {
            if (state.cfgTypes.size > 1) state.cfgTypes.delete(k);
          } else {
            state.cfgTypes.add(k);
          }
          paintSetup();
        });
      });
      container.querySelector('#cfgModuleSel').addEventListener('change', (e) => {
        state.cfgModule = e.target.value;
      });
      container.querySelector('#cfgCountSel').addEventListener('change', (e) => {
        state.cfgCount = Number(e.target.value);
      });
      container.querySelector('#startCustomBtn').addEventListener('click', () => {
        startPaper(BM.quiz.generateCustomPaper({
          types: Array.from(state.cfgTypes),
          module: state.cfgModule,
          count: state.cfgCount,
          g: BM.store.getSettings().g || 9.8
        }));
      });
    }

    function paintRunning() {
      const qs = state.paper.questions;
      const q = qs[state.index];
      const rec = state.answers[q.id] || null;
      const mod = BM.util.getModule(q.module);
      const pct = Math.round(((state.index + (rec ? 1 : 0)) / qs.length) * 100);

      let questionBody = '';

      if (q.kind === 'choice') {
        const letters = ['A', 'B', 'C', 'D'];
        questionBody =
          '<div>' +
            q.options.map((opt, idx) => {
              let cls = 'quiz-option';
              if (rec) {
                if (idx === q.answer) cls += ' correct';
                else if (idx === rec.chosen) cls += ' wrong';
              }
              return (
                '<button type="button" class="' + cls + '" data-choice-idx="' + idx + '"' + (rec ? ' disabled' : '') + '>' +
                  '<strong>' + letters[idx] + '.</strong>' +
                  '<span>' + BM.util.escapeHtml(opt) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
          (rec
            ? '<div class="detail-block" style="margin-top:10px;border-color:' + (rec.correct ? 'var(--success)' : 'var(--danger)') + '">' +
                '<strong style="color:' + (rec.correct ? 'var(--success)' : 'var(--danger)') + '">' + (rec.correct ? '✅ 回答正确' : '❌ 回答错误（已加入错题本）') + '</strong>' +
                '<p style="margin-top:6px;font-size:0.92rem">' + BM.util.escapeHtml(q.explain) + '</p>' +
              '</div>'
            : '');
      } else if (q.kind === 'tf') {
        questionBody =
          '<div class="btn-group">' +
            [true, false].map((val) => {
              let cls = 'btn btn-lg';
              if (rec) {
                if (val === q.answer) cls += ' btn-success';
                else if (val === rec.chosen) cls += ' btn-danger';
              }
              return '<button type="button" class="' + cls + '" data-tf-val="' + val + '"' + (rec ? ' disabled' : '') + '>' + (val ? '✔ 正确' : '✘ 错误') + '</button>';
            }).join('') +
          '</div>' +
          (rec
            ? '<div class="detail-block" style="margin-top:12px;border-color:' + (rec.correct ? 'var(--success)' : 'var(--danger)') + '">' +
                '<strong style="color:' + (rec.correct ? 'var(--success)' : 'var(--danger)') + '">' + (rec.correct ? '✅ 判断正确' : '❌ 判断错误（已加入错题本）') + '</strong>' +
                '<p style="margin-top:6px;font-size:0.92rem">' + BM.util.escapeHtml(q.explain) + '</p>' +
              '</div>'
            : '');
      } else if (q.kind === 'fill') {
        const vals = (rec && rec.inputs) || [];
        questionBody =
          '<div style="display:flex;flex-direction:column;gap:10px">' +
            q.blanks.map((_, i) =>
              '<label style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
                '<span>第 ' + (i + 1) + ' 空：</span>' +
                '<input type="text" class="input-text" data-fill-idx="' + i + '" value="' + BM.util.escapeHtml(vals[i] || '') + '"' + (rec ? ' readonly' : '') + ' />' +
              '</label>'
            ).join('') +
            (!rec ? '<div><button type="button" id="submitFillBtn" class="btn btn-primary">提交填空</button></div>' : '') +
          '</div>' +
          (rec
            ? '<div class="detail-block" style="margin-top:12px;border-color:' + (rec.correct ? 'var(--success)' : 'var(--danger)') + '">' +
                '<strong style="color:' + (rec.correct ? 'var(--success)' : 'var(--danger)') + '">' + (rec.correct ? '✅ 全部填对' : '❌ 参考答案：' + q.blanks.join(' / ')) + '</strong>' +
                '<p style="margin-top:6px;font-size:0.92rem">' + BM.util.escapeHtml(q.explain) + '</p>' +
              '</div>'
            : '');
      } else if (q.kind === 'short') {
        const draft = (rec && rec.userText) || '';
        const stage = rec ? (rec.submitted ? 'graded' : 'checking') : 'writing';
        questionBody =
          '<textarea id="shortAnsTa" class="cloze-textarea" placeholder="在此输入你的简答要点..."' + (stage !== 'writing' ? ' readonly' : '') + '>' + BM.util.escapeHtml(draft) + '</textarea>' +
          (stage === 'writing'
            ? '<div style="margin-top:10px"><button type="button" id="revealShortPointsBtn" class="btn btn-primary">写好了，对照要点自评</button></div>'
            : '') +
          (stage === 'checking'
            ? '<div class="detail-block" style="margin-top:12px">' +
                '<div class="detail-block-title">请逐条勾选你答中的得分要点（按命中率计分）：</div>' +
                q.points.map((pt, i) =>
                  '<label class="checklist-item">' +
                    '<input type="checkbox" class="short-pt-cb" data-pt-idx="' + i + '" />' +
                    '<span>' + BM.util.escapeHtml(pt) + '</span>' +
                  '</label>'
                ).join('') +
                '<button type="button" id="confirmShortGradeBtn" class="btn btn-primary" style="margin-top:6px">确认自评得分</button>' +
              '</div>'
            : '') +
          (stage === 'graded'
            ? '<div class="detail-block" style="margin-top:12px;border-color:' + (rec.correct ? 'var(--success)' : 'var(--warning)') + '">' +
                '<strong>自评结果：命中 ' + rec.hitCount + ' / ' + q.points.length + ' 条要点（得分率 ' + Math.round(rec.score * 100) + '%）' + (!rec.correct ? ' · 未满 80% 已收入错题本' : '') + '</strong>' +
                '<ul class="detail-points" style="margin-top:8px">' + q.points.map((pt) => '<li>' + BM.util.escapeHtml(pt) + '</li>').join('') + '</ul>' +
              '</div>'
            : '');
      } else if (q.kind === 'term') {
        const draft = (rec && rec.userText) || '';
        questionBody =
          '<textarea id="termAnsTa" class="cloze-textarea" placeholder="请完整默写“' + BM.util.escapeHtml(q.title) + '”的定义..."' + (rec ? ' readonly' : '') + '>' + BM.util.escapeHtml(draft) + '</textarea>' +
          (!rec
            ? '<div style="margin-top:10px"><button type="button" id="submitTermBtn" class="btn btn-primary">提交逐字比对</button></div>'
            : '') +
          (rec && rec.diff
            ? '<div style="margin-top:12px">' +
                '<div style="margin-bottom:6px"><strong>逐字相似度：<span class="tabular" style="color:' + (rec.correct ? 'var(--success)' : 'var(--danger)') + '">' + rec.diff.similarity + '%</span>' + (rec.correct ? '（合格 ≥85%）' : '（未达 85%，已收入错题本）') + '</strong></div>' +
                '<div class="diff-box">' +
                  rec.diff.tokens.map((tk) => {
                    const cls = tk.type === 'ok' ? 'diff-ok' : (tk.type === 'miss' ? 'diff-miss' : 'diff-extra');
                    return '<span class="' + cls + '">' + BM.util.escapeHtml(tk.text) + '</span>';
                  }).join('') +
                '</div>' +
                '<div class="detail-block" style="margin-top:8px"><div class="detail-block-title">标准原文</div>' + BM.util.highlightDef(q.defRaw) + '</div>' +
              '</div>'
            : '');
      } else if (q.kind === 'calc') {
        const prob = q.problem;
        const val = (rec && rec.rawInput) || '';
        questionBody =
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
            '<input id="quizCalcInput" type="text" class="input-text tabular" style="width:180px" placeholder="输入计算数值" value="' + BM.util.escapeHtml(val) + '"' + (rec ? ' readonly' : '') + ' />' +
            '<span class="mono" style="font-weight:600">' + BM.util.escapeHtml(prob.unit) + '</span>' +
            (!rec ? '<button type="button" id="submitQuizCalcBtn" class="btn btn-primary">提交答案</button>' : '') +
          '</div>' +
          (rec
            ? '<div class="detail-block" style="margin-top:12px;border-color:' + (rec.correct ? 'var(--success)' : 'var(--danger)') + '">' +
                '<strong style="color:' + (rec.correct ? 'var(--success)' : 'var(--danger)') + '">' + (rec.correct ? '✅ 计算正确' : '❌ 计算有误（已加入错题本）') + ' · 标准答案：' + BM.util.escapeHtml(prob.displayAnswer) + '</strong>' +
                prob.steps.map((st) => '<div class="calc-step"><strong>' + st.label + '：</strong>' + (st.latex ? BM.util.renderLatex(st.latex, st.plain, false) : BM.util.escapeHtml(st.text)) + '</div>').join('') +
              '</div>'
            : '');
      }

      const isDoneThis = Boolean(rec && rec.submitted);

      container.innerHTML =
        '<div class="page-head">' +
          '<div>' +
            '<h1 class="page-title">' + BM.util.escapeHtml(state.paper.name) + '</h1>' +
            '<p class="page-sub">第 ' + (state.index + 1) + ' / ' + qs.length + ' 题' + (state.paper.counts ? '（名词10 · 单选10 · 简答5 · 计算3）' : '') + '</p>' +
          '</div>' +
          '<button type="button" id="quitQuizBtn" class="btn btn-sm">退出并返回</button>' +
        '</div>' +

        '<div class="progress-track" style="margin-bottom:16px"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +

        '<div class="card">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px">' +
            '<span class="badge badge-module" style="background:' + mod.color + '">' + BM.util.escapeHtml(mod.shortName) + '</span>' +
            '<span class="badge badge-neutral">' + kindName(q.kind) + '</span>' +
            (q.flag === 'x' ? '<span class="badge badge-danger">⚠ 笔记标记存疑</span>' : '') +
            (q.verify && q.flag !== 'x' ? '<span class="badge badge-warn">待核对</span>' : '') +
          '</div>' +

          '<div class="detail-def-box" style="margin-bottom:16px;font-size:1.05rem">' +
            BM.util.escapeHtml(q.stem) +
          '</div>' +

          questionBody +

          '<div class="btn-group" style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border);justify-content:space-between">' +
            '<button type="button" id="quizPrevBtn" class="btn"' + (state.index === 0 ? ' disabled' : '') + '>← 上一题</button>' +
            (state.index < qs.length - 1
              ? '<button type="button" id="quizNextBtn" class="btn btn-primary">' + (isDoneThis ? '下一题 →' : '跳过下一题 →') + '</button>'
              : '<button type="button" id="quizFinishBtn" class="btn btn-accent">交卷查看报告 ✓</button>') +
          '</div>' +
        '</div>';

      container.querySelector('#quitQuizBtn').addEventListener('click', () => {
        state.phase = 'setup';
        paint();
      });

      // 各题型提交绑定
      container.querySelectorAll('[data-choice-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosen = Number(btn.getAttribute('data-choice-idx'));
          const ok = chosen === q.answer;
          recordOutcome(q, ok, ok ? 1 : 0, q.options[q.answer]);
          state.answers[q.id].chosen = chosen;
          paintRunning();
        });
      });

      container.querySelectorAll('[data-tf-val]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosen = btn.getAttribute('data-tf-val') === 'true';
          const ok = chosen === q.answer;
          recordOutcome(q, ok, ok ? 1 : 0, q.answer ? '正确' : '错误');
          state.answers[q.id].chosen = chosen;
          paintRunning();
        });
      });

      const fillBtn = container.querySelector('#submitFillBtn');
      if (fillBtn) {
        fillBtn.addEventListener('click', () => {
          const inputs = Array.from(container.querySelectorAll('[data-fill-idx]')).map((el) => el.value);
          const g = BM.quiz.gradeFill(q, inputs);
          recordOutcome(q, g.correct, g.ratio, q.blanks.join(' / '));
          state.answers[q.id].inputs = inputs;
          paintRunning();
        });
      }

      const revealShortBtn = container.querySelector('#revealShortPointsBtn');
      if (revealShortBtn) {
        revealShortBtn.addEventListener('click', () => {
          const ta = container.querySelector('#shortAnsTa');
          state.answers[q.id] = { submitted: false, userText: ta ? ta.value : '' };
          paintRunning();
        });
      }

      const confirmShortBtn = container.querySelector('#confirmShortGradeBtn');
      if (confirmShortBtn) {
        confirmShortBtn.addEventListener('click', () => {
          const cbs = Array.from(container.querySelectorAll('.short-pt-cb'));
          const hitCount = cbs.filter((cb) => cb.checked).length;
          const ratio = q.points.length ? hitCount / q.points.length : 1;
          const ok = ratio >= 0.8;
          const prevText = (state.answers[q.id] && state.answers[q.id].userText) || '';
          recordOutcome(q, ok, ratio, q.points.join('；'));
          state.answers[q.id].userText = prevText;
          state.answers[q.id].hitCount = hitCount;
          paintRunning();
        });
      }

      const termBtn = container.querySelector('#submitTermBtn');
      if (termBtn) {
        termBtn.addEventListener('click', () => {
          const ta = container.querySelector('#termAnsTa');
          const txt = ta ? ta.value : '';
          const diff = BM.cloze.diffCharacters(q.expectedPlain, txt);
          const ok = diff.similarity >= 85;
          recordOutcome(q, ok, diff.similarity / 100, q.expectedPlain);
          state.answers[q.id].userText = txt;
          state.answers[q.id].diff = diff;
          paintRunning();
        });
      }

      const calcBtn = container.querySelector('#submitQuizCalcBtn');
      if (calcBtn) {
        calcBtn.addEventListener('click', () => {
          const inp = container.querySelector('#quizCalcInput');
          const raw = inp ? inp.value : '';
          const res = BM.calc.gradeNumeric(raw, q.problem.answer);
          const ok = res.valid && res.correct;
          recordOutcome(q, ok, ok ? 1 : 0, q.problem.displayAnswer);
          state.answers[q.id].rawInput = raw;
          paintRunning();
        });
      }

      const prevBtn = container.querySelector('#quizPrevBtn');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (state.index > 0) {
            state.index -= 1;
            paintRunning();
          }
        });
      }
      const nextBtn = container.querySelector('#quizNextBtn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          state.index += 1;
          paintRunning();
        });
      }
      const finishBtn = container.querySelector('#quizFinishBtn');
      if (finishBtn) {
        finishBtn.addEventListener('click', finishQuiz);
      }
    }

    function paintSummary() {
      const qs = state.paper.questions;
      const total = qs.length;
      const scoreSum = qs.reduce((acc, q) => acc + ((state.answers[q.id] && state.answers[q.id].score) || 0), 0);
      const pct = total ? Math.round((scoreSum / total) * 100) : 0;
      const durationSec = Math.round((state.finishedAt - state.startedAt) / 1000);
      const wrongs = qs.filter((q) => !(state.answers[q.id] && state.answers[q.id].correct));

      // 若有未作答题，也按答错记入错题本
      wrongs.forEach((q) => {
        if (!state.answers[q.id]) {
          let ansText = '';
          if (q.kind === 'choice') ansText = q.options[q.answer];
          else if (q.kind === 'tf') ansText = q.answer ? '正确' : '错误';
          else if (q.kind === 'fill') ansText = q.blanks.join(' / ');
          else if (q.kind === 'short') ansText = q.points.join('；');
          else if (q.kind === 'term') ansText = q.expectedPlain;
          else if (q.kind === 'calc') ansText = q.problem.displayAnswer;
          recordOutcome(q, false, 0, ansText);
        }
      });

      container.innerHTML =
        '<div class="page-head">' +
          '<div>' +
            '<h1 class="page-title">自测报告 · ' + BM.util.escapeHtml(state.paper.name) + '</h1>' +
            '<p class="page-sub">错题已自动汇入错题本，连续答对 3 次后自动移出</p>' +
          '</div>' +
        '</div>' +

        '<div class="card" style="margin-bottom:16px">' +
          '<div class="hero-stats-row" style="justify-content:space-around;text-align:center">' +
            '<div class="hero-stat">' +
              '<span class="hero-stat-num" style="color:var(--primary)">' + scoreSum.toFixed(1) + ' / ' + total + '</span>' +
              '<span class="hero-stat-label">综合得分（' + pct + '%）</span>' +
            '</div>' +
            '<div class="hero-stat">' +
              '<span class="hero-stat-num">' + BM.util.formatDuration(durationSec) + '</span>' +
              '<span class="hero-stat-label">用时</span>' +
            '</div>' +
            '<div class="hero-stat">' +
              '<span class="hero-stat-num" style="color:' + (wrongs.length ? 'var(--danger)' : 'var(--success)') + '">' + wrongs.length + '</span>' +
              '<span class="hero-stat-label">错题 / 未作答</span>' +
            '</div>' +
          '</div>' +

          '<div class="btn-group" style="justify-content:center;margin-top:18px">' +
            '<a href="#/wrong" class="btn btn-accent">查看错题本</a>' +
            '<button type="button" id="againMockBtn" class="btn btn-primary">再来一套仿真卷</button>' +
            '<button type="button" id="backSetupBtn" class="btn">返回组卷页</button>' +
            '<a href="#/" class="btn">返回首页</a>' +
          '</div>' +
        '</div>' +

        (wrongs.length > 0
          ? '<div class="card">' +
              '<h2 style="font-size:1.05rem;margin-bottom:12px">本次错题清单（' + wrongs.length + ' 题）</h2>' +
              '<div style="display:flex;flex-direction:column;gap:10px">' +
                wrongs.map((q, idx) => {
                  const ans = (state.answers[q.id] && state.answers[q.id].summaryAnswer) || '';
                  return (
                    '<div class="detail-block" style="margin-top:0">' +
                      '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">' +
                        '<span class="badge badge-danger">' + (idx + 1) + '. ' + kindName(q.kind) + '</span>' +
                        '<strong>' + BM.util.escapeHtml(q.stem) + '</strong>' +
                      '</div>' +
                      '<p style="font-size:0.88rem;color:var(--text-secondary)">参考答案：' + BM.util.escapeHtml(ans) + '</p>' +
                    '</div>'
                  );
                }).join('') +
              '</div>' +
            '</div>'
          : '<div class="card empty-state"><strong>🏆 全部满分通过！</strong><p>本轮没有任何错题，继续保持！</p></div>');

      container.querySelector('#againMockBtn').addEventListener('click', () => {
        startPaper(BM.quiz.generateMockPaper(BM.store.getSettings().g || 9.8));
      });
      container.querySelector('#backSetupBtn').addEventListener('click', () => {
        state.phase = 'setup';
        paint();
      });
    }

    function paint() {
      if (state.phase === 'running') paintRunning();
      else if (state.phase === 'summary') paintSummary();
      else paintSetup();
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
