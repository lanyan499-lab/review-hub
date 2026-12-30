(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.mnemonics = [
    { id: 'c_m01', refIds: ['c_t01', 'c_p01'], text: '体能三维度：形、机、素（身体形态、身体机能、运动素质）；五素质：力、速、耐、柔、灵', source: '补充' },
    { id: 'c_m02', refIds: ['c_t04', 'c_t05', 'c_t06', 'c_p03'], text: '三类力量负荷速记：最大力 85–100% 1–6 次休 2–5 分；爆发力 30–60% 3–6 次掉速即停；力耐 30–50% 15 次以上短间歇', source: '补充' },
    { id: 'c_m03', refIds: ['c_t15', 'c_p11'], text: '热身 RAMP 四步：R 升温、A 激活、M 活动、P 增强（动态为主、充分不疲劳）', source: '补充' },
    { id: 'c_m04', refIds: ['c_t16', 'c_p12'], text: 'SSC 口诀：离—转—向，转换越短越弹跳；3–6 次、3–6 组、隔 48–72 小时，由低到高先双后单', source: '补充' },
    { id: 'c_m05', refIds: ['c_p13', 'c_t18'], text: '年度周期三段：准备高量中强打底座，竞赛低量高强赛前减，过渡低负积极不停训', source: '补充' },
    { id: 'c_m06', refIds: ['c_t19', 'c_p17'], text: 'LTAD 五阶段：基础 → 学会训 → 为训而训 → 为赛而训 → 为生而训（反对早期专项化）', source: '补充' },
    { id: 'c_m07', refIds: ['c_p19'], text: '论述五步高分模板：亮观点 → 写原理 → 专设计（强次组歇频场监）→ 讲安全 → 给评价', source: '补充' },
    { id: 'c_m08', refIds: ['c_t24', 'c_p11'], text: '拉伸四方式：静、动、弹、PNF（皆可主动或被动；热身用动态，训后用静态）', source: '补充' },
    { id: 'c_m09', refIds: ['c_t27', 'c_p20'], text: '内外负荷区分：内部看心率（客观）+ RPE（主观）；外部看重量×次数或速度距离', source: '补充' },
    { id: 'c_m10', refIds: ['c_t25', 'c_p12'], text: '快速伸缩安全门槛：深蹲 1.5 倍体重、单腿站 > 30 秒、次间 5–10 秒、触地 80–140 次、跳深 40–100 cm', source: '补充' }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.mnemonics;
  }
})(typeof window !== 'undefined' ? window : globalThis);
