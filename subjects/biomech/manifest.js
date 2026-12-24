(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.biomech = APP.subjects.biomech || {});

  S.manifest = {
    id: 'biomech',
    name: '运动生物力学',
    // 章节按学习顺序排列（14 天计划按此顺序推进新卡）
    chapters: [
      { id: 'kin', name: '运动学' },
      { id: 'dyn', name: '动力学（力与动量）' },
      { id: 'body', name: '人体惯性参数与平衡' },
      { id: 'rot', name: '转动' },
      { id: 'fluid', name: '流体' },
      { id: 'tech', name: '动作技术' }
    ],
    // 章节页分段控件展示的题型
    itemTypes: ['term', 'principle', 'choice', 'formula', 'calc'],
    // 仿真卷及 D12 考前仿真配置
    examBlueprint: { term: 10, choice: 10, short: 5, calc: 3 },
    hasCalc: true
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.manifest;
  }
})(typeof window !== 'undefined' ? window : globalThis);
