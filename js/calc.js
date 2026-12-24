(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randStep(min, max, step) {
    const steps = Math.round((max - min) / step);
    return Number((min + randInt(0, steps) * step).toFixed(4));
  }

  function round2(n) {
    return Number(n.toFixed(2));
  }

  function parseNumericInput(raw) {
    const cleaned = String(raw || '').trim().replace(/,/g, '').replace(/π/gi, 'pi').replace(/\s+/g, '');
    if (!cleaned) return NaN;
    const piMatch = cleaned.match(/^([+-]?\d*\.?\d+)?\*?pi$/i);
    if (piMatch) {
      const coeff = piMatch[1] !== undefined && piMatch[1] !== '' ? Number(piMatch[1]) : 1;
      return coeff * Math.PI;
    }
    const numMatch = cleaned.match(/^[+-]?\d*\.?\d+/);
    return numMatch ? Number(numMatch[0]) : NaN;
  }

  function gradeNumeric(userRaw, exactAnswer) {
    const parsed = parseNumericInput(userRaw);
    if (isNaN(parsed)) return { valid: false, correct: false, parsed: NaN, diffPct: Infinity };
    const absErr = Math.abs(parsed - exactAnswer);
    const rounded2 = Number(exactAnswer.toFixed(2));
    const tol = Math.max(Math.abs(exactAnswer) * 0.01, 0.005);
    const correct = absErr <= tol || Math.abs(parsed - rounded2) <= 1e-6;
    const diffPct = exactAnswer !== 0 ? (absErr / Math.abs(exactAnswer)) * 100 : (absErr === 0 ? 0 : 100);
    return { valid: true, correct, parsed, diffPct: Number(diffPct.toFixed(2)) };
  }

  /**
   * 通用函数式模板支持（供 _template 及未来新科目使用）+ biomech k01–k08 专属生成器
   */
  function generateProblem(S, templateId, opts) {
    const options = opts || {};
    const useOriginal = Boolean(options.useOriginal);
    const g = Number(options.g) === 10 ? 10 : 9.8;
    const list = (S && S.calc) || [];
    const tpl = list.find((t) => t.id === templateId) || list[0];
    if (!tpl) return null;

    // 1. 支持新科目模板自定义 stem/solve 函数
    if (typeof tpl.solve === 'function') {
      let params = {};
      if (useOriginal && tpl.original && tpl.original.params) {
        params = Object.assign({}, tpl.original.params);
      } else if (tpl.params) {
        Object.keys(tpl.params).forEach((k) => {
          const spec = tpl.params[k];
          params[k] = Array.isArray(spec) ? spec[randInt(0, spec.length - 1)] : randStep(spec.min, spec.max, spec.step || 1);
        });
      }
      const solved = tpl.solve(params, g);
      const prompt = useOriginal && tpl.original && tpl.original.stem ? tpl.original.stem : tpl.stem(params);
      const labels = ['已知', '公式', '代入', '结果', '单位'];
      return {
        templateId: tpl.id,
        chapter: tpl.chapter || tpl.module || '',
        title: tpl.title || tpl.id,
        source: tpl.source || '原题',
        prompt,
        answer: solved.answer,
        displayAnswer: round2(solved.answer) + ' ' + (solved.unit || ''),
        shortAnswer: String(round2(solved.answer)),
        unit: solved.unit || '',
        steps: (solved.steps || []).map((txt, i) => ({ label: labels[i] || ('步骤 ' + (i + 1)), text: txt }))
      };
    }

    // 2. biomech k01–k08 内置生成器
    const ch = tpl.chapter || tpl.module || '';

    if (tpl.id === 'k01') {
      const n = useOriginal ? 60 : randInt(20, 150);
      const exact = n * 2 * Math.PI;
      return {
        templateId: tpl.id, chapter: ch, title: tpl.title, source: tpl.source,
        prompt: '乒乓球转速为 ' + n + ' 转/秒，转为标准国际单位制角速度为 ___ rad/s。',
        answer: exact,
        displayAnswer: (2 * n) + 'π ≈ ' + (useOriginal ? '377' : round2(exact)) + ' rad/s',
        shortAnswer: useOriginal ? '377' : String(round2(exact)),
        unit: 'rad/s',
        steps: [
          { label: '已知', text: '转速 n = ' + n + ' 转/秒（1 转 = 2π rad）' },
          { label: '公式', latex: '\\omega = n \\times 2\\pi', plain: 'ω = n × 2π' },
          { label: '代入', text: 'ω = ' + n + ' × 2π = ' + (2 * n) + 'π ≈ ' + exact.toFixed(2) },
          { label: '结果', text: (2 * n) + 'π ≈ ' + Math.round(exact) + '（两位小数：' + exact.toFixed(2) + '）' },
          { label: '单位', text: 'rad/s（弧度/秒）' }
        ]
      };
    }

    if (tpl.id === 'k02') {
      const v = useOriginal ? 2 : randStep(1.5, 4.0, 0.1);
      const exact = (v * v) / (2 * g);
      return {
        templateId: tpl.id, chapter: ch, title: tpl.title, source: tpl.source,
        prompt: '起跳时测得离地重心竖直速度为 ' + v + ' m/s（取 g = ' + g + ' m/s²），求重心腾起最大高度 ___ m。',
        answer: exact,
        displayAnswer: exact.toFixed(2) + ' m',
        shortAnswer: exact.toFixed(2),
        unit: 'm',
        steps: [
          { label: '已知', text: '离地速度 v = ' + v + ' m/s，g = ' + g + ' m/s²，最高点速度 v_顶 = 0' },
          { label: '公式', latex: 'h = \\frac{v^2}{2g}', plain: 'h = v² / (2g)' },
          { label: '代入', text: 'h = ' + v + '² / (2 × ' + g + ') = ' + (v * v).toFixed(2) + ' / ' + (2 * g).toFixed(1) + ' ≈ ' + exact.toFixed(4) },
          { label: '结果', text: '≈ ' + exact.toFixed(2) },
          { label: '单位', text: 'm（米）' }
        ]
      };
    }

    if (tpl.id === 'k03') {
      const freq = useOriginal ? 40 : randInt(25, 45);
      const dist = useOriginal ? 10 : randStep(6, 12, 0.5);
      const perMin = freq * dist;
      const exact = perMin / 60;
      return {
        templateId: tpl.id, chapter: ch, title: tpl.title, source: tpl.source,
        prompt: '赛艇匀速前进时桨频为 ' + freq + ' 桨/分，每桨前进 ' + dist + ' m，求赛艇平均速度 ___ m/s。',
        answer: exact,
        displayAnswer: perMin + ' m/min ≈ ' + exact.toFixed(2) + ' m/s',
        shortAnswer: exact.toFixed(2),
        unit: 'm/s',
        steps: [
          { label: '已知', text: '桨频 f = ' + freq + ' 桨/分，每桨前进 d = ' + dist + ' m，1 分钟 = 60 s' },
          { label: '公式', latex: 'v = \\frac{f \\times d}{60}', plain: 'v = 桨频 × 每桨距离 ÷ 60' },
          { label: '代入', text: 'v = (' + freq + ' × ' + dist + ') ÷ 60 = ' + perMin + ' ÷ 60 ≈ ' + exact.toFixed(4) },
          { label: '结果', text: perMin + ' m/min ≈ ' + exact.toFixed(2) },
          { label: '单位', text: 'm/s（米/秒）' }
        ]
      };
    }

    if (tpl.id === 'k04') {
      const v0 = useOriginal ? 2 : randStep(0, 6, 0.5);
      const a = useOriginal ? 1.5 : randStep(0.5, 4.0, 0.5);
      const t = useOriginal ? 4 : randInt(2, 8);
      const exact = v0 * t + 0.5 * a * t * t;
      return {
        templateId: tpl.id, chapter: ch, title: tpl.title, source: tpl.source,
        prompt: '运动员以初速度 v₀ = ' + v0 + ' m/s、匀加速度 a = ' + a + ' m/s² 加速跑 t = ' + t + ' s，求位移 x = ___ m。',
        answer: exact, displayAnswer: round2(exact) + ' m', shortAnswer: String(round2(exact)), unit: 'm',
        steps: [
          { label: '已知', text: 'v₀ = ' + v0 + ' m/s，a = ' + a + ' m/s²，t = ' + t + ' s' },
          { label: '公式', latex: 'x = v_0 t + \\frac{1}{2}at^2', plain: 'x = v₀t + ½at²' },
          { label: '代入', text: 'x = ' + v0 + '×' + t + ' + 0.5×' + a + '×' + t + '²' },
          { label: '结果', text: String(round2(exact)) },
          { label: '单位', text: 'm（米）' }
        ]
      };
    }

    if (tpl.id === 'k05') {
      const angles = [30, 37, 45, 53, 60];
      const v = useOriginal ? 12 : randInt(8, 24);
      const theta = useOriginal ? 37 : angles[randInt(0, angles.length - 1)];
      const ask = useOriginal ? 'vx' : (Math.random() < 0.5 ? 'vx' : 'vy');
      const rad = (theta * Math.PI) / 180;
      const trigVal = ask === 'vx' ? Math.cos(rad) : Math.sin(rad);
      const exact = v * trigVal;
      const compName = ask === 'vx' ? '水平分速度 v_x' : '竖直分速度 v_y';
      const fnName = ask === 'vx' ? 'cos' : 'sin';
      return {
        templateId: tpl.id, chapter: ch, title: tpl.title, source: tpl.source,
        prompt: '铅球以出手速度 v = ' + v + ' m/s、出手角 θ = ' + theta + '° 掷出，求其' + compName + ' = ___ m/s。',
        answer: exact, displayAnswer: exact.toFixed(2) + ' m/s', shortAnswer: exact.toFixed(2), unit: 'm/s',
        steps: [
          { label: '已知', text: 'v = ' + v + ' m/s，θ = ' + theta + '°（' + fnName + theta + '° ≈ ' + trigVal.toFixed(4) + '）' },
          { label: '公式', latex: ask === 'vx' ? 'v_x = v\\cos\\theta' : 'v_y = v\\sin\\theta', plain: ask === 'vx' ? 'v_x = v·cosθ' : 'v_y = v·sinθ' },
          { label: '代入', text: v + ' × ' + trigVal.toFixed(4) },
          { label: '结果', text: '≈ ' + exact.toFixed(2) },
          { label: '单位', text: 'm/s（米/秒）' }
        ]
      };
    }

    if (tpl.id === 'k07') {
      const tTakeoff = useOriginal ? 0.6 : randStep(0.4, 0.8, 0.1);
      const tFlight = useOriginal ? 0.6 : randStep(0.4, 0.8, 0.04);
      const tLand = round2(tTakeoff + tFlight);
      const tHalf = Number((tFlight / 2).toFixed(3));
      const exact = 0.5 * g * tHalf * tHalf;
      const g10Val = 0.5 * 10 * tHalf * tHalf;
      return {
        templateId: tpl.id, chapter: ch, title: tpl.title, source: tpl.source,
        prompt: '测力台记录某运动员原地纵跳时于 t₁ = ' + tTakeoff.toFixed(1) + ' s 离地、t₂ = ' + tLand.toFixed(2).replace(/0$/, '') + ' s 着地（当前取 g = ' + g + ' m/s²），按自由落体公式估算重心腾起高度 H = ___ m。',
        answer: exact,
        displayAnswer: exact.toFixed(2) + ' m' + (g !== 10 && useOriginal ? '（若按原题取 g=10 则为 ' + g10Val.toFixed(2) + ' m）' : ''),
        shortAnswer: exact.toFixed(2),
        unit: 'm',
        steps: [
          { label: '已知', text: '总腾空时间 T = t₂ − t₁ = ' + tFlight.toFixed(2) + ' s；半程下落时间 t = T/2 = ' + tHalf + ' s，g = ' + g + ' m/s²' },
          { label: '公式', latex: 'H = \\frac{1}{2}g\\left(\\frac{T}{2}\\right)^2', plain: 'H = ½g(T/2)²（切忌忘记除以 2）' },
          { label: '代入', text: 'H = 0.5 × ' + g + ' × ' + tHalf + '² = ' + exact.toFixed(4) },
          { label: '结果', text: '≈ ' + exact.toFixed(2) + '（原题 g=10、T=0.6s 正确答案为 0.45 m，误代全程 0.6s 得 1.8 m 是典型错误）' },
          { label: '单位', text: 'm（米）' }
        ]
      };
    }

    if (tpl.id === 'k08') {
      const aChoices = [1, 1.5, 2, 2.5, 3];
      const t1 = useOriginal ? 3 : randInt(2, 5);
      const a = useOriginal ? 2 : aChoices[randInt(0, aChoices.length - 1)];
      const t2 = useOriginal ? 1 : randInt(1, 4);
      const t3 = t1;
      const tTotal = t1 + t2 + t3;
      const vmax = round2(a * t1);
      const s1 = round2(0.5 * a * t1 * t1);
      const s2 = round2(vmax * t2);
      const s3 = round2(vmax * t3 - 0.5 * a * t3 * t3);
      const exact = round2(s1 + s2 + s3);
      return {
        templateId: tpl.id, chapter: ch, title: tpl.title, source: tpl.source,
        prompt: '跑步运动员从静止出发热身跑：前 ' + t1 + ' s 匀加速（a = ' + a + ' m/s²），随后 ' + t2 + ' s 匀速，最后 ' + t3 + ' s 匀减速至静止（减速加速度大小同为 ' + a + ' m/s²）。求 ' + tTotal + ' s 总距离 S总 = ___ m。',
        answer: exact, displayAnswer: exact + ' m', shortAnswer: String(exact), unit: 'm',
        steps: [
          { label: '已知', text: 'v₀ = 0，t₁ = ' + t1 + ' s，a = ' + a + ' m/s² ⇒ v = ' + vmax + ' m/s；t₂ = ' + t2 + ' s；t₃ = ' + t3 + ' s' },
          { label: '公式', latex: 'S_{\\text{总}} = \\frac{1}{2}at_1^2 + vt_2 + \\left(vt_3 - \\frac{1}{2}at_3^2\\right)', plain: 'S总 = ½at₁² + vt₂ + (vt₃ − ½at₃²)' },
          { label: '代入', text: 'S₁ = ' + s1 + ' m，S₂ = ' + s2 + ' m，S₃ = ' + s3 + ' m' },
          { label: '结果', text: s1 + ' + ' + s2 + ' + ' + s3 + ' = ' + exact },
          { label: '单位', text: 'm（米）' }
        ]
      };
    }

    // k06 中心差分
    const dtChoices = [0.01, 0.02, 0.04, 0.05];
    const dt = useOriginal ? 0.02 : dtChoices[randInt(0, dtChoices.length - 1)];
    const xPrev = useOriginal ? 1.20 : randStep(0.5, 3.0, 0.1);
    const speedSeed = useOriginal ? 9.5 : randStep(4.0, 11.0, 0.5);
    const xCurr = useOriginal ? 1.38 : round2(xPrev + speedSeed * dt * 0.96);
    const xNext = useOriginal ? 1.58 : round2(xPrev + speedSeed * 2 * dt);
    const exact = (xNext - xPrev) / (2 * dt);
    return {
      templateId: tpl.id, chapter: ch, title: tpl.title, source: tpl.source,
      prompt: '高速摄像帧间隔 Δt = ' + dt + ' s，连续三帧水平坐标 x_{i−1} = ' + xPrev.toFixed(2) + ' m，x_i = ' + xCurr.toFixed(2) + ' m，x_{i+1} = ' + xNext.toFixed(2) + ' m。用中心差分法求第 i 帧瞬时速度 v_xi = ___ m/s。',
      answer: exact, displayAnswer: exact.toFixed(2) + ' m/s', shortAnswer: exact.toFixed(2), unit: 'm/s',
      steps: [
        { label: '已知', text: 'x_{i−1} = ' + xPrev.toFixed(2) + ' m，x_{i+1} = ' + xNext.toFixed(2) + ' m，2Δt = ' + (2 * dt).toFixed(2) + ' s' },
        { label: '公式', latex: 'v_{xi} = \\frac{x_{i+1} - x_{i-1}}{2\\Delta t}', plain: 'v_xi = (x_{i+1} − x_{i−1}) / (2Δt)' },
        { label: '代入', text: '(' + xNext.toFixed(2) + ' − ' + xPrev.toFixed(2) + ') / ' + (2 * dt).toFixed(2) },
        { label: '结果', text: exact.toFixed(2) },
        { label: '单位', text: 'm/s（米/秒）' }
      ]
    };
  }

  APP.calc = {
    parseNumericInput,
    gradeNumeric,
    generateProblem
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.calc;
  }
})(typeof window !== 'undefined' ? window : globalThis);
