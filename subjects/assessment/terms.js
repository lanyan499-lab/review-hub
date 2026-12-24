(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.assessment = APP.subjects.assessment || {});

  S.terms = [
    {
      id: 'a_t01', type: 'term', chapter: 'ch1', title: '需求分析', page: 'P1',
      def: '主要包括确定客户的【生活方式】和【运动需求】，当前和过去的【损伤与运动限制】，个人训练经验，以及目前的【健身水平】和各种健身或竞技项目的运动限制。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t02', type: 'term', chapter: 'ch2', title: 'BMI 身体质量指数', page: 'P2',
      def: 'BMI 身体质量指数 = 【身体质量（kg）】 / 【身高的平方（m²）】。',
      img: null, imgCaption: '无图',
      confusion: { text: 'BMI 通过体重与身高平方的比值间接预测，无法区分脂肪和肌肉（如橄榄球运动员体脂约 15% 却可能被 BMI 判为肥胖）；体脂百分比更能准确反映身体成分。', source: '原笔记' }
    },
    {
      id: 'a_t03', type: 'term', chapter: 'ch3', title: '运动心率', page: 'P2',
      def: '是一项反映【运动强度】的间接指标，用于【监控、调整】和有针对性地处理训练计划。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t04', type: 'term', chapter: 'ch3', title: '血压（BP）', page: 'P3',
      def: '血压（BP）是心血管系统内【血液】施加在【血管壁】上的压力。静息时，正常收缩压维持在【100-120mmHg】，舒张压则保持在【75-85mmHg】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t05', type: 'term', chapter: 'ch3', title: '平均动脉压（MAP）', page: 'P3',
      def: '整个心动周期各瞬间动脉血压的平均值。静息时的 MAP = 【2/3DBP + 1/3SBP】；运动时 MAP = 【1/2DBP + 1/2SBP】。',
      img: null, imgCaption: '无图',
      example: { text: '静息时舒张期用时约为收缩期的两倍，故舒张压权重占 2/3；运动时心率加快，舒张期缩短，收缩压与舒张压阶段大致相等，各占 1/2。', source: '原笔记' }
    },
    {
      id: 'a_t06', type: 'term', chapter: 'ch3', title: '瓦尔萨尔现象', page: 'P4',
      def: '举起重量为个人最大或接近最大重量时人们通常会【屏住呼吸】，开始出现瓦尔萨尔现象，虽然这种现象往往使【核心稳定】，但是他还是会引起【SBP 和 DBP 急速升高】，达到血压峰值。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t07', type: 'term', chapter: 'ch4', title: '基础代谢率', page: 'P5',
      def: '为了维持机体【基本功能】而消耗的【能量】称为基础代谢率。',
      img: null, imgCaption: '无图',
      supplement: { text: '通常以千卡为单位，约占全天总能量消耗的 60%–75%。', source: '习题' }
    },
    {
      id: 'a_t08', type: 'term', chapter: 'ch5', title: '有氧功率', page: 'P5',
      def: '指的是肌肉利用来自心肺的【氧气】产生【能量】的能力。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t09', type: 'term', chapter: 'ch6', title: '乳酸阈', page: 'P6',
      def: '通常表示血中【乳酸浓度】随运动强度的增加出现【急剧上升的拐点】，反映人体从【有氧代谢】到【无氧代谢】。',
      img: 'lactate-threshold.svg', imgCaption: '乳酸阈测定：斜坡/台阶递增负荷与回归分析 / D-max 法拐点示意'
    },
    {
      id: 'a_t10', type: 'term', chapter: 'ch7', title: '肌肉力量', page: 'P8',
      def: '一块或一个肌肉群可以产生对抗【外部阻力】的能力。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t11', type: 'term', chapter: 'ch7', title: '等动收缩', page: 'P8',
      def: '是一种特殊的动态收缩，根据设定可以是【离心】也可以是【向心】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t12', type: 'term', chapter: 'ch7', title: '1RM（最大重复次数）', page: 'P8',
      def: '（等张测试）：这个重量只能【蹲一次】，来不了第二回。在【五次之内】测出来否则会疲劳。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t13', type: 'term', chapter: 'ch9', title: '反应力量指数（RSI）', page: 'P9',
      def: 'RSI（反应力量指数）= 【跳跃高度】 / 【触地时间】。',
      img: null, imgCaption: '无图',
      verify: true,
      verifyNote: '习题页（P15）印刷了“公式：9.81 X 腾空时间/2”，与正文（P9）“RSI = 跳跃高度/触地时间”不同（自由落体跳跃高度估算公式为 H = ½g(T/2)²），请对照教材确认。'
    },
    {
      id: 'a_t14', type: 'term', chapter: 'ch10', title: '速度', page: 'P9',
      def: '是指身体在【最短时间】内完成【特定距离】的能力。全程距离【≤100m】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t15', type: 'term', chapter: 'ch10', title: '灵敏', page: 'P9',
      def: '（根据情况）【快速变向】的能力，包含了速度因素，但速度并不是决定灵敏的最重要因素。分为“【闭式技能】”（告诉，可信度高）和“【开式技能】”（不告诉）。',
      img: 'agility-tests.svg', imgCaption: '常见灵敏测试场地：5-10-5 折返跑、T 测试与六边形跳'
    },
    {
      id: 'a_t16', type: 'term', chapter: 'ch11', title: '灵活性', page: 'P11',
      def: '一个关节（或一组关节）能达到的【活动量】，以及关节在这个活动范围内移动的【容易程度】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t17', type: 'term', chapter: 'ch11', title: '柔韧性', page: 'P11',
      def: '特定结构（如肌肉、肌腱、筋膜）的【延展性】，仅是限制【ROM】和阻碍移动的因素之一。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t18', type: 'term', chapter: 'ch11', title: '活动范围（ROM）', page: 'P11',
      def: '在一个关节上可有的【转动量】，或者是一个对骨科学测量。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t19', type: 'term', chapter: 'ch11', title: '自由度（DOF）', page: 'P11',
      def: '关节在每个【平面】上可以活动的【范围】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t20', type: 'term', chapter: 'ch12', title: '稳定性', page: 'P11',
      def: '是一种在受到【外界干扰】后回到【特定位置或动作姿态】的能力。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'a_t21', type: 'term', chapter: 'ch12', title: '平衡', page: 'P11',
      def: '是指在【不移动】的条件下维持中心在【支持面】内，移动会导致平衡破坏。',
      img: null, imgCaption: '无图'
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.terms;
  }
})(typeof window !== 'undefined' ? window : globalThis);
