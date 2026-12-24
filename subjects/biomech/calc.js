(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.biomech = APP.subjects.biomech || {});

  const calcTemplates = [
    {
      id: 'k01',
      type: 'calc',
      module: 'rot',
      title: '转速换算标准角速度',
      source: '原文',
      originalText: '乒乓球转速 60 转/秒，转为标准单位 ___',
      formulaPlain: 'ω = n × 2π',
      formulaLatex: '\\omega = n \\times 2\\pi',
      unit: 'rad/s',
      defaults: { n: 60 },
      ranges: { n: [20, 150] }
    },
    {
      id: 'k02',
      type: 'calc',
      module: 'kin',
      title: '离地重心速度求腾起最大高度',
      source: '原文',
      originalText: '起跳时测得离地重心速度 2 m/s，重心腾起最大高度 ___',
      formulaPlain: 'h = v² / (2g)',
      formulaLatex: 'h = \\frac{v^2}{2g}',
      unit: 'm',
      defaults: { v: 2 },
      ranges: { v: [1.5, 4.0] }
    },
    {
      id: 'k03',
      type: 'calc',
      module: 'kin',
      title: '赛艇桨频与每桨前进距离求平均速度',
      source: '原文',
      originalText: '赛艇匀速时桨频 40 桨/分，每桨前进 10 m，平均速度 ___',
      formulaPlain: 'v = 桨频 × 每桨距离 ÷ 60',
      formulaLatex: 'v = \\frac{f \\times d}{60}',
      unit: 'm/s',
      defaults: { freq: 40, dist: 10 },
      ranges: { freq: [25, 45], dist: [6, 12] }
    },
    {
      id: 'k04',
      type: 'calc',
      module: 'kin',
      title: '匀变速直线运动位移计算',
      source: '补充',
      originalText: '已知初速度 v₀、加速度 a 与时间 t，求匀变速位移 x（对应考点 c04）',
      formulaPlain: 'x = v₀t + ½at²',
      formulaLatex: 'x = v_0 t + \\frac{1}{2}at^2',
      unit: 'm',
      defaults: { v0: 2, a: 1.5, t: 4 },
      ranges: { v0: [0, 6], a: [0.5, 4.0], t: [2, 8] }
    },
    {
      id: 'k05',
      type: 'calc',
      module: 'kin',
      title: '斜抛速度正交分解（求水平/竖直分速度）',
      source: '补充',
      originalText: '已知出手速度 v 与出手角 θ，分解求水平分速度 v_x 与竖直分速度 v_y（对应考点 c07）',
      formulaPlain: 'v_x = v·cosθ，v_y = v·sinθ',
      formulaLatex: 'v_x = v\\cos\\theta,\\quad v_y = v\\sin\\theta',
      unit: 'm/s',
      defaults: { v: 12, theta: 37, ask: 'vx' },
      angles: [30, 37, 45, 53, 60]
    },
    {
      id: 'k06',
      type: 'calc',
      module: 'kin',
      title: '高速摄像中心差分法求瞬时速度',
      source: '补充',
      originalText: '已知连续 3 帧水平坐标 x_{i−1}、x_i、x_{i+1} 与帧间隔 Δt，用中心差分法求第 i 帧瞬时速度 v_xi（对应考点 c14）',
      formulaPlain: 'v_xi = (x_{i+1} − x_{i−1}) / (2Δt)',
      formulaLatex: 'v_{xi} = \\frac{x_{i+1} - x_{i-1}}{2\\Delta t}',
      unit: 'm/s',
      defaults: { xPrev: 1.20, xCurr: 1.38, xNext: 1.58, dt: 0.02 }
    },
    {
      id: 'k07',
      type: 'calc',
      module: 'dyn',
      title: '【真题应用 1】纵跳腾空时间求腾起高度',
      source: '复习纲要',
      originalText: '测力台记录某运动员 0.6 s 离地、1.2 s 着地，按自由落体公式估算重心腾起高度（g 默认 10 m/s² 可切换）',
      formulaPlain: 'H = ½g(T腾空 / 2)²',
      formulaLatex: 'H = \\frac{1}{2}g\\left(\\frac{T}{2}\\right)^2',
      unit: 'm',
      defaults: { tTakeoff: 0.6, tLand: 1.2 }
    },
    {
      id: 'k08',
      type: 'calc',
      module: 'kin',
      title: '【真题应用 2】分段匀加速+匀速+匀减速总位移',
      source: '复习纲要',
      originalText: '由静止出发，前 3 s 匀加速（a=2 m/s²），第 4 s 匀速，第 5–7 s 匀减速（a=−2 m/s²），求 7 s 总位移',
      formulaPlain: 'S总 = ½at₁² + (at₁)t₂ + (v·t₃ − ½at₃²)',
      formulaLatex: 'S_{\\text{总}} = \\frac{1}{2}at_1^2 + vt_2 + \\left(vt_3 - \\frac{1}{2}at_3^2\\right)',
      unit: 'm',
      defaults: { t1: 3, a: 2, t2: 1, t3: 3 }
    }
  ];

  S.calc = calcTemplates;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = calcTemplates;
  }
})(typeof window !== 'undefined' ? window : globalThis);
