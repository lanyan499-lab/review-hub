(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.conditioning = APP.subjects.conditioning || {});

  S.terms = [
    // 模块 1
    {
      id: 'c_t01', type: 'term', chapter: 'm1', title: '体能的构成与分类', page: '模块1',
      def: '体能的构成包括【身体形态】、【身体机能】、【运动素质】三个维度；分为【健康体能】与【竞技体能】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t02', type: 'term', chapter: 'm1', title: '运动素质五大要素', page: '模块1',
      def: '运动素质五大要素包括【力量】、【速度】、【耐力】、【柔韧】、【灵敏（含协调）】，需掌握各素质的基本含义与相互关系，并能在具体练习中辨认主要发展的素质。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t03', type: 'term', chapter: 'm1', title: '一般体能与专项体能（SAID 原则）', page: '模块1',
      def: '区别在于是否与专项的【动作结构】、【发力方式】、【能量代谢】相匹配（即【特异性原则/SAID 原则】）；联系在于一般体能是【基础与“底座”】，专项体能是【转化方向】；准备期【一般体能】比重高，临近比赛【专项体能】比重高。',
      img: null, imgCaption: '无图'
    },

    // 模块 2
    {
      id: 'c_t04', type: 'term', chapter: 'm2', title: '最大力量与 1RM', page: '模块2',
      def: '1RM 是指【仅能完成 1 次的最大负荷重量】；最大力量常用负荷为【85%—100% 1RM】、每组【1—6 次】、【3—6 组】、组间休息【2—5 min】。',
      img: 'pv-curve.svg', imgCaption: '力-速度（F-V）与功率-负荷（P-V）曲线：最大力量区（85%–100% 1RM）与爆发力区（30%–60% 1RM）'
    },
    {
      id: 'c_t05', type: 'term', chapter: 'm2', title: '快速力量（爆发力）', page: '模块2',
      def: '爆发力是指【短时间内产生大力量】（【力量 × 速度】）；负荷以【30%—60% 1RM】为主、每组【3—6 次】、【3—6 组】、组间【2—3 min】、【速度下降即停】；训练安排在【课前段、体力充沛时】。',
      img: 'pv-curve.svg', imgCaption: '爆发力最优负荷区（30%–60% 1RM）位于功率抛物线峰值附近'
    },
    {
      id: 'c_t06', type: 'term', chapter: 'm2', title: '力量耐力', page: '模块2',
      def: '力量耐力采用【中小负荷（约 30%—50% 1RM 或自重）】、【多次数（15 次以上）】、【短间歇】；常用手段为【循环练习】、【持续抗阻】、【等长支撑】等。',
      img: null, imgCaption: '无图'
    },

    // 模块 3
    {
      id: 'c_t07', type: 'term', chapter: 'm3', title: '速度素质的分类', page: '模块3',
      def: '速度素质分为【反应速度】、【动作速度】和【移动速度】三类。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t08', type: 'term', chapter: 'm3', title: '速度障碍', page: '模块3',
      def: '在长期单一手段、固定节奏的速度训练中形成的动力定型，导致速度停滞不前；克服方法包括【变换手段】、【改进技术】和【加强力量】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t09', type: 'term', chapter: 'm3', title: '灵敏素质与负荷特点', page: '模块3',
      def: '灵敏分为【一般灵敏】与【专项灵敏】；其训练负荷特点为【强度高】、【量小】、【间歇充分】、安排在【精神状态好时】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t10', type: 'term', chapter: 'm3', title: '力—速度关系与功率', page: '模块3',
      def: '肌肉收缩时外加负荷越大、收缩速度越慢（【力-速度曲线】呈负相关双曲关系）；功率 【P = F·v】，在中等负荷与中等速度区间达到峰值。',
      img: 'pv-curve.svg', imgCaption: '力-速度曲线与功率 P = F·v 关系示意图'
    },

    // 模块 4
    {
      id: 'c_t11', type: 'term', chapter: 'm4', title: '最大摄氧量（VO2max）', page: '模块4',
      def: '人体在进行有大量肌肉群参加的长时间剧烈运动中，心肺功能和肌肉利用氧的能力达到极限水平时，单位时间内所能摄取的【最大氧量】，是评价【有氧工作能力】的核心指标（【“金标准”】）。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t12', type: 'term', chapter: 'm4', title: '乳酸阈（LT / 个体乳酸阈）', page: '模块4',
      def: '递增负荷运动中，血乳酸浓度随运动强度增加由平稳转为【急剧上升的拐点】所对应的运动强度（常用血乳酸【4 mmol/L】或个体拐点表示），是划分【耐力训练强度分区】的关键生理指标。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t13', type: 'term', chapter: 'm4', title: '间歇训练法', page: '模块4',
      def: '对多次练习时的【间歇时间】作出严格规定，使机体处于【不完全恢复状态】下反复进行练习的训练方法；核心参数包括【负荷强度】、【负荷量（练习时间/距离/次数）】和【间歇时间（及组数）】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t14', type: 'term', chapter: 'm4', title: '高强度间歇训练（HIIT）', page: '模块4',
      def: '工作段【强度高】（常以 %VO2max、%最大心率或最大速度衡量）、【间歇短】（常为数秒至数十秒，如 【30—60 s】 或按 【1:1 的功歇比】）、【多次数多组】的间歇训练模式。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t23', type: 'term', chapter: 'm4', title: '无氧耐力核心评价指标', page: '模块4·补充', source: '补充',
      def: '衡量运动员无氧能力与无氧耐力的核心指标包括【Wingate 30 秒无氧功率测试】（峰值功率、平均功率、疲劳指数）、【最高血乳酸与血乳酸清除能力】、【最大累积氧亏（MAOD）】以及球类常用的【反复冲刺能力（RSA）】。',
      img: null, imgCaption: '无图'
    },

    // 模块 5
    {
      id: 'c_t15', type: 'term', chapter: 'm5', title: 'RAMP 热身原则', page: '模块5',
      def: '现代动态热身四步结构：【R（Raise 升高体温与心率）】→【A（Activate 激活核心与目标肌群）】→【M（Mobilize 关节动态活动度）】→【P（Potentiate 专项神经激活与增强）】。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t24', type: 'term', chapter: 'm5', title: '拉伸方法分类（四种方式与主被动）', page: '模块5·补充', source: '补充',
      def: '拉伸分为【静态拉伸】、【动态拉伸】、【弹震式拉伸】和【PNF 拉伸】四种方式；所有拉伸均可通过【主动】或【被动】形式完成（热身以【动态拉伸】为主，训后恢复以【静态拉伸】为主）。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t16', type: 'term', chapter: 'm5', title: '拉长—缩短周期（SSC）', page: '模块5',
      def: '快速伸缩复合训练的核心机制，包含三阶段：【离心拉长阶段】→【转换（amortization）阶段】→【向心缩短阶段】；【转换阶段越短】，【弹性势能】与【牵张反射】的利用越充分。',
      img: 'ssc-phases.svg', imgCaption: '快速伸缩复合训练（SSC）三阶段：离心拉长 → 转换（越短越好）→ 向心缩短'
    },
    {
      id: 'c_t25', type: 'term', chapter: 'm5', title: '快速伸缩复合训练力学与神经生理模型', page: '模块5·补充', source: '补充',
      def: '力学模型由【PEC（并联弹性组件·肌膜）】、【CC（收缩组件·肌动/肌球蛋白）】与【SEC（串联弹性组件·肌腱，储存弹性势能核心）】构成；神经生理模型为【肌梭受牵拉 → Ia 传入 → 脊髓单突触 → α 运动神经元 → 牵张反射收缩】。',
      img: 'ssc-phases.svg', imgCaption: 'SSC 力学储能（SEC）与神经牵张反射协同机制'
    },
    {
      id: 'c_t17', type: 'term', chapter: 'm5', title: '反应力量指数（RSI）', page: '模块5',
      def: '评价快速伸缩复合能力的常用指标，计算公式为 【RSI = 跳跃高度 / 触地时间】，反映神经肌肉系统在【离心—向心转换】中的效率。',
      img: 'ssc-phases.svg', imgCaption: '触地时间越短、跳跃高度越高，RSI 越大'
    },

    // 模块 6
    {
      id: 'c_t18', type: 'term', chapter: 'm6', title: '赛前减量（Tapering）', page: '模块6',
      def: '在【赛季（竞赛）期】临近重大比赛前，通过显著【降低训练量】同时【保持甚至微调高强度】，消除累积疲劳、促成【超量恢复】以在比赛日达到最佳竞技状态的调控策略。',
      img: 'periodization-load.svg', imgCaption: '年度周期负荷曲线与赛前减量（Tapering）窗口'
    },

    // 模块 8
    {
      id: 'c_t19', type: 'term', chapter: 'm8', title: '长期运动员发展（LTAD）理念', page: '模块8',
      def: '遵循青少年生长发育规律的阶段性培养路径：【基础阶段】—【学会训练】—【为训练而训练】—【为比赛而训练】—【为生活而训练】；强调反对【早期专项化】。',
      img: null, imgCaption: '无图'
    },

    // 模块 9
    {
      id: 'c_t26', type: 'term', chapter: 'm9', title: '评估先行原则（无评估不训练）', page: '模块9·补充', source: '补充',
      def: '体能训练坚持【“无评估不训练”】的评估先行原则，设计体能评估测试内容需针对【不同运动项目】进行划分（例如【篮球】侧重 10–20 m 加速与变向，【田径短跑】侧重 30–100 m 直线最高速度）。',
      img: null, imgCaption: '无图'
    },

    // 模块 10
    {
      id: 'c_t27', type: 'term', chapter: 'm10', title: '内部负荷与外部负荷', page: '模块10·补充', source: '补充',
      def: '【内部负荷】反映机体生理与心理应激，常用【心率（客观）】、【RPE（主观）】、Session-RPE、血乳酸与 HRV 评价；【外部负荷】反映客观完成的机械功，抗阻训练看【重量（强度）× 重复次数（量）】，跑步等项目按【速度、距离、配速或功率】量化。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t20', type: 'term', chapter: 'm10', title: '冲量（Impulse）与力发展速率（RFD）', page: '模块10',
      def: '【冲量（Impulse）】是力在作用时间上的累积（【I = F·Δt】），决定物体动量变化；【力发展速率（RFD）】是单位时间内力量的增长速率（【RFD = ΔF / Δt】），反映神经快速发力与爆发启动能力。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t21', type: 'term', chapter: 'm10', title: '急性/慢性负荷比（ACWR）', page: '模块10',
      def: '【急性负荷（通常为近 7 天训练负荷）】与【慢性负荷（通常为近 28 天周均负荷）】的比值，用于监控训练负荷突增与预警运动损伤风险（经验安全“甜蜜区”约 【0.8—1.3】，高于 【1.5】 损伤风险显著升高）。',
      img: null, imgCaption: '无图'
    },
    {
      id: 'c_t22', type: 'term', chapter: 'm10', title: '常用监控术语：RPE 与 HRV', page: '模块10',
      def: '【RPE（主观疲劳/用力感觉量表）】通过运动员主观评分量化内部负荷（如 CR-10 量表，Session-RPE = RPE × 训练时长）；【HRV（心率变异性）】反映自主神经系统（交感/副交感）平衡与机体恢复状态，持续下降提示疲劳累积或过度训练风险。',
      img: null, imgCaption: '无图'
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = S.terms;
  }
})(typeof window !== 'undefined' ? window : globalThis);
