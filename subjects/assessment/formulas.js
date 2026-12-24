(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.assessment = APP.subjects.assessment || {});

  S.formulas = [
    {
      id: 'a_f01', type: 'formula', chapter: 'ch2', name: '身体质量指数（BMI）',
      latex: '\\mathrm{BMI} = \\frac{m}{h^2}',
      lhsLatex: '\\mathrm{BMI}', rhsLatex: '\\frac{m}{h^2}',
      plain: 'BMI = 身体质量(kg) / 身高²(m²)', plainLhs: 'BMI',
      symbols: 'm: 身体质量(kg)；h: 身高(m)', units: 'kg/m²',
      condition: '间接评估肥胖风险，但无法区分脂肪与肌肉', refIds: ['a_t02', 'a_p04', 'a_k05']
    },
    {
      id: 'a_f02', type: 'formula', chapter: 'ch3', name: '年龄预测最大心率（MHR）',
      latex: '\\mathrm{MHR} = 220 - \\text{年龄}',
      lhsLatex: '\\mathrm{MHR}', rhsLatex: '220 - \\text{年龄}',
      plain: 'MHR = 220 − 年龄', plainLhs: 'MHR',
      symbols: 'MHR: 最大心率', units: '次/min (bpm)',
      condition: '常用年龄预测最大心率估算公式', refIds: ['a_c05', 'a_k01']
    },
    {
      id: 'a_f03', type: 'formula', chapter: 'ch3', name: '储备心率（HRR）',
      latex: '\\mathrm{HRR} = \\mathrm{MHR} - \\mathrm{RHR}',
      lhsLatex: '\\mathrm{HRR}', rhsLatex: '\\mathrm{MHR} - \\mathrm{RHR}',
      plain: 'HRR = MHR − RHR', plainLhs: 'HRR',
      symbols: 'MHR: 最大心率；RHR: 静息心率', units: 'bpm',
      condition: '卡尔文公式中间量', refIds: ['a_k01', 'a_k02']
    },
    {
      id: 'a_f04', type: 'formula', chapter: 'ch3', name: '目标心率 / 靶心率（卡尔文公式 THR）',
      latex: '\\mathrm{THR} = I \\times \\mathrm{HRR} + \\mathrm{RHR}',
      lhsLatex: '\\mathrm{THR}', rhsLatex: 'I \\times \\mathrm{HRR} + \\mathrm{RHR}',
      plain: 'THR = 运动强度百分比 × HRR + RHR', plainLhs: 'THR',
      symbols: 'I: 运动强度百分比；HRR: 储备心率；RHR: 静息心率', units: 'bpm',
      condition: '按储备心率百分比设定有氧训练强度', refIds: ['a_t03', 'a_k01', 'a_k02']
    },
    {
      id: 'a_f05', type: 'formula', chapter: 'ch3', name: '静息平均动脉压（MAP）',
      latex: '\\mathrm{MAP}_{\\text{静息}} = \\frac{2}{3}\\mathrm{DBP} + \\frac{1}{3}\\mathrm{SBP}',
      lhsLatex: '\\mathrm{MAP}_{\\text{静息}}', rhsLatex: '\\frac{2}{3}\\mathrm{DBP} + \\frac{1}{3}\\mathrm{SBP}',
      plain: '静息 MAP = 2/3 DBP + 1/3 SBP', plainLhs: '静息 MAP',
      symbols: 'SBP: 收缩压；DBP: 舒张压', units: 'mmHg',
      condition: '静息时舒张期约为收缩期的两倍', refIds: ['a_t05', 'a_k03']
    },
    {
      id: 'a_f06', type: 'formula', chapter: 'ch3', name: '运动平均动脉压（MAP）',
      latex: '\\mathrm{MAP}_{\\text{运动}} = \\frac{1}{2}\\mathrm{DBP} + \\frac{1}{2}\\mathrm{SBP}',
      lhsLatex: '\\mathrm{MAP}_{\\text{运动}}', rhsLatex: '\\frac{1}{2}\\mathrm{DBP} + \\frac{1}{2}\\mathrm{SBP}',
      plain: '运动 MAP = 1/2 DBP + 1/2 SBP', plainLhs: '运动 MAP',
      symbols: 'SBP: 收缩压；DBP: 舒张压', units: 'mmHg',
      condition: '运动时心率加快，舒张期与收缩期时长大致相等', refIds: ['a_t05', 'a_k04']
    },
    {
      id: 'a_f07', type: 'formula', chapter: 'ch9', name: '反应力量指数（RSI）',
      latex: '\\mathrm{RSI} = \\frac{\\text{跳跃高度}}{\\text{触地时间}}',
      lhsLatex: '\\mathrm{RSI}', rhsLatex: '\\frac{\\text{跳跃高度}}{\\text{触地时间}}',
      plain: 'RSI = 跳跃高度 / 触地时间', plainLhs: 'RSI',
      symbols: '跳跃高度(m 或 cm)；触地时间(s)', units: 'm/s（或无量纲比值）',
      condition: '评估神经肌肉系统在离心-向心转换中的快速力量效率', refIds: ['a_t13', 'a_k06']
    },
    {
      id: 'a_f08', type: 'formula', chapter: 'ch9', name: 'Wingate 测试阻力负荷（Monark）',
      latex: 'F = 0.075 \\times m',
      lhsLatex: 'F', rhsLatex: '0.075 \\times m',
      plain: '阻力负荷 = 0.075 kg/kg体重 × 体重', plainLhs: 'F',
      symbols: 'm: 受试者体重(kg)；飞轮每转 1.615m', units: 'kg',
      condition: 'Monark 功率计 30 秒 Wingate 无氧功测试外加负荷', refIds: ['a_p15']
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.formulas;
  }
})(typeof window !== 'undefined' ? window : globalThis);
