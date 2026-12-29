(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.calc = [
    {
      id: 'c_k01', type: 'calc', chapter: 'm10', title: '冲量（Impulse）计算', source: '补充', important: true,
      params: { F: { min: 400, max: 1200, step: 50 }, dt: { min: 0.15, max: 0.45, step: 0.05 } },
      original: {
        params: { F: 800, dt: 0.25 },
        stem: '某运动员蹬伸起跳时，平均净竖直作用力 F = 800 N，持续作用时间 Δt = 0.25 s，求该过程产生的冲量 I = ___ N·s。'
      },
      stem: (p) => `某运动员蹬伸起跳时，平均净竖直作用力 F = ${p.F} N，作用时间 Δt = ${p.dt.toFixed(2)} s，求冲量 I = ___ N·s。`,
      solve: (p) => {
        const I = p.F * p.dt;
        return {
          answer: I,
          unit: 'N·s',
          steps: [
            `平均净作用力 F = ${p.F} N，作用时间 Δt = ${p.dt.toFixed(2)} s`,
            'I = F · Δt',
            `I = ${p.F} × ${p.dt.toFixed(2)} = ${I.toFixed(2)}`,
            `${I.toFixed(2)}`,
            'N·s（牛·秒）'
          ]
        };
      }
    },
    {
      id: 'c_k02', type: 'calc', chapter: 'm10', title: '力发展速率（RFD）计算', source: '补充', important: true,
      params: { dF: { min: 300, max: 1500, step: 100 }, dt: { min: 0.05, max: 0.25, step: 0.05 } },
      original: {
        params: { dF: 900, dt: 0.15 },
        stem: '等长大腿中位拉测试中，运动员在发力最初 Δt = 0.15 s 内力量增加了 ΔF = 900 N，求平均力发展速率 RFD = ___ N/s。'
      },
      stem: (p) => `等长力量测试中，运动员在 Δt = ${p.dt.toFixed(2)} s 内力量增加了 ΔF = ${p.dF} N，求平均力发展速率 RFD = ___ N/s。`,
      solve: (p) => {
        const rfd = p.dF / p.dt;
        return {
          answer: rfd,
          unit: 'N/s',
          steps: [
            `力量增量 ΔF = ${p.dF} N，时间窗口 Δt = ${p.dt.toFixed(2)} s`,
            'RFD = ΔF / Δt',
            `RFD = ${p.dF} / ${p.dt.toFixed(2)} = ${rfd.toFixed(2)}`,
            `${rfd.toFixed(2)}`,
            'N/s（牛/秒）'
          ]
        };
      }
    },
    {
      id: 'c_k03', type: 'calc', chapter: 'm10', title: '肌肉功率 P = F·v 计算', source: '补充', important: true,
      params: { F: { min: 500, max: 1400, step: 50 }, v: { min: 0.6, max: 1.6, step: 0.1 } },
      original: {
        params: { F: 1000, v: 1.2 },
        stem: '高翻爆发力练习中，运动员对杠铃施加的平均竖直力 F = 1000 N，杠铃上升平均速度 v = 1.2 m/s，求平均输出功率 P = ___ W。'
      },
      stem: (p) => `爆发力抗阻练习中，平均作用力 F = ${p.F} N，动作平均速度 v = ${p.v.toFixed(1)} m/s，求平均输出功率 P = ___ W。`,
      solve: (p) => {
        const P = p.F * p.v;
        return {
          answer: P,
          unit: 'W',
          steps: [
            `力量 F = ${p.F} N，速度 v = ${p.v.toFixed(1)} m/s`,
            'P = F · v',
            `P = ${p.F} × ${p.v.toFixed(1)} = ${P.toFixed(2)}`,
            `${P.toFixed(2)}`,
            'W（瓦特）'
          ]
        };
      }
    },
    {
      id: 'c_k04', type: 'calc', chapter: 'm10', title: '抗阻训练量（Volume Load）计算', source: '补充', important: true,
      params: { sets: [3, 4, 5], reps: [4, 5, 6, 8, 10], load: { min: 60, max: 140, step: 10 } },
      original: {
        params: { sets: 4, reps: 5, load: 100 },
        stem: '某运动员深蹲主项完成 4 组、每组 5 次、负荷重量 100 kg，求该动作的总训练量 = ___ kg。'
      },
      stem: (p) => `某运动员深蹲完成 ${p.sets} 组、每组 ${p.reps} 次、负荷重量 ${p.load} kg，求总训练量 = ___ kg。`,
      solve: (p) => {
        const vol = p.sets * p.reps * p.load;
        return {
          answer: vol,
          unit: 'kg',
          steps: [
            `组数 = ${p.sets} 组，每组次数 = ${p.reps} 次，负荷重量 = ${p.load} kg`,
            '训练量 = 组数 × 每组次数 × 负荷重量',
            `训练量 = ${p.sets} × ${p.reps} × ${p.load} = ${vol}`,
            `${vol}`,
            'kg（千克）'
          ]
        };
      }
    },
    {
      id: 'c_k05', type: 'calc', chapter: 'm10', title: '反应力量指数（RSI）计算', source: '补充', important: true,
      params: { h: { min: 0.30, max: 0.54, step: 0.02 }, tc: { min: 0.16, max: 0.28, step: 0.02 } },
      original: {
        params: { h: 0.44, tc: 0.20 },
        stem: '跳深测试中，运动员跳跃高度为 0.44 m，地面接触时间为 0.20 s，求其反应力量指数 RSI = ___ m/s。'
      },
      stem: (p) => `跳深测试中，运动员跳跃高度为 ${p.h.toFixed(2)} m，触地时间为 ${p.tc.toFixed(2)} s，求反应力量指数 RSI = ___ m/s。`,
      solve: (p) => {
        const rsi = p.h / p.tc;
        return {
          answer: rsi,
          unit: 'm/s',
          steps: [
            `跳跃高度 = ${p.h.toFixed(2)} m，触地时间 = ${p.tc.toFixed(2)} s`,
            'RSI = 跳跃高度 / 触地时间',
            `RSI = ${p.h.toFixed(2)} / ${p.tc.toFixed(2)} = ${rsi.toFixed(2)}`,
            `${rsi.toFixed(2)}`,
            'm/s（比值）'
          ]
        };
      }
    },
    {
      id: 'c_k06', type: 'calc', chapter: 'm10', title: '急性/慢性负荷比（ACWR）计算', source: '补充', important: true,
      params: { acute: { min: 1800, max: 3600, step: 200 }, chronic: { min: 1600, max: 2800, step: 200 } },
      original: {
        params: { acute: 2800, chronic: 2000 },
        stem: '某运动员近 7 天急性训练负荷为 2800 AU，近 28 天周均慢性负荷为 2000 AU，求急性/慢性负荷比 ACWR = ___。'
      },
      stem: (p) => `某运动员近 7 天急性负荷为 ${p.acute} AU，近 28 天周均慢性负荷为 ${p.chronic} AU，求 ACWR = ___。`,
      solve: (p) => {
        const acwr = p.acute / p.chronic;
        const zone = acwr > 1.5 ? '高于 1.5（高损伤风险预警）' : (acwr >= 0.8 && acwr <= 1.3 ? '处于 0.8–1.3 相对安全区' : '偏离 0.8–1.3 甜蜜区，需结合周期判断');
        return {
          answer: acwr,
          unit: '',
          steps: [
            `急性负荷（7 天）= ${p.acute} AU，慢性负荷（28 天周均）= ${p.chronic} AU`,
            'ACWR = 急性负荷 / 慢性负荷',
            `ACWR = ${p.acute} / ${p.chronic} = ${acwr.toFixed(2)}`,
            `${acwr.toFixed(2)}（${zone}）`,
            '无量纲比值'
          ]
        };
      }
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.calc;
  }
})(typeof window !== 'undefined' ? window : globalThis);
