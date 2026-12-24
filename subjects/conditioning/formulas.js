(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.formulas = [
    {
      id: 'c_f01', type: 'formula', chapter: 'neuro', name: '反应力量指数（RSI）',
      latex: '\\mathrm{RSI} = \\frac{\\text{跳跃高度}}{\\text{触地时间}}',
      lhsLatex: '\\mathrm{RSI}', rhsLatex: '\\frac{\\text{跳跃高度}}{\\text{触地时间}}',
      plain: 'RSI = 跳跃高度 / 触地时间', plainLhs: 'RSI',
      symbols: '跳跃高度：跳深/纵跳高度；触地时间：地面接触时间', units: 'm/s（比值）',
      condition: '评估离心-向心收缩转换效率、监控爆发力与疲劳、确定超等长高度', refIds: ['c_t07', 'c_p09']
    },
    {
      id: 'c_f02', type: 'formula', chapter: 'strength', name: '肌肉功率公式',
      latex: 'P = F \\times v',
      lhsLatex: 'P', rhsLatex: 'F \\times v',
      plain: '功率 = 力量 × 速度', plainLhs: 'P',
      symbols: 'P: 功率；F: 力量；v: 速度', units: 'W (N·m/s)',
      condition: 'P-V 曲线呈先升后降抛物线，存在最优负荷点（约 30%–60% 1RM）', refIds: ['c_t06', 'c_p05']
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.formulas;
  }
})(typeof window !== 'undefined' ? window : globalThis);
