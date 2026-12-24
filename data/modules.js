(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.data = BM.data || {};

  const modules = [
    {
      id: 'kin',
      name: '运动学',
      shortName: '运动学',
      desc: '相对关节角、复合运动、运动学特征、速度与加速度、角速度、速度分解、匀变速公式',
      color: '#2563eb'
    },
    {
      id: 'dyn',
      name: '动力学（力与动量）',
      shortName: '动力学',
      desc: '支撑反作用力、力矩、肌力矩、力的效应、内力外力、惯性、F=ma、动量定理、动量守恒、落地缓冲、超越器械、S形划水、损伤载荷',
      color: '#4f46e5'
    },
    {
      id: 'body',
      name: '人体惯性参数与平衡',
      shortName: '惯性与平衡',
      desc: '刚体、环节质心相对位置、环节相对质量、人体总重心、重心板、稳定性、支撑面积、稳定角、有限稳定平衡、平衡条件与特点、惯性参数',
      color: '#0d9488'
    },
    {
      id: 'rot',
      name: '转动',
      shortName: '转动',
      desc: '骨杠杆、转动惯量、动量矩定理/守恒、乒乓球旋转、摆动腿折叠',
      color: '#7c3aed'
    },
    {
      id: 'fluid',
      name: '流体',
      shortName: '流体',
      desc: '伯努利定律、马格努斯效应、香蕉球、骑行阻力',
      color: '#0284c7'
    },
    {
      id: 'tech',
      name: '动作技术',
      shortName: '动作技术',
      desc: '鞭打、缓冲、相向运动、躯干扭转、摆动动作、技术环节与动作阶段、肌肉功率',
      color: '#ea580c'
    }
  ];

  const moduleMap = {};
  modules.forEach((m) => {
    moduleMap[m.id] = m;
  });

  BM.data.modules = modules;
  BM.data.moduleMap = moduleMap;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { modules, moduleMap };
  }
})(typeof window !== 'undefined' ? window : globalThis);
