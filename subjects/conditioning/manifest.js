(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.manifest = {
    id: 'conditioning',
    name: '体能训练',
    chapters: [
      { id: 'basic', name: '体能训练基础与测试' },
      { id: 'strength', name: '力量与爆发力训练' },
      { id: 'neuro', name: '神经肌肉机制与快速伸缩负荷' },
      { id: 'speed_flex', name: '速度、灵敏与柔韧性' }
    ],
    itemTypes: ['term', 'principle', 'choice', 'formula'],
    examBlueprint: { term: 8, choice: 10, short: 5, calc: 0 },
    hasCalc: false
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.manifest;
  }
})(typeof window !== 'undefined' ? window : globalThis);
