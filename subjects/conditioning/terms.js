(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.terms = [
    {
      id: 'c_t01', type: 'term', chapter: 'basic', title: '基础体能与专项体能', page: 'P2',
      def: '基础体能：【各方面】的身体素质；专项体能：匹配【专项动作模式】的动作。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t02', type: 'term', chapter: 'basic', title: '训练负荷', page: 'P2',
      def: '训练负荷包括【训练量】和【训练强度】，可以通过【心率、血压、血乳酸、血红蛋白、尿蛋白】等生理、生化指标监测。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t03', type: 'term', chapter: 'strength', title: '力量素质', page: 'P3',
      def: '一个人体能系统中与【肌肉力量】相关的各项能力和特征。力量素质包括：【最大力量】、【速度力量】、【力量耐力】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t04', type: 'term', chapter: 'strength', title: '力量产生的生物力学基础', page: 'P3',
      def: '力量的产生不仅仅是肌肉收缩的结果，它与【速度】、【角度】、【结构】、【神经控制】、【杠杆作用】等紧密相连。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t05', type: 'term', chapter: 'strength', title: '肌肉肥大的首要条件', page: 'P3',
      def: '【机械张力】 + 【蛋白质的补充】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t06', type: 'term', chapter: 'strength', title: '功率（P-V 曲线）', page: 'P4',
      def: '功率 = 【力量 × 速度】，是评估【爆发力】的核心指标；随着负荷增加，速度下降，功率呈现【先升后降的抛物线】趋势，存在【最优负荷点】。',
      img: 'pv-curve.svg', imgCaption: '力量-速度（F-V）与功率-负荷（P-V）曲线及最优负荷点'
    },
    {
      id: 'c_t07', type: 'term', chapter: 'neuro', title: '反应力量指数（RSI）', page: 'P1',
      def: '是评估运动员【快速力量能力】的核心指标，计算公式为【跳跃高度】与【地面接触时间】的比值；主要反映神经肌肉系统在【离心-向心收缩转换】中的效率，体现【牵张反射活性】与【肌腱弹性储能能力】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t08', type: 'term', chapter: 'neuro', title: '后激活增强效应（PAP）', page: 'P3',
      def: '肌肉在经历一次【高强度】的【预先收缩】后，【短时间内】再收缩时，其【力量输出】或【收缩速度】会暂时增强的现象。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t09', type: 'term', chapter: 'neuro', title: '运动单位', page: 'P3',
      def: '一个【α-神经元】与受其支配的【所有肌纤维】组成的【最基本的收缩单位】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t10', type: 'term', chapter: 'neuro', title: '肌梭与高尔基腱器官（本体感受器）', page: 'P3',
      def: '肌梭位于【肌腹内】，感知【肌肉长度变化】，受牵拉时引发【牵张反射】使肌肉收缩；高尔基腱器官位于【肌腱结合部】，监测【肌肉张力】，张力过高时【抑制收缩】、防止损伤。',
      img: 'spindle-gto.svg', imgCaption: '肌梭（肌腹内·测长度·兴奋收缩）与高尔基腱器官（肌腱结合部·测张力·抑制保护）对比'
    },
    {
      id: 'c_t11', type: 'term', chapter: 'speed_flex', title: '速度素质', page: 'P4',
      def: '包括：【位移速度】（周期性运动中人通过一定距离的时间）、【反应速度】（人对各种刺激产生反应的快慢）、【动作速度】（单个动作的时间长短）。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t12', type: 'term', chapter: 'speed_flex', title: '灵敏素质', page: 'P7',
      def: '灵敏是指【快速变速、变向】的能力，是【速度、爆发力、平衡、协调】等素质的综合反应。',
      img: null, imgCaption: '无图'
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.terms;
  }
})(typeof window !== 'undefined' ? window : globalThis);
