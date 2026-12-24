(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.choicePoints = [
    {
      id: 'c_c01', type: 'choice', chapter: 'basic', title: '体能训练四大核心原则', page: 'P2',
      content: '体能训练的核心原则包括：超负荷、循序渐进、针对性、可逆性。',
      question: {
        stem: '以下哪组全部属于体能训练的核心原则？（ ）',
        options: ['超负荷、循序渐进、针对性、可逆性', '效度、信度、可行性、客观性', '速度、力量、耐力、柔韧', '热身、主训、拉伸、冷身'],
        answer: 0,
        explain: '体能训练四大核心原则为超负荷、循序渐进、针对性、可逆性。'
      }
    },
    {
      id: 'c_c02', type: 'choice', chapter: 'strength', title: '结缔组织适应速度排序', page: 'P3',
      content: '结缔组织对运动训练适应速度：骨 > 肌腱，韧带 > 筋膜 > 软骨。',
      question: {
        stem: '结缔组织对运动训练适应速度由快到慢排序正确的是（ ）',
        options: ['骨 > 肌腱/韧带 > 筋膜 > 软骨', '软骨 > 筋膜 > 肌腱/韧带 > 骨', '筋膜 > 骨 > 肌腱/韧带 > 软骨', '肌腱 > 软骨 > 骨 > 筋膜'],
        answer: 0,
        explain: '血供越丰富适应越快：骨 > 肌腱，韧带 > 筋膜 > 软骨。'
      }
    },
    {
      id: 'c_c03', type: 'choice', chapter: 'strength', title: '最大力量与爆发力训练负荷区间', page: 'P7',
      content: '最大力量训练采用 85%–90% 1RM、1–6 次、动作较慢；爆发力训练采用 30%–60% 1RM、1–6 次、最快速度完成。',
      question: {
        stem: '发展爆发力训练通常采用的负荷区间与动作速度要求为（ ）',
        options: ['30%–60% 1RM，最快速度完成', '85%–90% 1RM，动作速度相对较慢', '10%–20% 1RM，匀速慢推', '95%–100% 1RM，力竭次数'],
        answer: 0,
        explain: '爆发力训练以中等负荷（30%–60% 1RM）、1–6 次、最快速度完成为特征。'
      }
    },
    {
      id: 'c_c04', type: 'choice', chapter: 'neuro', title: '肌梭与高尔基腱器官定位与功能', page: 'P3 / P5',
      content: '肌梭位于肌腹内感知肌肉长度变化（Ia 类传入纤维单突触牵张反射引发收缩）；高尔基腱器官位于肌腱结合部监测张力（张力过高时抑制收缩防损伤）。',
      question: {
        stem: '关于肌梭与高尔基腱器官的对比，说法正确的是（ ）',
        options: [
          '肌梭位于肌腹内感知长度变化，高尔基腱器官位于肌腱结合部监测张力',
          '肌梭位于肌腱结合部监测张力，高尔基腱器官位于肌腹内感知长度',
          '两者张力过高时均强烈促进主动肌收缩',
          '两者均只参与慢肌纤维的代谢调节'
        ],
        answer: 0,
        explain: '肌梭在肌腹内测长度并引发牵张反射；高尔基腱器官在肌腱结合部测张力并在过载时抑制收缩。'
      }
    },
    {
      id: 'c_c05', type: 'choice', chapter: 'neuro', title: '牵张反射的传入神经与突触类型', page: 'P5–6',
      content: 'Ia 类传入纤维起始于肌梭内螺旋末梢，经背根入脊髓与 α 运动神经元形成单突触连接。',
      question: {
        stem: '跳深等超等长训练中，介导快速牵张反射的传入纤维与反射类型是（ ）',
        options: ['Ia 类传入纤维、单突触反射', 'II 类纤维、多突触抑制反射', '自主神经交感纤维、体液反射', '运动传出纤维、条件反射'],
        answer: 0,
        explain: 'Ia 类传入纤维经脊髓直接与 α 运动神经元形成单突触连接，实现最快反射性收缩。'
      }
    },
    {
      id: 'c_c06', type: 'choice', chapter: 'speed_flex', title: '动态拉伸与静态拉伸的适用阶段', page: 'P1 / P5–6',
      content: '动态牵拉用于热身阶段（赛前 8–12 分钟，可即时提升下肢爆发力 5%–12%）；静态牵拉用于训练后恢复阶段。',
      question: {
        stem: '赛前热身阶段为即时提升下肢爆发力（5%–12%），最推荐的拉伸方式与时长为（ ）',
        options: ['8–12 分钟动态拉伸', '20 分钟深度静态拉伸', '仅做冷身慢走', '高强度力竭静力支撑'],
        answer: 0,
        explain: '动态拉伸用于热身阶段，8–12 分钟可唤醒肌肉、增强同步并即时提升爆发力。'
      }
    }
  ];

  S.trueFalseBank = [
    { id: 'c_tf01', chapter: 'strength', refId: 'c_t05', statement: '肌肉肥大的首要条件是机械张力与蛋白质的补充。', answer: true, explain: '正确（P3）。' },
    { id: 'c_tf02', chapter: 'neuro', refId: 'c_t10', statement: '高尔基腱器官位于肌腹内，在肌肉被快速拉长时引发牵张反射使肌肉收缩。', answer: false, explain: '错误：位于肌腹内并引发牵张反射的是肌梭；高尔基腱器官位于肌腱结合部，张力过高时抑制收缩。' },
    { id: 'c_tf03', chapter: 'speed_flex', refId: 'c_p11', statement: '静态牵拉（静力拉伸）最适合放在赛前热身阶段以最大化即时爆发力。', answer: false, explain: '错误：静态牵拉适合训练后恢复阶段，热身阶段应采用动态牵拉（P1 / P6）。' },
    { id: 'c_tf04', chapter: 'basic', refId: 'c_p02', statement: '一般体能是专项体能的基础，可增强身体素质并预防损伤。', answer: true, explain: '正确（P2 手写核心要点）。' },
    { id: 'c_tf05', chapter: 'strength', refId: 'c_t06', statement: '在 P-V 曲线中，随着负荷增加速度下降，功率呈现先升后降的抛物线趋势。', answer: true, explain: '正确（P4）。' }
  ];

  S.fillBank = [
    { id: 'c_fl01', chapter: 'basic', refId: 'c_p01', prompt: '体能训练的四大核心原则是 ___、___、___、___。', blanks: ['超负荷', '循序渐进', '针对性', '可逆性'], explain: 'P2 核心原则。' },
    { id: 'c_fl02', chapter: 'strength', refId: 'c_t05', prompt: '肌肉肥大的首要条件是 ___ + ___。', blanks: ['机械张力', '蛋白质的补充'], aliases: [['机械张力'], ['蛋白质的补充', '蛋白质补充']], explain: 'P3 原文。' },
    { id: 'c_fl03', chapter: 'strength', refId: 'c_p06', prompt: '结缔组织对运动训练适应速度：骨 > ___ > 筋膜 > 软骨。', blanks: ['肌腱，韧带'], aliases: [['肌腱，韧带', '肌腱、韧带', '肌腱韧带']], explain: 'P3：骨 > 肌腱，韧带 > 筋膜 > 软骨。' },
    { id: 'c_fl04', chapter: 'neuro', refId: 'c_t09', prompt: '运动单位是由一个 ___ 与受其支配的所有 ___ 组成的最基本收缩单位。', blanks: ['α-神经元', '肌纤维'], aliases: [['α-神经元', 'a-神经元', 'α神经元'], ['肌纤维']], explain: 'P3 定义。' },
    { id: 'c_fl05', chapter: 'speed_flex', refId: 'c_t11', prompt: '速度素质包括 ___、___ 和 ___。', blanks: ['位移速度', '反应速度', '动作速度'], explain: 'P4 三类速度素质。' },
    { id: 'c_fl06', chapter: 'speed_flex', refId: 'c_t12', prompt: '灵敏素质常见的两种测试方法是 ___ 和 ___。', blanks: ['T-test', '六边形跳'], aliases: [['T-test', 'T测试'], ['六边形跳']], explain: 'P7 手写：T-test、六边形跳。' }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      choicePoints: S.choicePoints,
      trueFalseBank: S.trueFalseBank,
      fillBank: S.fillBank
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
