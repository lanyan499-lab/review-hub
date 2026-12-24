(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.assessment = APP.subjects.assessment || {});

  S.mnemonics = [
    { id: 'a_m01', refIds: ['a_p02'], text: '测试 7 步顺序：非疲 → 敏捷 → 爆力 → 短跑 → 肌耐 → 无氧 → 有氧（先不累、先技巧神经，后疲劳代谢）', source: '补充' },
    { id: 'a_m02', refIds: ['a_p03'], text: '皮褶四要点：右侧测、左手提、下 1cm 读 3 秒、误差不超 3mm', source: '补充' },
    { id: 'a_m03', refIds: ['a_t05', 'a_f05', 'a_f06'], text: 'MAP 权重：静息“二舒一收”（2/3 DBP + 1/3 SBP），运动“对半分”（1/2 + 1/2）', source: '补充' },
    { id: 'a_m04', refIds: ['a_p08'], text: '血压调节：短期看神经（延髓+压力感受器），长期看体液（肾素→血管紧张素 II→缩血管+醛固酮保钠）', source: '补充' },
    { id: 'a_m05', refIds: ['a_p11'], text: '乳酸阈三定法：0.5/1.0 标准法、回归外推法、D-max 最大垂距法', source: '补充' },
    { id: 'a_m06', refIds: ['a_p17'], text: '量角器三确定：旋转轴、固定臂、移动臂', source: '补充' }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.mnemonics;
  }
})(typeof window !== 'undefined' ? window : globalThis);
