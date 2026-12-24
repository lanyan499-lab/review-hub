(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.assessment = APP.subjects.assessment || {});

  S.choicePoints = [
    {
      id: 'a_c01', type: 'choice', chapter: 'ch1', title: '相关系数 r 的含义', page: 'P1 / P13',
      content: '零相关（r=0）、低相关（r 趋近于 0）、高相关（r 趋近于 1）、完全相关（r=1）；r=0.75 表示正相关，但相关性不等于因果关系。',
      question: {
        stem: '通过计算，身高和体重这两个变量之间的相关系数为 0.75，则两者之间的关系为（ ）',
        options: ['负相关', '完全相关', '完全不相关', '正相关'],
        answer: 3,
        explain: 'r = +0.75 > 0 且未达 1，属于正相关（高正相关）。'
      }
    },
    {
      id: 'a_c02', type: 'choice', chapter: 'ch1', title: '筛选测试三条件与描述统计指标', page: 'P1 / P13',
      content: '筛选测试三条件：效度、信度、可行性。描述性分析常用统计指标：平均数、中位数、众数（集中趋势与离散趋势常用平均数和标准差）。',
      question: {
        stem: '选择运动能力测试时首先考虑的三个条件是（ ）',
        options: ['效度、信度、可行性', '速度、力量、耐力', '平均数、中位数、众数', '身高、体重、体脂'],
        answer: 0,
        explain: '筛选测试的条件为效度、信度和可行性。'
      }
    },
    {
      id: 'a_c03', type: 'choice', chapter: 'ch2', title: '身体成分分析的黄金标准', page: 'P2 / P13',
      content: '水下称重法一直以来被认为是最准确的测量方法，是分析身体成分的黄金标准。',
      question: {
        stem: '（ ）一直以来被认为是最准确的测量方法，是分析身体成分的黄金标准。',
        options: ['水下称重法', '生物电阻抗分析法', '双能 X 线吸收分析法', '气体置换分析法'],
        answer: 0,
        explain: '水下称重法是身体成分分析的黄金标准。'
      }
    },
    {
      id: 'a_c04', type: 'choice', chapter: 'ch2', title: '人体测量学指标与皮褶点位', page: 'P2 / P14',
      content: '人体测量学测试指标包括身高、体重、腰臀比、体脂等，血压属于心血管指标而非人体测量学指标；皮褶厚度法分为 2、3、4、7 点位测试法。',
      question: {
        stem: '下面不属于人体测量学测试指标的是（ ）',
        options: ['身高', '腰臀比', '血压', '体脂'],
        answer: 2,
        explain: '血压属于循环系统生理指标，不属于人体测量学测试指标。'
      }
    },
    {
      id: 'a_c05', type: 'choice', chapter: 'ch3', title: '年龄预测最大心率', page: 'P3 / P15',
      content: '最大心率 MHR = 220 − 年龄。40 岁男性预测最大心率为 220 − 40 = 180 次/分。',
      question: {
        stem: '一个 40 岁的男性用年龄预测的最大心率为多少次每分钟？（ ）',
        options: ['170', '180', '190', '200'],
        answer: 1,
        explain: 'MHR = 220 − 40 = 180 次/分。'
      }
    },
    {
      id: 'a_c06', type: 'choice', chapter: 'ch3', title: '静息心率与心率测量黄金标准', page: 'P3 / P15',
      content: '正常人静息心率为 60–80 次/min（bpm）；测量心率的黄金标准是心电图。',
      question: {
        stem: '被认为是测量心率的黄金标准是？（ ）',
        options: ['触诊', '听诊', '心电图', '心率电子监测设备'],
        answer: 2,
        explain: '心电图（ECG）是测量心率的黄金标准。'
      }
    },
    {
      id: 'a_c07', type: 'choice', chapter: 'ch3', title: '正常静息心率范围', page: 'P3 / P15',
      content: '在静息状态下，正常人的心率为 60–80 次/min（bpm）。',
      question: {
        stem: '静息状态下正常人的心率为多少次每分钟？（ ）',
        options: ['50~70', '60~80', '70~90', '80~100'],
        answer: 1,
        explain: '正常静息心率范围为 60–80 次/分。'
      }
    },
    {
      id: 'a_c08', type: 'choice', chapter: 'ch3', title: '瓦尔萨尔现象识别', page: 'P4 / P15',
      content: '举重运动中举起个人最大或接近最大重量时屏住呼吸，出现瓦尔萨尔现象。',
      question: {
        stem: '在举重运动中，当举起重量为个人最大或接近最大重量时，人们通常会屏住呼吸，即出现（ ）',
        options: ['运动后过量氧耗', '瓦尔萨尔现象', '乳酸阈值增高', '重心在支持面内'],
        answer: 1,
        explain: '屏气发力使核心稳定同时引起血压急升，称为瓦尔萨尔现象。'
      }
    },
    {
      id: 'a_c09', type: 'choice', chapter: 'ch3', title: '平均动脉压（MAP）定义', page: 'P3 / P15',
      content: '整个心动周期各瞬间动脉血压的平均值称为平均动脉压（MAP）。',
      question: {
        stem: '整个心动周期各瞬间动脉血压的平均值是指（ ）',
        options: ['SBP', 'DBP', 'PP', 'MAP'],
        answer: 3,
        explain: 'MAP = Mean Arterial Pressure（平均动脉压）。'
      }
    },
    {
      id: 'a_c10', type: 'choice', chapter: 'ch3', title: '动脉血压形成条件与影响因素', page: 'P15–16',
      content: '动脉血压的形成条件包括血管中血液充盈、心脏搏动/心室射血和外周阻力；血压一天中最高在起床后 1 小时与下午 6–8 点。',
      verify: true,
      verifyNote: '习题页（P15）“动脉血压的形成条件是”手写标了 A，按生理学应为多选（血液充盈、心室射血、外周阻力等），建议对照课堂讲义确认。',
      question: {
        stem: '触诊测量心率最常用的两个位置是（ ）',
        options: ['手腕掌面桡动脉与颈动脉', '手腕尺动脉与股动脉', '手腕背面桡动脉与肱动脉', '足背动脉与颞浅动脉'],
        answer: 0,
        explain: '心率触诊最常在手腕掌面处的桡动脉和颈动脉进行（对应习题 P16 选 AD）。'
      }
    },
    {
      id: 'a_c11', type: 'choice', chapter: 'ch4', title: '基础代谢率占全天能耗比例', page: 'P17',
      content: '基础代谢率（BMR）所消耗的能量大概占到全天总能量消耗的 60%–75%。',
      question: {
        stem: '基础代谢率所消耗的能量大概占到全天能量消耗的比例为（ ）',
        options: ['60%–75%', '10%–20%', '25%–35%', '5%–10%'],
        answer: 0,
        explain: '基础代谢率占全天总能量消耗的 60%–75%。'
      }
    },
    {
      id: 'a_c12', type: 'choice', chapter: 'ch5', title: '有氧功率极限测试误差比较', page: 'P6 / P17',
      content: 'Storer-Davis（20–70）与 Andersen（15–28）功率自行车极限测试中，Andersen 误差大于 Storer 方案，二者较第一个方案对有氧能力的预测误差都相对较小。',
      question: {
        stem: '下面有氧功率的极限运动测试方法中，（ ）对有氧能力的预测误差最小。',
        options: ['Bruce 方案', 'Balke-Ware 方案', 'Storer-Davis 方案', 'Andersen 方案'],
        answer: 2,
        explain: '笔记 P6 明确指出 Andersen 误差大于 Storer 方案，且二者较前方案误差更小，故 Storer-Davis 误差最小。'
      }
    },
    {
      id: 'a_c13', type: 'choice', chapter: 'ch5', title: '有氧能力测试项目识别', page: 'P6 / P18',
      content: '3000 米跑属于典型的有氧能力测试；400 米折返跑、100 米跑和 30 秒 Wingate 属于无氧/速度/爆发力测试。',
      question: {
        stem: '下列哪项属于测试有氧能力测试？（ ）',
        options: ['3000 米跑', '400 米折返跑', '100 米跑', '30 秒 Wingate 测试'],
        answer: 0,
        explain: '3000 米跑持续时间长，以有氧供能为主。'
      }
    }
  ];

  S.trueFalseBank = [
    { id: 'a_tf01', chapter: 'ch1', refId: 'a_c01', statement: '变量之间的相关性可以提供很多有用的信息，这种关系是一种因果关系。', answer: false, explain: '错误：相关性不等于因果关系（习题 P13 明确打 ×）。' },
    { id: 'a_tf02', chapter: 'ch2', refId: 'a_p05', statement: '腰围要在腰部最粗的地方测量。', answer: false, explain: '错误：腰围应选择腰部最细的地方测量（P2 / P14）。' },
    { id: 'a_tf03', chapter: 'ch2', refId: 'a_p05', statement: '臀部的围度要在臀部最小的地方测量。', answer: false, explain: '错误：臀围应选择臀部最大的地方测量（P2 / P14）。' },
    { id: 'a_tf04', chapter: 'ch2', refId: 'a_p05', statement: '腰臀比可用来评价整体健康，它能够提供确切的体脂百分比。', answer: false, explain: '错误：腰臀比仅反映脂肪分布与健康风险，不能给出确切的体脂百分比（P14）。' },
    { id: 'a_tf05', chapter: 'ch3', refId: 'a_p06', statement: '运动结束后，与久坐型人群相比，训练有素人群的心率恢复至正常水平要慢得多。', answer: false, explain: '错误：训练有素人群心血管功能更强，运动后心率恢复更快（P16）。' },
    { id: 'a_tf06', chapter: 'ch4', refId: 'a_p09', statement: '双标水法通过气体交换来测量代谢速率的方法，与间接呼吸测量热量方法的原理相似。', answer: true, explain: '正确：笔记 P5 明确双标水法“本质是气体交换”（P17）。' },
    { id: 'a_tf07', chapter: 'ch2', refId: 'a_p03', statement: '皮褶厚度测量时，所有测量部位都位于身体的右侧，每次测量间误差不能超过 3mm。', answer: true, explain: '正确：P2 / P14 规范要求。' },
    { id: 'a_tf08', chapter: 'ch10', refId: 'a_t15', statement: '如果需要长期跟踪随访运动员的灵敏能力，应选择闭式技能测试。', answer: true, explain: '正确：闭式技能提前告知方向，可信度高，适合长期跟踪（P9）。' }
  ];

  S.fillBank = [
    { id: 'a_fl01', chapter: 'ch1', refId: 'a_c02', prompt: '选择测试时首先考虑的三个条件是 ___、___ 和 ___。', blanks: ['效度', '信度', '可行性'], explain: '筛选测试三条件：效度、信度、可行性（P1 / P13）。' },
    { id: 'a_fl02', chapter: 'ch1', refId: 'a_c02', prompt: '数据中出现次数最多的一个数据值是 ___。', blanks: ['众数'], explain: '描述统计中出现频次最高的值为众数（P13）。' },
    { id: 'a_fl03', chapter: 'ch2', refId: 'a_c03', prompt: '测量身体成分的黄金标准方法是 ___。', blanks: ['水下称重法'], explain: '水下称重法为身体成分测量黄金标准（P2 / P14）。' },
    { id: 'a_fl04', chapter: 'ch2', refId: 'a_p05', prompt: '人体身体成分按四部分可分为 ___、___、水分、骨质。', blanks: ['脂肪', '瘦体重'], aliases: [['脂肪'], ['瘦体重', '肌肉']], explain: '习题 P13 手写答案：脂肪、瘦体重、水分、骨质。' },
    { id: 'a_fl05', chapter: 'ch3', refId: 'a_p06', prompt: '触诊测量心率时，计数的流程是感知到的第一次脉搏记为 ___。', blanks: ['0'], aliases: [['0', '零']], explain: '第一次脉搏记为 0，随后开始计数（P3 / P16）。' },
    { id: 'a_fl06', chapter: 'ch3', refId: 'a_t04', prompt: '静息时正常收缩压维持在 ___ mmHg，舒张压维持在 ___ mmHg。', blanks: ['100-120', '75-85'], aliases: [['100-120', '100到120', '100~120'], ['75-85', '75到85', '75~85']], explain: '正常收缩压 100–120 mmHg，舒张压 75–85 mmHg（P3 / P16）。' },
    { id: 'a_fl07', chapter: 'ch4', refId: 'a_t07', prompt: '为了维持机体基本供能而消耗的能量称为 ___，通常以千卡为单位。', blanks: ['基础代谢率'], aliases: [['基础代谢率', '基础代谢']], explain: 'P5 / P17 定义。' },
    { id: 'a_fl08', chapter: 'ch9', refId: 'a_t13', prompt: '反应力量指数 RSI = ___ / ___。', blanks: ['跳跃高度', '触地时间'], explain: 'P9 / P15：RSI = 跳跃高度 / 触地时间。' }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      choicePoints: S.choicePoints,
      trueFalseBank: S.trueFalseBank,
      fillBank: S.fillBank
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
