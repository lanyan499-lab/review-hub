(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  BM.views.calc = function renderCalc(container, params) {
    const templates = BM.data.calcTemplates || [];
    const reqId = params && params.get('id');
    const initialTpl = templates.find((t) => t.id === reqId) ? reqId : templates[0].id;
    const state = {
      selectedId: initialTpl,
      useOriginal: true,
      problem: null,
      userAnswer: '',
      graded: null,
      revealedSteps: 0
    };

    function createCurrent() {
      const g = Number(BM.store.getSettings().g) === 10 ? 10 : 9.8;
      state.problem = BM.calc.generateProblem(state.selectedId, {
        useOriginal: state.useOriginal,
        g
      });
      state.userAnswer = '';
      state.graded = null;
      state.revealedSteps = 0;
    }

    createCurrent();

    function paint() {
      const g = Number(BM.store.getSettings().g) === 10 ? 10 : 9.8;
      const prob = state.problem;
      const tpl = templates.find((t) => t.id === state.selectedId);

      const stepsHtml = prob.steps.slice(0, state.revealedSteps).map((st, idx) => {
        const content = st.latex
          ? BM.util.renderLatex(st.latex, st.plain, false)
          : BM.util.escapeHtml(st.text);
        return (
          '<div class="calc-step">' +
            '<strong>步骤 ' + (idx + 1) + ' · ' + BM.util.escapeHtml(st.label) + '：</strong> ' +
            content +
          '</div>'
        );
      }).join('');

      let feedbackHtml = '';
      if (state.graded) {
        if (!state.graded.valid) {
          feedbackHtml = '<div class="detail-block" style="border-color:var(--warning);background:var(--warning-soft)">请输入有效数字（支持如 377 或 120π）。</div>';
        } else if (state.graded.correct) {
          feedbackHtml =
            '<div class="detail-block" style="border-color:var(--success);background:var(--success-soft)">' +
              '<strong style="color:var(--success)">✅ 回答正确！</strong>（你的答案：' + state.graded.parsed.toFixed(2) + ' ' + prob.unit + '，标准答案：' + BM.util.escapeHtml(prob.displayAnswer) + '，误差 ' + state.graded.diffPct + '%）' +
            '</div>';
        } else {
          feedbackHtml =
            '<div class="detail-block" style="border-color:var(--danger);background:var(--danger-soft)">' +
              '<strong style="color:var(--danger)">❌ 误差超出 ±1%</strong>（你的答案：' + state.graded.parsed.toFixed(2) + ' ' + prob.unit + '，标准答案：<strong>' + BM.util.escapeHtml(prob.displayAnswer) + '</strong>，已自动收入错题本）' +
            '</div>';
        }
      }

      container.innerHTML =
        '<div class="page-head">' +
          '<div>' +
            '<h1 class="page-title">应用计算训练</h1>' +
            '<p class="page-sub">' + templates.length + ' 类必考与真题计算模板 · 支持原题复现与参数随机化 · 允许 ±1% 误差</p>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            '<span style="font-size:0.86rem;color:var(--text-muted)">重力加速度 g：</span>' +
            '<button type="button" id="calcSetG98" class="pill ' + (g === 9.8 ? 'active' : '') + '" data-set-g="9.8" aria-pressed="' + (g === 9.8) + '">9.8 m/s²</button>' +
            '<button type="button" id="calcSetG10" class="pill ' + (g === 10 ? 'active' : '') + '" data-set-g="10" aria-pressed="' + (g === 10) + '">10 m/s²</button>' +
          '</div>' +
        '</div>' +

        '<div class="filter-bar" role="group" aria-label="选择题型模板">' +
          templates.map((t) =>
            '<button type="button" class="pill ' + (t.id === state.selectedId ? 'active' : '') + '" data-tpl="' + t.id + '">' +
              t.id.toUpperCase() + ' ' + BM.util.escapeHtml(t.title) +
              (t.source === '补充' ? ' [补充]' : '') +
            '</button>'
          ).join('') +
        '</div>' +

        '<div class="card">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
              '<span class="badge badge-module" style="background:' + BM.util.getModule(prob.module).color + '">' + BM.util.escapeHtml(BM.util.getModule(prob.module).shortName) + '</span>' +
              '<strong>' + BM.util.escapeHtml(prob.title) + '</strong>' +
              (tpl.source === '补充'
                ? '<span class="badge badge-supp">补充题型</span>'
                : (tpl.source === '复习纲要'
                  ? '<span class="badge badge-supp">🔥 复习纲要真题</span>'
                  : '<span class="badge badge-success">笔记原题型</span>')) +
              '<span class="badge badge-neutral">' + (state.useOriginal ? '标准原题数值' : '随机参数练习') + '</span>' +
            '</div>' +
            '<div class="btn-group">' +
              '<button type="button" id="btnOriginalNum" class="btn btn-sm ' + (state.useOriginal ? 'btn-soft' : '') + '">原题数值</button>' +
              '<button type="button" id="btnRandomNum" class="btn btn-sm ' + (!state.useOriginal ? 'btn-soft' : '') + '">🎲 随机换数</button>' +
            '</div>' +
          '</div>' +

          '<div class="detail-def-box" style="margin-bottom:16px">' +
            BM.util.escapeHtml(prob.prompt) +
          '</div>' +

          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:12px">' +
            '<label for="calcAnsInput" style="font-weight:600">你的计算结果：</label>' +
            '<input id="calcAnsInput" type="text" class="input-text tabular" style="width:180px" placeholder="如 ' + prob.shortAnswer + '" value="' + BM.util.escapeHtml(state.userAnswer) + '" />' +
            '<span class="mono" style="font-weight:600;color:var(--text-secondary)">' + BM.util.escapeHtml(prob.unit) + '</span>' +
            '<button type="button" id="calcCheckBtn" class="btn btn-primary">提交判分</button>' +
          '</div>' +

          feedbackHtml +

          '<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border)">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">' +
              '<strong>分步解析（已知 → 公式 → 代入 → 结果 → 单位）</strong>' +
              '<div class="btn-group">' +
                '<button type="button" id="nextStepBtn" class="btn btn-sm"' + (state.revealedSteps >= prob.steps.length ? ' disabled' : '') + '>' +
                  '展开下一步 (' + state.revealedSteps + '/' + prob.steps.length + ')' +
                '</button>' +
                '<button type="button" id="allStepBtn" class="btn btn-sm">展开全部步骤</button>' +
              '</div>' +
            '</div>' +
            (stepsHtml || '<p style="font-size:0.86rem;color:var(--text-muted)">点击“展开下一步”逐步查看推导过程，或直接提交答案检验。</p>') +
          '</div>' +
        '</div>' +

        '<section class="card" style="margin-top:16px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap">' +
            '<h2 style="font-size:1.05rem">🔥 复习纲要压轴应用大题（3 题图文精讲）</h2>' +
            '<a href="#/learn?type=app" style="font-size:0.85rem">在图鉴中查看全部 →</a>' +
          '</div>' +
          '<div class="learn-grid">' +
            (BM.data.principles || []).filter((p) => p.subtype === 'app').map((ap) =>
              '<a href="#/item/' + ap.id + '" class="learn-card">' +
                '<div class="learn-card-title">' + BM.util.escapeHtml(ap.title) + '</div>' +
                '<div class="learn-card-thumb" aria-hidden="true">' + BM.svgs.get(ap.img, ap.imgCaption) + '</div>' +
                '<div class="learn-card-meta"><span class="badge badge-supp">图文详解 + 易错纠偏</span></div>' +
              '</a>'
            ).join('') +
          '</div>' +
        '</section>';

      container.querySelectorAll('[data-set-g]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextG = Number(btn.getAttribute('data-set-g'));
          BM.store.updateSettings({ g: nextG });
          createCurrent();
          BM.util.showToast('已切换 g = ' + nextG + ' m/s²');
          paint();
        });
      });

      container.querySelectorAll('[data-tpl]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.selectedId = btn.getAttribute('data-tpl');
          state.useOriginal = true;
          createCurrent();
          paint();
        });
      });

      const origBtn = container.querySelector('#btnOriginalNum');
      if (origBtn) {
        origBtn.addEventListener('click', () => {
          state.useOriginal = true;
          createCurrent();
          paint();
        });
      }

      const randBtn = container.querySelector('#btnRandomNum');
      if (randBtn) {
        randBtn.addEventListener('click', () => {
          state.useOriginal = false;
          createCurrent();
          paint();
        });
      }

      const submit = () => {
        const inp = container.querySelector('#calcAnsInput');
        state.userAnswer = inp ? inp.value : '';
        state.graded = BM.calc.gradeNumeric(state.userAnswer, state.problem.answer);
        if (state.graded.valid) {
          state.revealedSteps = state.problem.steps.length;
          const wKey = 'calc_' + state.problem.templateId;
          if (state.graded.correct) {
            BM.store.recordCorrectForWrong(wKey);
          } else {
            BM.store.addWrong({
              key: wKey,
              refId: state.problem.templateId,
              kind: 'calc',
              title: state.problem.title + '（计算题）',
              module: state.problem.module,
              prompt: state.problem.prompt,
              answerText: state.problem.displayAnswer
            });
          }
        }
        paint();
      };

      const checkBtn = container.querySelector('#calcCheckBtn');
      if (checkBtn) checkBtn.addEventListener('click', submit);

      const ansInp = container.querySelector('#calcAnsInput');
      if (ansInp) {
        ansInp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        });
      }

      const nextStepBtn = container.querySelector('#nextStepBtn');
      if (nextStepBtn) {
        nextStepBtn.addEventListener('click', () => {
          state.revealedSteps = Math.min(state.problem.steps.length, state.revealedSteps + 1);
          paint();
        });
      }

      const allStepBtn = container.querySelector('#allStepBtn');
      if (allStepBtn) {
        allStepBtn.addEventListener('click', () => {
          state.revealedSteps = state.problem.steps.length;
          paint();
        });
      }
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
