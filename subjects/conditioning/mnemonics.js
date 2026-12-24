(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.mnemonics = [
    { id: 'c_m01', refIds: ['c_p01'], text: '体能四原则：超、循、针、可（超负荷、循序渐进、针对性、可逆性）', source: '补充' },
    { id: 'c_m02', refIds: ['c_p06'], text: '结缔组织适应快慢：骨 > 腱韧 > 筋膜 > 软骨（血供越足长得越快）', source: '补充' },
    { id: 'c_m03', refIds: ['c_t10', 'c_p10'], text: '肌梭 vs 高尔基：肌梭在“腹”测“长”促收缩；高尔基在“腱”测“张”防拉伤', source: '补充' },
    { id: 'c_m04', refIds: ['c_p05'], text: '最大力 vs 爆发力：最大力 85–90% 慢推重；爆发力 30–60% 最快冲（都是 1–6 次）', source: '补充' },
    { id: 'c_m05', refIds: ['c_p08'], text: '快速伸缩五要求：基础力、快转换、循序进、长休息、保安全', source: '补充' }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.mnemonics;
  }
})(typeof window !== 'undefined' ? window : globalThis);
