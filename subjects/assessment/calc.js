(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.assessment = APP.subjects.assessment || {});

  S.calc = [
    {
      id: 'a_k01', type: 'calc', chapter: 'ch3', title: '卡尔文公式计算目标心率（THR）', source: '原题',
      params: { age: { min: 18, max: 45, step: 1 }, rhr: { min: 55, max: 80, step: 1 }, pct: [60, 65, 70, 75, 80, 85] },
      original: {
        params: { age: 22, rhr: 72, pct: 70 },
        stem: '一名运动员 22 岁，静息心率为 72 bpm，想以 70% 的 HRR 强度训练，那么目标心率（靶心率）是多少 bpm？'
      },
      stem: (p) => `一名运动员 ${p.age} 岁，静息心率为 ${p.rhr} bpm，想以 ${p.pct}% 的 HRR 强度训练，求目标心率（THR）= ___ bpm。`,
      solve: (p) => {
        const mhr = 220 - p.age;
        const hrr = mhr - p.rhr;
        const thr = (p.pct / 100) * hrr + p.rhr;
        return {
          answer: thr,
          unit: 'bpm',
          steps: [
            `年龄 = ${p.age} 岁，静息心率 RHR = ${p.rhr} bpm，强度 = ${p.pct}%`,
            'MHR = 220 − 年龄；HRR = MHR − RHR；THR = 强度 × HRR + RHR',
            `MHR = 220 − ${p.age} = ${mhr}；HRR = ${mhr} − ${p.rhr} = ${hrr}；THR = ${(p.pct / 100).toFixed(2)} × ${hrr} + ${p.rhr}`,
            `${thr.toFixed(2)}（约 ${Math.round(thr)}）`,
            'bpm（次/分钟）'
          ]
        };
      }
    },
    {
      id: 'a_k02', type: 'calc', chapter: 'ch3', title: '已知 HRR 计算靶心率（THR）', source: '原题',
      params: { hrr: { min: 100, max: 145, step: 5 }, rhr: { min: 56, max: 78, step: 2 }, pct: [55, 60, 65, 70, 75, 80] },
      original: {
        params: { hrr: 130, rhr: 68, pct: 60 },
        stem: '一名运动员的储备心率 HRR 为 130 次/分，静息心率为 68 次/分，想以 60% 的 HRR 强度训练，那么靶心率是多少 bpm？'
      },
      stem: (p) => `一名运动员的储备心率 HRR = ${p.hrr} bpm，静息心率 RHR = ${p.rhr} bpm，以 ${p.pct}% 的 HRR 强度训练，求靶心率 THR = ___ bpm。`,
      solve: (p) => {
        const thr = (p.pct / 100) * p.hrr + p.rhr;
        return {
          answer: thr,
          unit: 'bpm',
          steps: [
            `HRR = ${p.hrr} bpm，RHR = ${p.rhr} bpm，强度 = ${p.pct}%`,
            'THR = 强度 × HRR + RHR',
            `THR = ${(p.pct / 100).toFixed(2)} × ${p.hrr} + ${p.rhr}`,
            `${thr.toFixed(2)}`,
            'bpm（次/分钟）'
          ]
        };
      }
    },
    {
      id: 'a_k03', type: 'calc', chapter: 'ch3', title: '静息状态平均动脉压（MAP）计算', source: '原题',
      params: { sbp: { min: 105, max: 135, step: 5 }, dbp: { min: 65, max: 90, step: 5 } },
      original: {
        params: { sbp: 120, dbp: 80 },
        stem: '一运动员 120 心室收缩压 / 80 心室舒张压，计算静息状态下此运动员的平均动脉压 MAP = ___ mmHg。'
      },
      stem: (p) => `某运动员收缩压 SBP = ${p.sbp} mmHg、舒张压 DBP = ${p.dbp} mmHg，求静息状态下的平均动脉压 MAP = ___ mmHg。`,
      solve: (p) => {
        const map = (1 / 3) * p.sbp + (2 / 3) * p.dbp;
        return {
          answer: map,
          unit: 'mmHg',
          steps: [
            `静息状态，SBP = ${p.sbp} mmHg，DBP = ${p.dbp} mmHg`,
            '静息 MAP = 1/3 × SBP + 2/3 × DBP',
            `MAP = 1/3 × ${p.sbp} + 2/3 × ${p.dbp}`,
            `${map.toFixed(2)}（约 ${Math.round(map)}）`,
            'mmHg（毫米汞柱）'
          ]
        };
      }
    },
    {
      id: 'a_k04', type: 'calc', chapter: 'ch3', title: '运动期间平均动脉压（MAP）计算', source: '原题',
      params: { sbp: { min: 130, max: 170, step: 10 }, dbp: { min: 70, max: 95, step: 5 } },
      original: {
        params: { sbp: 140, dbp: 80 },
        stem: '一运动员 140 心室收缩压 / 80 心室舒张压，计算运动期间此运动员的平均动脉压 MAP = ___ mmHg。'
      },
      stem: (p) => `某运动员运动时收缩压 SBP = ${p.sbp} mmHg、舒张压 DBP = ${p.dbp} mmHg，求运动期间的平均动脉压 MAP = ___ mmHg。`,
      solve: (p) => {
        const map = 0.5 * p.sbp + 0.5 * p.dbp;
        return {
          answer: map,
          unit: 'mmHg',
          steps: [
            `运动状态，SBP = ${p.sbp} mmHg，DBP = ${p.dbp} mmHg`,
            '运动 MAP = 1/2 × SBP + 1/2 × DBP',
            `MAP = 0.5 × ${p.sbp} + 0.5 × ${p.dbp}`,
            `${map.toFixed(2)}`,
            'mmHg（毫米汞柱）'
          ]
        };
      }
    },
    {
      id: 'a_k05', type: 'calc', chapter: 'ch2', title: 'BMI 身体质量指数计算', source: '补充',
      params: { m: { min: 50, max: 95, step: 2 }, h: { min: 1.55, max: 1.95, step: 0.05 } },
      original: {
        params: { m: 70, h: 1.75 },
        stem: '某受试者体重 70 kg、身高 1.75 m，求其 BMI = ___ kg/m²。'
      },
      stem: (p) => `受试者体重 ${p.m} kg、身高 ${p.h.toFixed(2)} m，求其 BMI = ___ kg/m²。`,
      solve: (p) => {
        const bmi = p.m / (p.h * p.h);
        return {
          answer: bmi,
          unit: 'kg/m²',
          steps: [
            `m = ${p.m} kg，h = ${p.h.toFixed(2)} m`,
            'BMI = 体重(kg) / 身高²(m²)',
            `BMI = ${p.m} / (${p.h.toFixed(2)})² = ${p.m} / ${(p.h * p.h).toFixed(4)}`,
            `${bmi.toFixed(2)}`,
            'kg/m²'
          ]
        };
      }
    },
    {
      id: 'a_k06', type: 'calc', chapter: 'ch9', title: '反应力量指数（RSI）计算', source: '补充',
      params: { h: { min: 0.3, max: 0.65, step: 0.05 }, t: { min: 0.16, max: 0.30, step: 0.02 } },
      original: {
        params: { h: 0.45, t: 0.20 },
        stem: '某运动员跳深测试中跳跃高度为 0.45 m，触地时间为 0.20 s，求其反应力量指数 RSI = ___。'
      },
      stem: (p) => `某运动员跳跃高度 ${p.h.toFixed(2)} m、触地时间 ${p.t.toFixed(2)} s，求反应力量指数 RSI = ___。`,
      solve: (p) => {
        const rsi = p.h / p.t;
        return {
          answer: rsi,
          unit: '',
          steps: [
            `跳跃高度 = ${p.h.toFixed(2)} m，触地时间 = ${p.t.toFixed(2)} s`,
            'RSI = 跳跃高度 / 触地时间',
            `RSI = ${p.h.toFixed(2)} / ${p.t.toFixed(2)}`,
            `${rsi.toFixed(2)}`,
            '比值（m/s）'
          ]
        };
      }
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.calc;
  }
})(typeof window !== 'undefined' ? window : globalThis);
