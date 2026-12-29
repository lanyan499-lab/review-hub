(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.formulas = [
    {
      id: 'c_f01', type: 'formula', chapter: 'm3', name: '肌肉功率公式',
      latex: 'P = F \\cdot v',
      lhsLatex: 'P', rhsLatex: 'F \\cdot v',
      plain: 'P = F · v（功率 = 力量 × 速度）', plainLhs: 'P',
      symbols: 'P: 功率；F: 力量（N）；v: 速度（m/s）', units: 'W（瓦特，N·m/s）',
      condition: '力-速度曲线呈负相关，功率在中等负荷（30%–60% 1RM）处出现峰值', refIds: ['c_t05', 'c_t10']
    },
    {
      id: 'c_f02', type: 'formula', chapter: 'm5', name: '反应力量指数（RSI）',
      latex: '\\mathrm{RSI} = \\frac{\\text{跳跃高度}}{\\text{触地时间}}',
      lhsLatex: '\\mathrm{RSI}', rhsLatex: '\\frac{\\text{跳跃高度}}{\\text{触地时间}}',
      plain: 'RSI = 跳跃高度 / 触地时间', plainLhs: 'RSI',
      symbols: '跳跃高度：纵跳/跳深腾起高度（m 或 cm）；触地时间：地面接触时间（s）', units: 'm/s（或无量纲比值）',
      condition: '评价 SSC 离心—向心转换效率、监控快速伸缩能力与疲劳状态', refIds: ['c_t17', 'c_p12']
    },
    {
      id: 'c_f03', type: 'formula', chapter: 'm10', name: '冲量（Impulse）',
      latex: 'I = F \\cdot \\Delta t',
      lhsLatex: 'I', rhsLatex: 'F \\cdot \\Delta t',
      plain: 'I = F · Δt（冲量 = 平均净力 × 作用时间）', plainLhs: 'I',
      symbols: 'I: 冲量；F: 作用力（N）；Δt: 作用时间（s）', units: 'N·s（牛·秒）',
      condition: '冲量等于动量变化（I = m·Δv），决定起跳离地速度与投掷出手速度', refIds: ['c_t20']
    },
    {
      id: 'c_f04', type: 'formula', chapter: 'm10', name: '力发展速率（RFD）',
      latex: '\\mathrm{RFD} = \\frac{\\Delta F}{\\Delta t}',
      lhsLatex: '\\mathrm{RFD}', rhsLatex: '\\frac{\\Delta F}{\\Delta t}',
      plain: 'RFD = ΔF / Δt（力量变化量 / 作用时间）', plainLhs: 'RFD',
      symbols: 'ΔF: 力量增量（N）；Δt: 发力时间窗口（s，如 0–100 ms）', units: 'N/s（牛/秒）',
      condition: '衡量神经肌肉在极短时间窗口内快速发力的爆发启动能力', refIds: ['c_t20', 'c_p12']
    },
    {
      id: 'c_f05', type: 'formula', chapter: 'm10', name: '抗阻训练量（Volume Load）',
      latex: '\\text{训练量} = \\text{组数} \\times \\text{每组次数} \\times \\text{负荷重量}',
      lhsLatex: '\\text{训练量}', rhsLatex: '\\text{组数} \\times \\text{每组次数} \\times \\text{负荷重量}',
      plain: '训练量 = 组数 × 每组次数 × 负荷重量（Session-RPE 内部负荷 = RPE × 时长）', plainLhs: '训练量',
      symbols: '组数（sets）；次数（reps）；负荷重量（kg）', units: 'kg（或 AU 任意单位）',
      condition: '用于量化外部抗阻训练总量及周期负荷调控', refIds: ['c_p13', 'c_t22']
    },
    {
      id: 'c_f06', type: 'formula', chapter: 'm10', name: '急性/慢性负荷比（ACWR）',
      latex: '\\mathrm{ACWR} = \\frac{\\text{急性负荷（近 7 天）}}{\\text{慢性负荷（近 28 天周均）}}',
      lhsLatex: '\\mathrm{ACWR}', rhsLatex: '\\frac{\\text{急性负荷（近 7 天）}}{\\text{慢性负荷（近 28 天周均）}}',
      plain: 'ACWR = 急性负荷（近 7 天） / 慢性负荷（近 28 天周均）', plainLhs: 'ACWR',
      symbols: '急性负荷：本周（7 天）总负荷；慢性负荷：近 4 周（28 天）周均负荷', units: '无量纲比值',
      condition: '经验安全“甜蜜区”约 0.8–1.3；> 1.5 提示负荷骤增、损伤风险显著升高', refIds: ['c_t21']
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.formulas;
  }
})(typeof window !== 'undefined' ? window : globalThis);
