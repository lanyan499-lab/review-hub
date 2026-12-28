(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.biomech = APP.subjects.biomech || {});

  const choicePoints = [
    {
      id: 'c01',
      type: 'choice',
      module: 'rot',
      title: '动量矩定理',
      page: 'P84',
      content: '作用在转动物体上的冲量矩等于同一时间内转动物体动量矩的改变：M(t₂−t₁) = I₂ω₂ − I₁ω₁；冲量矩单位 N·m·s（方向与力矩同），动量矩单位 kg·m²/s（方向与角速度同）；例：跳水前空翻需在蹬板瞬间形成偏心力矩',
      img: 'inertia-leg.svg',
      imgCaption: '动量矩定理：冲量矩 M(t₂−t₁) = I₂ω₂ − I₁ω₁',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '作用在转动物体上的冲量矩等于同一时间内转动物体动量矩的改变，其公式表达正确的是（ ）。',
        options: [
          'M(t₂ − t₁) = I₂ω₂ − I₁ω₁',
          'F(t₂ − t₁) = mv₂ − mv₁',
          'I₁ω₁ = I₂ω₂',
          'M = I·ω'
        ],
        answer: 0,
        explain: '动量矩定理公式为 M(t₂−t₁) = I₂ω₂ − I₁ω₁，注意区分冲量矩（转动）与冲量（平动）。'
      }
    },
    {
      id: 'c02',
      type: 'choice',
      module: 'body',
      title: '平衡的力学条件',
      page: '',
      content: '所受合外力为 0，合外力矩为 0',
      img: 'stability-angle.svg',
      imgCaption: '平衡条件：∑F = 0 且 ∑M = 0',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '物体处于力学平衡状态的必要且充分条件是（ ）。',
        options: [
          '所受合外力为 0，且合外力矩为 0',
          '只需所受合外力为 0',
          '只需所受合外力矩为 0',
          '速度与角速度均为 0，且不受任何外力'
        ],
        answer: 0,
        explain: '力学平衡必须同时满足平动平衡（合外力为 0）和转动平衡（合外力矩为 0）。'
      }
    },
    {
      id: 'c03',
      type: 'choice',
      module: 'rot',
      title: '骨杠杆实例',
      page: 'P56',
      content: 'Ⅰ类平衡（抬头）；Ⅱ类省力（提踵）；Ⅲ类速度（肱二头肌弯举/屈肘）',
      img: 'lever-3types.svg',
      imgCaption: 'Ⅰ类抬头、Ⅱ类提踵、Ⅲ类肱二头肌屈肘弯举',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '下列人体动作与骨杠杆分类对应正确的是（ ）。',
        options: [
          '提踵属于第二类（省力）杠杆，屈肘弯举属于第三类（速度）杠杆',
          '抬头属于第二类（省力）杠杆，提踵属于第一类（平衡）杠杆',
          '屈肘弯举属于第一类（平衡）杠杆，抬头属于第三类（速度）杠杆',
          '提踵属于第三类（速度）杠杆，屈肘弯举属于第二类（省力）杠杆'
        ],
        answer: 0,
        explain: '口诀“一平二省三速度”：Ⅰ类抬头平衡、Ⅱ类提踵省力、Ⅲ类肱二头肌弯举/屈肘为速度杠杆。'
      }
    },
    {
      id: 'c04',
      type: 'choice',
      module: 'kin',
      title: '匀变速直线运动 v-t 曲线与位移公式',
      page: 'P26',
      content: 'v_t = v₀ + at；v-t 图像是一条倾斜直线，纵截距为 v₀，斜率等于加速度 a，图线与时间轴所围的面积表示位移 s = v₀t + ½at²；另有 v_t² − v₀² = 2as',
      img: 'sprint-vt-trapezoid.svg',
      imgCaption: 'v-t 曲线的斜率代表加速度 a，曲线与时间轴所围面积代表位移 s',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '匀变速直线运动中，位移 x 与初速度 v₀、加速度 a、时间 t 的关系式是（ ）。',
        options: [
          'x = v₀t + ½at²',
          'x = v₀t + at²',
          'x = v₀ + at',
          'x = (v² − v₀²) / a'
        ],
        answer: 0,
        explain: '匀变速直线运动位移公式为 x = v₀t + ½at²。'
      }
    },
    {
      id: 'c05',
      type: 'choice',
      module: 'tech',
      title: '摆动动作的作用',
      page: '',
      content: '①提高人体重心的相对高度 ②向上加速时增加人对地面的作用力 ③向上减速时减少下肢关节承受负荷',
      img: 'swing-arm.svg',
      imgCaption: '立定跳远摆臂上摆加速时增加对地面的作用力与地面反作用力',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '下列哪一项不属于体育运动中摆动动作的作用？（ ）',
        options: [
          '向上加速摆动时减小人体对地面的作用力',
          '提高人体重心的相对高度',
          '向上加速时增加人对地面的作用力',
          '向上减速时减少下肢关节承受负荷'
        ],
        answer: 0,
        explain: '向上加速摆动时会“增加”人对地面的作用力（从而增大地面支撑反作用力），而非减小。'
      }
    },
    {
      id: 'c06',
      type: 'choice',
      module: 'dyn',
      title: '牛顿第二定律 F=ma',
      page: '',
      content: '合外力不为 0 时，加速度与合外力成正比，与质量成反比，加速度方向与合外力方向一致；三要点：(1) F 为合外力 (2) 矢量关系式 (3) 加速度与合外力的瞬时关系',
      img: null,
      imgCaption: '无图',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '根据牛顿第二定律 F = ma，当物体所受合外力不为 0 时，关于加速度的叙述正确的是（ ）。',
        options: [
          '加速度与合外力成正比、与质量成反比，且方向与合外力方向一致',
          '加速度方向一定与物体当前速度方向一致',
          '加速度与质量成正比、与合外力成反比',
          '质量越大，相同合外力产生的加速度越大'
        ],
        answer: 0,
        explain: '加速度方向始终与“合外力方向”一致，不一定与速度方向一致（减速时二者相反）。'
      }
    },
    {
      id: 'c07',
      type: 'choice',
      module: 'kin',
      title: '速度的分解与合成',
      page: 'P29',
      content: '正交分解：v_x = v·cosθ，v_y = v·sinθ；合成：合速度大小 v = √(v_x² + v_y²)，方向 θ = arctan(v_y / v_x)',
      img: 'velocity-decompose.svg',
      imgCaption: '铅球斜抛速度 v 按出手角 θ 分解为水平分量 v·cosθ 与竖直分量 v·sinθ',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '铅球以速度 v、与水平方向成 θ 角出手，其水平分速度 v_x 与竖直分速度 v_y 分别为（ ）。',
        options: [
          'v_x = v·cosθ，v_y = v·sinθ',
          'v_x = v·sinθ，v_y = v·cosθ',
          'v_x = v·tanθ，v_y = v·cosθ',
          'v_x = v/cosθ，v_y = v/sinθ'
        ],
        answer: 0,
        explain: 'θ 为速度与水平轴夹角，邻边对应余弦 v_x = v·cosθ，对边对应正弦 v_y = v·sinθ。'
      }
    },
    {
      id: 'c08',
      type: 'choice',
      module: 'kin',
      title: '角速度与角加速度',
      page: 'P35',
      content: '角速度 = 角位移 Δφ / 时间 Δt，ω = Δφ/Δt（单位 rad/s，高转速常用 r/s）；瞬时角速度 ω = lim(Δt→0) Δφ/Δt；角加速度 β = Δω/Δt（单位 rad/s²）',
      img: null,
      imgCaption: '无图',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '描述物体转动快慢的物理量——角速度 ω 的定义式为（ ）。',
        options: [
          'ω = Δφ / Δt',
          'ω = Δt / Δφ',
          'ω = Δφ · Δt',
          'ω = v · r'
        ],
        answer: 0,
        explain: '角速度等于角位移 Δφ 与所用时间 Δt 之比，即 ω = Δφ/Δt，国际单位 rad/s。'
      }
    },
    {
      id: 'c09',
      type: 'choice',
      module: 'fluid',
      title: '香蕉球',
      page: 'P90',
      content: '马格努斯效应的结果。球刚开始运动时平动速度大，旋转压力差引起的轨迹变化较小；运动末期平动速度大幅减小，而旋转角速度减小较慢，故偏转明显，出现转弯现象',
      img: 'banana-kick.svg',
      imgCaption: '香蕉球轨迹：前段近直线，末段因平动减速快、旋转衰减慢而明显拐弯',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '足球比赛中的“香蕉球”在飞行末段发生明显弧线拐弯，这主要体现了下列哪种力学原理？（ ）',
        options: [
          '马格努斯效应',
          '动量守恒定律',
          '牛顿第一定律（惯性）',
          '骨杠杆速度增益效应'
        ],
        answer: 0,
        explain: '香蕉球是马格努斯效应的结果：后期平动速度骤减而旋转角速度衰减慢，侧向偏转更加明显。'
      }
    },
    {
      id: 'c10',
      type: 'choice',
      module: 'fluid',
      title: '骑姿与空气阻力',
      page: 'P95',
      content: '骑姿由姿势角 α（躯干与竖直方向夹角）和肘关节角 β 确定。4 种骑姿：全力冲刺（α=110°, β=75°，阻力最小）、匀高速（α=90°, β=90°）、正常比赛骑行（α=70°, β=125°）、放松骑行（α=50°, β=180°）。风速增大阻力明显增加；α 由 110°→90° 阻力增 14%，90°→70° 增 20%，70°→50° 增 14%',
      img: null,
      imgCaption: '无图',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '骑行姿势角 α（躯干与竖直方向的夹角）对空气阻力影响很大，下列哪种情况空气阻力最小？（ ）',
        options: [
          '全力俯身冲刺时（姿势角 α 最大，迎风面积最小）',
          '直立骑行时（姿势角 α 最小）',
          '姿势角 α 由 110° 减小到 50° 时',
          '风速越大、姿势角 α 越小时'
        ],
        answer: 0,
        explain: '姿势角 α（躯干与竖直方向夹角）越小，身体越直立、迎风面积越大、空气阻力越大；全力俯身冲刺时 α 最大，阻力最小（教材 P95）。'
      }
    },
    {
      id: 'c11',
      type: 'choice',
      module: 'kin',
      title: '速度位移公式',
      page: '',
      content: 'v² − v₀² = 2ax',
      img: null,
      imgCaption: '无图',
      verify: false,
      question: {
        stem: '匀变速直线运动中，不含时间 t 的速度-位移关系公式是（ ）。',
        options: [
          'v² − v₀² = 2ax',
          'v² + v₀² = 2ax',
          'v − v₀ = 2ax',
          'v² − v₀² = ax'
        ],
        answer: 0,
        explain: '由 v = v₀ + at 和 x = v₀t + ½at² 消去 t 可得 v² − v₀² = 2ax。'
      }
    },
    {
      id: 'c12',
      type: 'choice',
      module: 'rot',
      title: '转动惯量影响因素',
      page: 'P64',
      content: 'I = Σmr²；影响因素有三：①物体质量的大小 ②质量相对转轴的分布（离轴越远，转动惯量越大） ③转轴的位置（注意：与角速度无关）',
      img: 'inertia-leg.svg',
      imgCaption: 'I = mr²：质量距转轴越远（r 越大），转动惯量越大',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出',
      question: {
        stem: '关于人体环节转动惯量 I = mr² 的说法，正确的是（ ）。',
        options: [
          '身体质量分布离转轴越远，转动惯量越大',
          '身体质量分布离转轴越近，转动惯量越大',
          '转动惯量只与物体质量有关，与转轴位置无关',
          '转动惯量与旋转角速度成正比'
        ],
        answer: 0,
        explain: 'I = mr²，质量分布离转轴距离 r 越大，转动惯量 I 越大（按距离平方增长）。'
      }
    },
    {
      id: 'c13',
      type: 'choice',
      module: 'body',
      title: '刚体模型特点',
      page: 'P58-59',
      content: '形状和大小不变，内部各点的相对位置不变；人体刚体模型特点：①各环节由具有相同密度和简单几何形状的刚体构成 ②刚体之间由铰链相连接 ③不考虑组织形变及器官的不对称性；刚体有 6 个自由度（3 平动 + 3 转动）',
      img: 'rigid-body.svg',
      imgCaption: '刚体：形状大小不变，内部任意两点间距离恒定',
      verify: false,
      question: {
        stem: '运动生物力学中“刚体模型”的基本特点是（ ）。',
        options: [
          '形状和大小不变，内部各点的相对位置不变',
          '质量为零、体积可忽略不计',
          '在外力作用下只发生弹性形变',
          '只能做直线平动，不能绕轴转动'
        ],
        answer: 0,
        explain: '刚体是由相互间距离始终保持不变的许多质点组成的连续体，即形状、大小及内部各点相对位置不变。'
      }
    },
    {
      id: 'c14',
      type: 'choice',
      module: 'kin',
      title: '中心差分求速度',
      page: '',
      content: '瞬时速度 v_xi = (x_{i+1} − x_{i−1}) / (2Δt)，v_yi = (y_{i+1} − y_{i−1}) / (2Δt)；瞬时加速度 a_xi = (v_{x(i+1)} − v_{x(i−1)}) / (2Δt)（教材 P23）',
      img: null,
      imgCaption: '无图',
      verify: false,
      question: {
        stem: '运动影像解析中，用中心差分法计算第 i 帧水平速度 v_xi 的正确公式是（ ）。',
        options: [
          'v_xi = (x_{i+1} − x_{i−1}) / (2Δt)',
          'v_xi = (x_{i+1} − x_{i−1}) / Δt',
          'v_xi = (x_{i+1} − x_i) / (2Δt)',
          'v_xi = (x_{i+1} + x_{i−1}) / (2Δt)'
        ],
        answer: 0,
        explain: '第 i+1 帧与第 i−1 帧之间间隔 2 帧，时间间隔为 2Δt，因此分母必须是 2Δt。'
      }
    },
    {
      id: 'c15',
      type: 'choice',
      module: 'kin',
      title: '竖直上抛最大高度计算公式',
      page: 'P28',
      content: '最高点 v_t = 0，由 v_t² − v₀² = 2as 取 a = −g, s = H，得 H = v₀²/(2g)；上升时间 t = v₀/g；返回原点总时间 t = 2v₀/g；下落回到抛出点时间与上升时间相同，速度大小相等、方向相反',
      img: null,
      imgCaption: '无图',
      verify: false,
      important: true,
      importantNote: '两份复习资料均重点列出（且教材画星标注）',
      question: {
        stem: '竖直上抛运动中，已知离地初速度 v₀ 与重力加速度 g，其最大腾起高度 H 与上升时间 t 分别为（ ）。',
        options: [
          'H = v₀² / (2g)，t = v₀ / g',
          'H = v₀² / g，t = v₀ / (2g)',
          'H = 2g / v₀²，t = g / v₀',
          'H = ½v₀²g，t = 2v₀ / g'
        ],
        answer: 0,
        explain: '最高点末速度为 0，由 0 − v₀² = −2gH 得 H = v₀²/(2g)，上升时间 t = v₀/g（教材 P28）。'
      }
    },
    {
      id: 'c16',
      type: 'choice',
      module: 'kin',
      title: '匀变速 v-t 图像斜率、截距与面积',
      page: 'P26',
      content: '匀变速直线运动 v-t 图像是一条倾斜直线：纵截距表示初速度 v₀，斜率表示加速度大小 a，图线与时间轴所围的面积表示位移 s',
      img: 'sprint-vt-trapezoid.svg',
      imgCaption: 'v-t 曲线：纵截距 = v₀，斜率 = a，曲线下面积 = 位移 s',
      verify: false,
      question: {
        stem: '在匀变速直线运动的速度—时间（v-t）图像中，图线的斜率、纵截距以及图线与时间轴围成的面积分别表示（ ）。',
        options: [
          '加速度 a、初速度 v₀、位移 s',
          '位移 s、加速度 a、初速度 v₀',
          '初速度 v₀、位移 s、加速度 a',
          '平均速度、末速度、冲量'
        ],
        answer: 0,
        explain: '由 v_t = v₀ + at 可知，纵截距为 v₀，斜率为加速度 a，积分（面积）为位移 s（教材 P26）。'
      }
    },
    {
      id: 'c17',
      type: 'choice',
      module: 'kin',
      title: '速度合成大小与方向角',
      page: 'P29',
      content: '已知互相垂直的分速度 v_x、v_y，合速度大小 v = √(v_x² + v_y²)，方向角 θ = arctan(v_y / v_x)',
      img: 'velocity-decompose.svg',
      imgCaption: '速度正交分解与合成：v = √(vx² + vy²)，tanθ = vy / vx',
      verify: false,
      question: {
        stem: '已知某器械出手时的水平分速度 v_x 与竖直分速度 v_y，其合速度大小 v 与出手角 θ 的计算式为（ ）。',
        options: [
          'v = √(v_x² + v_y²)，θ = arctan(v_y / v_x)',
          'v = v_x + v_y，θ = arctan(v_x / v_y)',
          'v = √(v_x² − v_y²)，θ = arcsin(v_y / v_x)',
          'v = (v_x + v_y) / 2，θ = arccos(v_y / v_x)'
        ],
        answer: 0,
        explain: '根据勾股定理与直角三角形正切定义：v = √(v_x² + v_y²)，θ = arctan(v_y / v_x)（教材 P29）。'
      }
    },
    {
      id: 'c18',
      type: 'choice',
      module: 'rot',
      title: '转动定向作用与冲拳复合运动',
      page: 'P37/P64',
      content: '高频选择/填空考点：①转动物体的定向作用是“转动惯性”的表现；②武术/拳击中的冲拳动作属于“复合运动”（平移伴随前臂旋内转动）',
      img: 'compound-motion.svg',
      imgCaption: '冲拳动作同时包含直线前移与绕纵轴旋内转动，属于复合运动',
      verify: false,
      question: {
        stem: '下列关于运动形式与转动惯性的说法，正确的是（ ）。',
        options: [
          '转动物体的定向作用是转动惯性的表现；冲拳动作属于复合运动',
          '转动物体的定向作用是马格努斯效应的表现；冲拳动作属于纯平动',
          '转动物体的定向作用是向心力的表现；冲拳动作属于纯转动',
          '转动惯量大小与转动物体的角速度成正比'
        ],
        answer: 0,
        explain: '复习纲要高频选择考点：转动物体的定向作用是“转动惯性”的表现；冲拳动作属于“复合运动”。'
      }
    },
    {
      id: 'c19',
      type: 'choice',
      module: 'dyn',
      title: '纵跳下蹲最低点受力与掰手腕阻力矩比较',
      page: '官方串讲 PPT',
      content: '①直立下蹲再起跳，下蹲到最低点时地面垂直反作用力 > 人体重力（合外力向上）；②甲乙掰手腕，甲前臂长于乙，则甲上臂所受旋转阻力矩 > 乙上臂（力等臂长则力矩大）；③质量 m 速度 V 的棒球被以同速反向击回，动量变化量为 2mV',
      img: 'cmj-grf-curve.svg',
      imgCaption: '纵跳最低点处 GRF 高于体重线 BW（GRF > 重力）',
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 新增高频原理解释填空/选择题',
      question: {
        stem: '直立姿态先下蹲再起跳做原地纵跳，当人体下蹲到重心最低点时，地面垂直反作用力与人体重力的大小关系为（ ）。',
        options: [
          '地面垂直反作用力 > 人体重力',
          '地面垂直反作用力 = 人体重力',
          '地面垂直反作用力 < 人体重力',
          '地面垂直反作用力 = 0'
        ],
        answer: 0,
        explain: '下蹲最低点瞬间速度为 0 但正处于向上加速制动转蹬伸阶段，合外力向上，故地面垂直反作用力大于人体重力。'
      }
    },
    {
      id: 'c20',
      type: 'choice',
      module: 'body',
      title: '踝关节相对角换算绝对夹角与大小腿质心位置',
      page: '官方串讲 PPT',
      content: '①直立位踝关节角为 0°（小腿与足绝对夹角约 90°）：跖屈 10° 时小腿与足绝对夹角约为 100°，背屈 20° 时约为 70°；②小腿质心更靠近膝关节（近端），大腿质心更靠近髋关节（近端）',
      img: 'lower-limb-angles.svg',
      imgCaption: '直立位小腿与足约 90°，跖屈角度增大、背屈角度减小',
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 新增高频原理解释填空/选择题',
      question: {
        stem: '若直立位时踝关节角被定义为 0°，则当踝关节跖屈 10° 和背屈 20° 时，小腿与足的绝对夹角分别约为（ ）。',
        options: [
          '100° 和 70°',
          '80° 和 110°',
          '10° 和 20°',
          '170° 和 160°'
        ],
        answer: 0,
        explain: '直立中立位小腿与足绝对夹角约 90°；跖屈 10° 展开至 90°+10°=100°，背屈 20° 收拢至 90°−20°=70°。'
      }
    }
  ];

  // 额外手工判断题与填空题（全部严格来源于 §6 内容库）
  const trueFalseBank = [
    {
      id: 'tf01',
      module: 'rot',
      statement: '第一类杠杆支点在动力与阻力之间，又称省力杠杆。',
      answer: false,
      explain: '错误！第一类杠杆又称“平衡杠杆”（如抬头）；第二类杠杆才称“省力杠杆”（如提踵）。',
      refId: 't07'
    },
    {
      id: 'tf02',
      module: 'body',
      statement: '只要物体所受合外力为 0，物体就一定处于力学平衡状态。',
      answer: false,
      explain: '错误！平衡的力学条件要求合外力为 0 且合外力矩也为 0。',
      refId: 'c02'
    },
    {
      id: 'tf03',
      module: 'fluid',
      statement: '伯努利定律表明，流体流速大的地方压强小，流速小的地方压强大。',
      answer: true,
      explain: '正确！流速大→压强小，流速小→压强大。',
      refId: 't18'
    },
    {
      id: 'tf04',
      module: 'kin',
      statement: '标准解剖位时，人体各个相对关节角为 180 度。',
      answer: false,
      explain: '错误！标准解剖位时各个相对关节角为 0 度。',
      refId: 't01'
    },
    {
      id: 'tf05',
      module: 'rot',
      statement: '跑步时摆动腿充分折叠，是为了增大转动惯量从而提高摆动速度。',
      answer: false,
      explain: '错误！摆动腿充分折叠是为了“减小”转动惯量，从而提高摆动速度。',
      refId: 'p13'
    },
    {
      id: 'tf06',
      module: 'body',
      statement: '支撑面积不仅包括各支撑部位的表面积，还包括各支撑部位之间所围成的面积。',
      answer: true,
      explain: '正确！由各支撑部位的表面积及各支撑部位之间所围成的面积组成。',
      refId: 't14'
    },
    {
      id: 'tf07',
      module: 'kin',
      statement: '物体速度很大时，其加速度一定也很大。',
      answer: false,
      explain: '错误！速度很大时加速度不一定大，例如百米冲刺最后时刻或汽车达到最高速匀速行驶时，加速度可为 0。',
      refId: 'p01'
    },
    {
      id: 'tf08',
      module: 'tech',
      statement: '鞭打动作是指人体上肢开放运动链中各环节由远至近依次发力和制动的动作过程。',
      answer: false,
      explain: '错误！鞭打动作是由“近至远”（肩→肘→腕→手）依次发力和制动。',
      refId: 't22'
    },
    {
      id: 'tf09',
      module: 'dyn',
      statement: '内力与外力的区分是相对的，主要取决于所选的研究对象。',
      answer: true,
      explain: '正确！内力与外力随研究对象划定而相对变化。',
      refId: 'p03'
    },
    {
      id: 'tf10',
      module: 'body',
      statement: '人体在维持平衡时可以处于绝对静止状态，且不消耗肌肉生理能。',
      answer: false,
      explain: '错误！人体平衡的特点包括：人体不能处于绝对静止状态，且平衡动作消耗肌肉的生理能。',
      refId: 'p05'
    },
    {
      id: 'tf11',
      module: 'tech',
      statement: '相向运动发生在腾空状态下，由于肌群收缩使身体两部分同时向相反方向转动。',
      answer: true,
      explain: '正确！与 t24 相向运动原文一致。',
      refId: 't24'
    },
    {
      id: 'tf12',
      module: 'dyn',
      statement: '落地屈膝缓冲通过缩短力的作用时间来减少冲击力。',
      answer: false,
      explain: '错误！落地缓冲是“延长”力的作用时间 Δt，从而减少冲击力大小。',
      refId: 'p10'
    },
    {
      id: 'tf13',
      module: 'tech',
      statement: '肌肉松弛是指被拉长的肌肉，其张力随着时间的延长而下降的特性。',
      answer: true,
      explain: '正确！由肌肉串联及并联弹性元的黏弹性体特性决定（P114）。',
      refId: 't26'
    },
    {
      id: 'tf14',
      module: 'tech',
      statement: '在肌肉三元素模型中，并联弹性元兴奋时产生主动张力，收缩元被牵拉时产生被动张力。',
      answer: false,
      explain: '错误！恰好说反了：收缩元兴奋时产生主动张力，并联弹性元被牵拉时产生被动张力（P108-109）。',
      refId: 't27'
    },
    {
      id: 'tf15',
      module: 'fluid',
      statement: '自行车骑行中，姿势角 α（躯干与竖直方向的夹角）越小，骑行时的空气阻力越大。',
      answer: true,
      explain: '正确！α 越小躯干越直立、迎风面积越大，空气阻力越大（P95）。',
      refId: 'c10'
    },
    {
      id: 'tf16',
      module: 'body',
      statement: '空间中自由运动的刚体共有 6 个自由度，包括 3 个平动自由度和 3 个转动自由度。',
      answer: true,
      explain: '正确！刚体有 3 个平动自由度和 3 个转动自由度（P58）。',
      refId: 't08'
    },
    {
      id: 'tf17',
      module: 'dyn',
      statement: '原地纵跳测得腾空总时间为 0.6 s（取 g=10 m/s²），则重心腾起高度为 H = ½×10×0.6² = 1.8 m。',
      answer: false,
      explain: '错误！腾空总时间 0.6 s 含上升和下落两段，代入自由落体公式须取半程 t = 0.3 s，故 H = ½×10×0.3² = 0.45 m！',
      refId: 'p22'
    },
    {
      id: 'tf18',
      module: 'rot',
      statement: '转动物体的定向作用是转动惯性的表现，而冲拳动作属于复合运动。',
      answer: true,
      explain: '正确！高频真题选择/填空要点。',
      refId: 'c18'
    },
    {
      id: 'tf19',
      module: 'dyn',
      statement: '质量为 m 的棒球以速度 V 飞行，被棒以相同速度量值击回，则球的动量变化量为 0。',
      answer: false,
      explain: '错误！动量是矢量，反向击回时动量变化量 Δp = mV − (−mV) = 2mV（官方串讲 PPT 原题）。',
      refId: 'c19'
    },
    {
      id: 'tf20',
      module: 'dyn',
      statement: '直立先下蹲再起跳做纵跳动作，当人体下蹲到最低点时，地面垂直反作用力等于人体重力。',
      answer: false,
      explain: '错误！下蹲到最低点时地面垂直反作用力大于（>）人体重力（官方串讲 PPT 原题）。',
      refId: 'c19'
    }
  ];

  const fillBank = [
    {
      id: 'fl01',
      module: 'body',
      prompt: '稳定系数公式：k = ___ / ___',
      blanks: ['稳定力矩', '倾倒力矩'],
      explain: 'k = 稳定力矩 / 倾倒力矩，比值越大越稳定（P67-69）。',
      refId: 'p04'
    },
    {
      id: 'fl02',
      module: 'kin',
      prompt: '标准解剖位时各个相对关节角为 ___ 度。',
      blanks: ['0'],
      explain: '标准解剖位时各个关节角为 0 度（P34）。',
      refId: 't01'
    },
    {
      id: 'fl03',
      module: 'rot',
      prompt: '第一类杠杆又称 ___ 杠杆，第二类杠杆又称 ___ 杠杆，第三类杠杆又称 ___ 杠杆。',
      blanks: ['平衡', '省力', '速度'],
      explain: '一平二省三速度（P56）。',
      refId: 't07'
    },
    {
      id: 'fl04',
      module: 'kin',
      prompt: '中心差分求第 i 帧水平速度公式中，分子为 x_{i+1} − x_{i−1}，分母为 ___。',
      blanks: ['2Δt'],
      aliases: [['2dt', '2Δt', '2△t']],
      explain: 'v_xi = (x_{i+1} − x_{i−1}) / (2Δt)。',
      refId: 'c14'
    },
    {
      id: 'fl05',
      module: 'kin',
      prompt: '速度分解公式：水平分速度 v_x = v · ___，竖直分速度 v_y = v · ___。',
      blanks: ['cosθ', 'sinθ'],
      aliases: [['cosθ', 'cos'], ['sinθ', 'sin']],
      explain: 'v_x = v·cosθ，v_y = v·sinθ。',
      refId: 'c07'
    },
    {
      id: 'fl06',
      module: 'dyn',
      prompt: '力的作用效应分为 ___ 效应和 ___ 效应；影响因素是力的大小、方向和 ___。',
      blanks: ['内', '外', '作用点'],
      aliases: [['内', '内效应'], ['外', '外效应'], ['作用点']],
      explain: '力的效应分为内效应与外效应，受大小、方向、作用点三要素影响（P48-49）。',
      refId: 'p02'
    },
    {
      id: 'fl07',
      module: 'rot',
      prompt: '质点转动惯量公式 I = ___（用 m 和 r 表示）。',
      blanks: ['mr²'],
      aliases: [['mr²', 'mr^2', 'm*r^2', 'mr2']],
      explain: 'I = mr²（P64）。',
      refId: 'c12'
    },
    {
      id: 'fl08',
      module: 'kin',
      prompt: '运动学特征包括 ___ 、 ___ 和 ___ 三个方面。',
      blanks: ['空间特征', '时间特征', '时空特征'],
      explain: '包括空间特征、时间特征和时空特征三个方面（P39）。',
      refId: 't03'
    },
    {
      id: 'fl09',
      module: 'body',
      prompt: '平衡的力学条件是：所受 ___ 为 0，且 ___ 为 0。',
      blanks: ['合外力', '合外力矩'],
      explain: '合外力为 0，合外力矩为 0。',
      refId: 'c02'
    },
    {
      id: 'fl10',
      module: 'fluid',
      prompt: '伯努利定律：流速大的地方压强 ___，流速小的地方压强 ___。',
      blanks: ['小', '大'],
      explain: '流速大的地方压强小，流速小的地方压强大（P90）。',
      refId: 't18'
    },
    {
      id: 'fl11',
      module: 'tech',
      prompt: '肌肉结构力学三元素模型由 ___、___ 和 ___ 三个元件组成。',
      blanks: ['收缩元', '并联弹性元', '串联弹性元'],
      explain: '由收缩元、并联弹性元、串联弹性元混联构成（P108-109）。',
      refId: 't27'
    },
    {
      id: 'fl12',
      module: 'kin',
      prompt: '匀变速直线运动 v-t 图像中，斜率表示 ___，图线与时间轴围成的面积表示 ___。',
      blanks: ['加速度', '位移'],
      aliases: [['加速度', '加速度大小', 'a'], ['位移', 's', 'x']],
      explain: '斜率为加速度 a，纵截距为初速度 v₀，面积为位移 s（P26）。',
      refId: 'c16'
    },
    {
      id: 'fl13',
      module: 'rot',
      prompt: '转动物体的定向作用是 ___ 的表现；冲拳动作属于 ___ 运动。',
      blanks: ['转动惯性', '复合'],
      aliases: [['转动惯性'], ['复合', '复合运动']],
      explain: '高频选择/填空考点：转动惯性、复合运动。',
      refId: 'c18'
    },
    {
      id: 'fl14',
      module: 'body',
      prompt: '重心板一维重心测量法中，由 W·X + W\'·L\' = N·L 可解得重心坐标 X = ___。',
      blanks: ['(N·L-W\'·L\')/W'],
      aliases: [['(NL-W\'L\')/W', '(N·L−W\'·L\')/W', '(N*L-W\'*L\')/W']],
      explain: '公式：X = (N·L − W\'·L\') / W（官方复习纲要 P63）。',
      refId: 'p09'
    },
    {
      id: 'fl15',
      module: 'dyn',
      prompt: '原地纵跳 GRF-t 曲线的 5 个黑圆点从左到右对应标号顺序为 ___（填 5 位数字）。',
      blanks: ['52143'],
      explain: '⑤向下加速度最大→②下蹲速度最大→①重心最低点→④向上加速度最大→③向上速度最大。',
      refId: 'p22'
    },
    {
      id: 'fl16',
      module: 'fluid',
      prompt: '骑行中姿势角 α（躯干与竖直方向夹角）越 ___，空气阻力越大。',
      blanks: ['小'],
      explain: 'α 角越小，身体越直立、迎风面积越大，阻力越大（P95）。',
      refId: 'c10'
    },
    {
      id: 'fl17',
      module: 'dyn',
      prompt: '直立姿态先下蹲再起跳做纵跳，下蹲到最低点时地面垂直反作用力 ___ 人体重力（填 >、=、<）。',
      blanks: ['>'],
      aliases: [['>', '大于']],
      explain: '最低点即将向上加速，合外力向上，故 GRF > 重力（官方串讲 PPT）。',
      refId: 'c19'
    },
    {
      id: 'fl18',
      module: 'rot',
      prompt: '跳水运动员想在空中做后空翻动作，应在蹬板阶段获得向后的 ___。',
      blanks: ['偏心力矩'],
      aliases: [['偏心力矩', '冲量矩', '动量矩']],
      explain: '腾空前蹬板阶段需形成向后的偏心力矩以获得绕额状轴的后翻动量矩（官方串讲 PPT）。',
      refId: 'c01'
    },
    {
      id: 'fl19',
      module: 'body',
      prompt: '小腿的质心在小腿环节纵轴方向上更靠近 ___，大腿的质心更靠近 ___。',
      blanks: ['膝关节', '髋关节'],
      aliases: [['膝关节', '膝', '近端'], ['髋关节', '髋', '近端']],
      explain: '纵长环节质心靠近近侧端关节：小腿靠近膝关节，大腿靠近髋关节（官方串讲 PPT）。',
      refId: 'c20'
    },
    {
      id: 'fl20',
      module: 'kin',
      prompt: '直立位踝关节角为 0° 时，踝关节跖屈 10° 意味着小腿与足绝对夹角约为 ___，背屈 20° 时约为 ___。',
      blanks: ['100°', '70°'],
      aliases: [['100°', '100', '100度'], ['70°', '70', '70度']],
      explain: '90° + 10° = 100°，90° − 20° = 70°（官方串讲 PPT）。',
      refId: 'c20'
    },
    {
      id: 'fl21',
      module: 'fluid',
      prompt: '骑自行车姿势角分别为 110°、90°、70°、50° 时，姿势角 = ___ 时空气阻力最大。',
      blanks: ['50°'],
      aliases: [['50°', '50', '50度']],
      explain: '姿势角 α 越小躯干越直立、迎风面积越大，50° 时阻力最大（官方串讲 PPT）。',
      refId: 'c10'
    },
    {
      id: 'fl22',
      module: 'dyn',
      prompt: '甲、乙掰手腕，甲的前臂长于乙，那么甲上臂所受的旋转阻力矩必定 ___ 乙上臂（填 >、=、<）；质量 m 速度 V 的棒球被以同速反向击回，动量变化量为 ___。',
      blanks: ['>', '2mV'],
      aliases: [['>', '大于'], ['2mV', '2mv']],
      explain: '前臂越长阻力臂越大（M=Fd），故甲 > 乙；棒球反向击回动量变化为 mV−(−mV)=2mV（官方串讲 PPT）。',
      refId: 'c19'
    },
    {
      id: 'fl23',
      module: 'kin',
      prompt: '运动员百米跑起跑时的加速度 ___ 途中跑的加速度（填 >、=、<）。',
      blanks: ['>'],
      aliases: [['>', '大于']],
      explain: '起跑阶段速度小但加速度大，途中跑速度大但加速度小（官方串讲 PPT）。',
      refId: 'p01'
    }
  ];

  S.choicePoints = choicePoints;
  S.trueFalseBank = trueFalseBank;
  S.fillBank = fillBank;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { choicePoints, trueFalseBank, fillBank };
  }
})(typeof window !== 'undefined' ? window : globalThis);
