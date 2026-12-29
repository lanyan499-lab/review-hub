(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.manifest = {
    id: 'conditioning',
    name: '体能训练',
    chapters: [
      { id: 'm1', name: '模块1 体能训练的构成与基本概念' },
      { id: 'm2', name: '模块2 力量素质与抗阻训练' },
      { id: 'm3', name: '模块3 速度、灵敏与协调' },
      { id: 'm4', name: '模块4 耐力与有氧工作能力' },
      { id: 'm5', name: '模块5 热身、整理活动与快速伸缩复合训练' },
      { id: 'm6', name: '模块6 周期训练与训练计划' },
      { id: 'm7', name: '模块7 运动恢复、疲劳与过度训练' },
      { id: 'm8', name: '模块8 青少年体能训练与一般/专项体能平衡' },
      { id: 'm9', name: '模块9 专项体能测试与评价' },
      { id: 'm10', name: '模块10 常用术语、公式、计算与综合应用' }
    ],
    itemTypes: ['term', 'principle', 'choice', 'formula', 'calc'],
    // 科目页「考试题型与分值」独立清单
    examStructure: [
      { type: '单选题', count: '5 题', detail: '每题 2 分，共 10 分' },
      { type: '填空题', count: '8 题', detail: '每题 2.5 分，共 20 分' },
      { type: '简答题', count: '5 题', detail: '每题 8 分，共 40 分' },
      { type: '论述（材料分析）题', count: '2 题', detail: '每题 15 分，共 30 分' }
    ],
    // 对齐考试结构：单选 5 题（10分）+ 填空/概念 8 题（20分）+ 简答 5 题（40分）+ 论述 2 题（30分），另配计算专项
    examBlueprint: { term: 8, choice: 5, short: 7, calc: 2 },
    hasCalc: true
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.manifest;
  }
})(typeof window !== 'undefined' ? window : globalThis);
