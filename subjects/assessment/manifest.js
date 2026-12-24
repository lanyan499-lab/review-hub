(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.assessment = APP.subjects.assessment || {});

  S.manifest = {
    id: 'assessment',
    name: '运动能力测试与评估',
    chapters: [
      { id: 'ch1', name: '第1章 测试、数据分析和结果' },
      { id: 'ch2', name: '第2章 身体成分' },
      { id: 'ch3', name: '第3章 心率和血压' },
      { id: 'ch4', name: '第4章 新陈代谢' },
      { id: 'ch5', name: '第5章 有氧功率' },
      { id: 'ch6', name: '第6章 乳酸阈' },
      { id: 'ch7', name: '第7章 肌肉力量' },
      { id: 'ch8', name: '第8章 肌肉耐力' },
      { id: 'ch9', name: '第9章 功率' },
      { id: 'ch10', name: '第10章 速度和灵敏' },
      { id: 'ch11', name: '第11章 灵活性' },
      { id: 'ch12', name: '第12章 平衡和稳定性' }
    ],
    itemTypes: ['term', 'principle', 'choice', 'formula', 'calc'],
    examBlueprint: { term: 10, choice: 10, short: 5, calc: 3 },
    hasCalc: true
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.manifest;
  }
})(typeof window !== 'undefined' ? window : globalThis);
