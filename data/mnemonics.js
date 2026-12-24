(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.data = BM.data || {};

  const mnemonics = [
    {
      id: 'm01',
      topic: '骨杠杆',
      text: '一平二省三速度：抬头平衡、提踵省力、弯举求速度',
      refIds: ['t07', 'c03'],
      source: '补充'
    },
    {
      id: 'm02',
      topic: '运动学特征',
      text: '空、时、时空：步长看空间，支撑腾空看时间，出手速度看时空',
      refIds: ['t03', 'p06'],
      source: '补充'
    },
    {
      id: 'm03',
      topic: '稳定性因素',
      text: '面、心、角、数：面越大、心越低、角越大、系数越大 → 越稳',
      refIds: ['t12', 't14', 't15', 'p04'],
      source: '补充'
    },
    {
      id: 'm04',
      topic: '人体平衡六特点',
      text: '不静、内力、补偿、自控、心理、耗能',
      refIds: ['p05'],
      source: '补充'
    },
    {
      id: 'm05',
      topic: '惯性参数',
      text: '转、心、量、位：转动惯量、质心位置、相对质量、相对位置',
      refIds: ['p07', 't09', 't10', 't13'],
      source: '补充'
    },
    {
      id: 'm06',
      topic: '力的三要素',
      text: '大小、方向、作用点 —— 外效应变“运动”，内效应变“形状”',
      refIds: ['p02'],
      source: '补充'
    },
    {
      id: 'm07',
      topic: '内外力关系',
      text: '相对、内改外、外练内',
      refIds: ['p03'],
      source: '补充'
    },
    {
      id: 'm08',
      topic: '摆动动作作用',
      text: '升重心、加压力、减负荷',
      refIds: ['c05', 't04'],
      source: '补充'
    },
    {
      id: 'm09',
      topic: '动量定理应用',
      text: '缓冲延时间→减力；超越器械/S划水延距离→增冲量',
      refIds: ['t16', 't23', 'p10', 'p11', 'p16'],
      source: '补充'
    },
    {
      id: 'm10',
      topic: '伯努利 / 马格努斯',
      text: '快流低压；旋转造压差 → 轨迹拐弯（香蕉球）',
      refIds: ['t18', 't20', 'c09'],
      source: '补充'
    },
    {
      id: 'm11',
      topic: '乒乓球加转',
      text: '摩上部、拉长距、挥快臂',
      refIds: ['p15'],
      source: '补充'
    },
    {
      id: 'm12',
      topic: '鞭打',
      text: '由近及远，先发后制',
      refIds: ['t22'],
      source: '补充'
    },
    {
      id: 'm13',
      topic: '肌肉三元素模型',
      text: '收主、并被、串固有（收缩元主动张力、并联被动张力、串联固有弹性）',
      refIds: ['t27', 'p19'],
      source: '补充'
    },
    {
      id: 'm14',
      topic: '纵跳 GRF 曲线应用题',
      text: '五点顺序记“52143”，算腾起高度“腾空时间先除二”',
      refIds: ['p22'],
      source: '补充'
    },
    {
      id: 'm15',
      topic: '骑姿与空气阻力',
      text: 'α 角越小人越直，迎风越大阻力大；俯身冲刺 α 最大阻力最小',
      refIds: ['c10'],
      source: '补充'
    }
  ];

  BM.data.mnemonics = mnemonics;

  BM.data.getMnemonicsFor = function (refId) {
    return mnemonics.filter((m) => m.refIds.includes(refId));
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = mnemonics;
  }
})(typeof window !== 'undefined' ? window : globalThis);
