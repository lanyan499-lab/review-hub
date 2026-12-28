(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.subjects = APP.subjects || {};
  const S = (APP.subjects.biomech = APP.subjects.biomech || {});

  const principles = [
    {
      id: 'p01',
      type: 'principle',
      module: 'kin',
      title: '速度与加速度的关系？人速度很大，加速度一定很大？加速度很大，速度一定很大？（举例说明）',
      page: '',
      img: 'v-a-graph.svg',
      imgCaption: '百米跑 v-t 曲线：起跑阶段斜率大（a 大、v 小），冲刺末段趋平（v 大、a≈0）',
      points: [
        'a>0：物体做加速运动，加速度方向与速度方向相同',
        'a=0：物体做匀速运动',
        'a<0：物体做减速运动，加速度方向与运动方向相反',
        '速度很大，加速度不一定很大：汽车行驶到最快速度时加速度为 0（例：百米冲刺最后时刻 / 途中跑阶段 / 飞机空中几乎匀速飞行）',
        '加速度很大，速度不一定很大：火箭刚发射时加速度很大，但速度并不快（例：百米起跑阶段 / 飞机起飞阶段）'
      ],
      verify: false,
      important: true,
      importantNote: '两份复习资料与原笔记均重复考查（3 次重复）'
    },
    {
      id: 'p02',
      type: 'principle',
      module: 'dyn',
      title: '力的作用效应类型及其影响因素（内、外效应需举例）',
      page: 'P48-49',
      img: null,
      imgCaption: '无图',
      points: [
        '类型：内效应和外效应',
        '影响因素：力的大小、方向和作用点',
        '外效应：使受力物体的运动状态发生变化（例：铅球出手时手对铅球的推力）',
        '内效应：使受力物体的形状发生变化（例：用手挤压海绵）'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 重复考查重点'
    },
    {
      id: 'p03',
      type: 'principle',
      module: 'dyn',
      title: '人体中的内力与外力的关系',
      page: 'P53',
      img: null,
      imgCaption: '无图',
      points: [
        '人体内力包括肌力、韧带张力、软骨应力、骨的应力等；主要外力有重力、支撑反作用力、弹性力和摩擦力',
        '内力与外力的区分是相对的，主要取决于研究对象',
        '内力可以改变作用于人体的外力的大小（如跑步蹬地动作）',
        '外力可用来发展人体内力（抗阻运动）'
      ],
      verify: false,
      important: true,
      importantNote: '两份复习资料与原笔记均重复考查（3 次重复）'
    },
    {
      id: 'p04',
      type: 'principle',
      module: 'body',
      title: '人体下支撑动作稳定性的影响因素',
      page: 'P67-69',
      img: 'stability-angle.svg',
      imgCaption: '支撑面积、重心位置、稳定角 θ 与稳定系数决定下支撑稳定性',
      points: [
        '支撑面的面积',
        '重心的位置（重心越低越稳定）',
        '稳定角（重心垂直投影线和重心至支撑面边缘相应点的连线的夹角；综合反映支撑面面积、重心位置及重心垂直投影在支撑面内的相对位置）',
        '稳定系数（k = 稳定力矩 / 倾倒力矩）'
      ],
      verify: false,
      important: true,
      importantNote: '两份复习资料与原笔记均重复考查（3 次重复）'
    },
    {
      id: 'p05',
      type: 'principle',
      module: 'body',
      title: '人体平衡的特点',
      page: 'P69-71',
      img: null,
      imgCaption: '无图',
      points: [
        '人体不能处于绝对静止状态',
        '人体内力在维持平衡中起重要作用',
        '人体的补偿动作有助于维持平衡',
        '人体具有自我控制、调节和恢复平衡的能力',
        '人体的平衡受心理因素的影响',
        '人体的平衡动作消耗肌肉的生理能',
        '平衡的力学条件：∑F = 0 且 ∑M = 0（官方串讲 PPT 合并考查）'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 重复考查重点'
    },
    {
      id: 'p06',
      type: 'principle',
      module: 'kin',
      title: '专项动作技术的运动学特征包括哪几个方面？举例说明',
      page: '',
      img: null,
      imgCaption: '无图',
      points: [
        '空间特征：如跑或走的步长',
        '时间特征：如支撑时间、腾空时间',
        '时空特征：如铅球出手速度'
      ],
      verify: false
    },
    {
      id: 'p07',
      type: 'principle',
      module: 'body',
      title: '人体惯性参数有哪些',
      page: '',
      img: null,
      imgCaption: '无图',
      points: [
        '转动惯量、质心位置、环节相对质量、环节相对位置'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 重复考查重点'
    },
    {
      id: 'p08',
      type: 'principle',
      module: 'dyn',
      title: '体育运动中如何利用和克服惯性',
      page: 'P71-72',
      img: null,
      imgCaption: '无图',
      points: [
        '惯性：物体具有保持它原有运动状态不变的性质',
        '中长跑中用适宜的、较稳定的速度跑，可使肌肉的放松和收缩适中、有节奏、动作更经济协调，减小能量消耗',
        '举重的上举技术中应该保持技术的连贯性，尽可能避免频繁改变运动速度，减小不必要的能量消耗；反之动作中途停顿会加大动作难度甚至失败'
      ],
      verify: false,
      important: true,
      importantNote: '两份复习资料与原笔记均重复考查（3 次重复）'
    },
    {
      id: 'p09',
      type: 'principle',
      module: 'body',
      title: '利用重心板直接测量人体一维重心位置所依据的力学原理是什么？写出重心一维坐标 X 的表达式',
      page: 'P63',
      img: 'cog-board.svg',
      imgCaption: '重心板两端支点与磅秤读数 N 的合力矩平衡示意（W·X + W\'·L\' = N·L）',
      points: [
        '直接测量法（重心板/平板法、两支点磅秤示一维重心测量法）',
        '力学原理：合力矩原理——一个系统各部分重力矩之和等于系统总重力的力矩',
        '转动力矩平衡式（官方复习纲要）：W·X + W\'·L\' = N·L（注：早先手写笔记漏写板重心距 L\' 的撇号）',
        '重心一维坐标表达式：X = (N·L − W\'·L\') / W',
        '【补充 · 间接测量法】通过对人体实测并经统计学处理得出人体环节相对质量、环节质心相对位置等惯性参数及相关回归方程，进而推算人体质心位置'
      ],
      verify: false,
      important: true,
      importantNote: '两份复习资料与原笔记均重复考查（3 次重复）'
    },
    {
      id: 'p10',
      type: 'principle',
      module: 'dyn',
      title: '简述人体落地缓冲过程中减小地面冲击力的实现方式及其力学原理',
      page: 'P76',
      img: 'cushion-ft.svg',
      imgCaption: '硬着地与屈膝缓冲的力-时间曲线对比：面积相等、峰值显著下降',
      points: [
        '缓冲动作：肢体由伸展到屈曲，延长力的作用时间、减小冲力',
        '力学原理（动量定理）：FΔt = mΔv = mv_t − mv_0，动量变化一定时，延长作用时间 Δt 可减小平均冲力',
        '具体实现方式：落地时以前脚掌先着地，迅速过渡到全脚掌，同时屈膝、屈髋、屈踝，并借助足弓和骨盆的拱形结构缓冲'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 重复考查重点'
    },
    {
      id: 'p11',
      type: 'principle',
      module: 'dyn',
      title: '“超越器械”及其力学原理（动量定理）',
      page: 'P76',
      img: 'throw-overtake.svg',
      imgCaption: '投掷最后用力前身体超越器械，拉长原动肌并加长工作距离',
      points: [
        '投掷项目中，为了增加器械的出手动量，应增加最后用力阶段器械的冲量',
        '要求在发挥最大力量的同时延长作用时间',
        '最后用力前使身体尽可能超越器械 → 原动肌被充分拉长 → 为发挥最大爆发力提供良好的生理条件',
        '以延长作用距离的方式延长作用时间 → 增大冲量'
      ],
      verify: false,
      important: true,
      importantNote: '两份复习资料与原笔记均重复考查（3 次重复）'
    },
    {
      id: 'p12',
      type: 'principle',
      module: 'dyn',
      title: '体育运动中动量守恒定律的应用',
      page: 'P78',
      img: 'bar-circle.svg',
      imgCaption: '单杠后回环中双腿摆动向身体转动的动量传递',
      points: [
        '任何物质系统在不受外力或所受外力之和为 0 时，其总动量保持不变，即 mv_t − mv_0 = 0',
        '例：体操单杠的后回环，由腿部的摆动过渡到身体的转动，双腿动量的减小必然会增加上体的动量'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 重复考查重点'
    },
    {
      id: 'p13',
      type: 'principle',
      module: 'rot',
      title: '体育运动中动量矩定理的应用',
      page: 'P84',
      img: 'inertia-leg.svg',
      imgCaption: '跑步摆动腿折叠减小转动半径 r 与转动惯量 I，加快前摆角速度',
      points: [
        '跑动中摆动腿的充分折叠，是通过减小转动惯量，提高摆动速度'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 重复考查重点'
    },
    {
      id: 'p14',
      type: 'principle',
      module: 'rot',
      title: '体育运动中动量矩守恒定律的应用',
      page: 'P84',
      img: 'trunk-twist.svg',
      imgCaption: '跑步时肩轴与髋轴相向转动，动量矩大小相等方向相反',
      points: [
        '在跑步中，肩轴同髋轴的相向转动，使肩轴的动量矩同髋轴的动量矩维持数量相等、方向相反',
        '其他例子：排球扣杀、跳远相向动作'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 重复考查重点'
    },
    {
      id: 'p15',
      type: 'principle',
      module: 'rot',
      title: '利用力学原理增大乒乓球旋转速度的方法',
      page: 'P84',
      img: 'ttball-spin.svg',
      imgCaption: '摩擦球上部、加长摩擦距离并加快挥臂速度以增大冲量矩',
      points: [
        '在击球过程中，尽量摩擦球的上部（增大力臂）',
        '加大摩擦球的距离（增加力矩的作用时间）',
        '增加挥臂击球的速度（增大打击力）'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 重复考查重点'
    },
    {
      id: 'p16',
      type: 'principle',
      module: 'dyn',
      title: '游泳“S”形划水的力学原理',
      page: '',
      img: 's-stroke.svg',
      imgCaption: 'S 形划水路径相较直线划水延长工作距离，增大推进力冲量',
      points: [
        '为了延长力的工作距离，从而增大推进力冲量'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 重复考查重点'
    },
    {
      id: 'p17',
      type: 'principle',
      module: 'dyn',
      title: '从力对人体作用载荷来看，体育运动中损伤主要由什么引起？',
      page: 'P49-50',
      img: null,
      imgCaption: '无图',
      points: [
        '【补充 · 载荷 7 大影响因素】力对人体所产生的载荷受以下 7 个因素影响：1.力的大小 2.力的作用点 3.力的方向 4.力作用的时间 5.力作用的频率 6.力的可变性 7.加载率',
        '力的过载一般出现在人体碰撞类的动作中，作用特征是冲击力大、作用时间短、力的载荷高',
        '力的长时间重复加载也会引起运动系统的过劳使用而导致损伤，如长时间长跑'
      ],
      verify: false
    },
    {
      id: 'p18',
      type: 'principle',
      module: 'tech',
      title: '什么是技术环节与动作阶段？举例说明',
      page: 'P127',
      img: 'longjump-phases.svg',
      imgCaption: '跳远技术环节时间轴：助跑 → 起跳 → 腾空 → 落地',
      points: [
        '技术环节：在运动过程中为达到不同阶段性目的而采用的不同动作形式',
        '例：跳远分为助跑、起跳、腾空、落地四个技术环节',
        '动作阶段：技术环节展开过程中人体所处的不同“状态”时期（如人体姿态、动作方向、肌肉工作性质、外力工作性质等）',
        '例：行走的动作机制分为着地期、站立中期、推离期、双肢负重期、摆动前期、摆动中期、摆动后期'
      ],
      verify: false
    },
    {
      id: 'p19',
      type: 'principle',
      module: 'tech',
      title: '简述肌肉结构的三元素模型',
      page: 'P108-109',
      img: 'muscle-3elements.svg',
      imgCaption: 'Hill 肌肉结构三元素模型：收缩元、串联弹性元与并联弹性元',
      points: [
        '收缩元：代表肌节中的肌动蛋白微丝及肌球蛋白微丝，兴奋时产生主动张力',
        '并联弹性元：代表肌内膜、肌束膜等结缔组织，被牵拉时产生被动张力',
        '串联弹性元：代表肌微丝、横桥及闰盘的固有弹性，当收缩元兴奋后使肌肉具有弹性',
        '多个模型串联构成肌肉长度，并联构成肌肉厚度，整块肌肉由这些模型混联而成'
      ],
      verify: false
    },
    {
      id: 'p20',
      type: 'principle',
      module: 'kin',
      title: '请大致画出下肢处于屈髋 45°、屈膝 60° 和跖屈 30° 时的三环节姿态图，并标示相对关节角度',
      page: 'P34-35',
      img: 'lower-limb-angles.svg',
      imgCaption: '下肢屈髋 45°、屈膝 60°、跖屈 30° 三环节姿态棍图与相对关节角标注',
      points: [
        '画出髋—膝—踝三关节中心连线的三环节姿态棍图（大腿、小腿、足）',
        '按相对（解剖）关节角定义标注髋、膝、踝关节角（标准解剖位各关节角均为 0°）',
        '屈髋 45°：大腿相对躯干竖直向下 0° 基准线向前抬起 45°',
        '屈膝 60°：小腿相对大腿延长线向后弯曲 60°（大腿与小腿后侧夹角为 120°）',
        '跖屈 30°：足相对踝 90° 中立位向下绷直跖屈 30°',
        '【官方串讲 PPT 变体】同理可画“屈髋 20°、屈膝 30°、跖屈 30°”三环节姿态图并标注相对关节角'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 作图应用重点（注意角度数值可能变动）'
    },
    {
      id: 'p21',
      type: 'principle',
      module: 'dyn',
      title: '动量定理求平均冲力（教材 P77 例 1 + 例 2，注意修正例 1 印刷错误）',
      page: 'P77',
      img: 'cushion-ft.svg',
      imgCaption: '动量定理 F(t − t₀) = mv_t − mv₀：延长缓冲时间显著降低平均冲力',
      points: [
        '核心公式：F(t − t₀) = mv_t − mv₀（求平均冲力）',
        '例 1 要点：落地缓冲时间越长，平均冲力越小（⚠ 复习纲要特别提醒：书上例题 1 印刷答案有误，须按公式重新核算修正）',
        '例 2 要点：高处下落着地缓冲，先由自由落体求着地速度 v = √(2gh)，再对缓冲阶段用动量定理求合外力与地面平均支撑反作用力 F_N = mg + mv/Δt'
      ],
      verify: false
    },
    {
      id: 'p22',
      type: 'principle',
      subtype: 'app',
      module: 'dyn',
      title: '【应用大题 1】原地纵跳测力台 GRF-t 曲线分析（五点标号 52143 + 原理 + 腾起高度 0.45 m）',
      page: '复习纲要·应用题1',
      img: 'cmj-grf-curve.svg',
      imgCaption: '原地纵跳垂直地面反作用力-时间曲线：五黑点从左到右为 ⑤②①④③，腾空 0.6s ⇒ 高度 0.45m',
      points: [
        '【第 1 问 · 5 个黑圆点从左到右标号】依次为 5 - 2 - 1 - 4 - 3：⑤向下加速度最大处（波谷最低）→ ②下蹲速度最大处（首次回穿 BW 线，a=0）→ ①重心最低点（大致，BW 上方正冲量≈下方负冲量，v=0）→ ④向上加速度最大处（GRF 峰值）→ ③向上速度最大处（下降再穿 BW 线，a=0）',
        '【第 2 问 · 确定重心最低点的力学原理】动量定理 FΔt = mΔv：作用于物体的合外力随时间的累积效应等于系统的动量变化量；从静止开始下蹲，当向上正冲量与向下负冲量大小相等时 Δv = 0，速度减为 0 即达重心最低点',
        '【第 3 问 · 重心腾起高度与最大起跳速度（g=10 m/s²）】由图知 0.6 s 离地、1.2 s 着地，总腾空时间 T = 0.6 s，半程时间 t = T/2 = 0.3 s；腾起高度 H = ½gt² = ½ × 10 × 0.3² = 0.45 m；最大起跳速度由 0 = v₀ − gt 得 v₀ = 10 × 0.3 = 3 m/s',
        '【⚠ 易错纠偏】切忌直接把全程 0.6 s 代入 ½gt²（错算成 1.8 m）！自由落体公式必须使用半程时间 t = 0.3 s',
        '【⚠ 标号重排陷阱】另一份复习资料将 5 点重新编号为①向下加速度最大、②下蹲速度最大、③向上加速度最大、④向上速度最大、⑤重心最低点（从左到右对应 12534），考场务必按曲线物理特征对应，切勿死背 52143！'
      ],
      verify: false,
      important: true,
      importantNote: '两份复习资料均作为压轴应用大题出现（高频必考）'
    },
    {
      id: 'p23',
      type: 'principle',
      subtype: 'app',
      module: 'kin',
      title: '【应用大题 2】7 秒短距离热身跑 v-t 曲线绘制与总位移计算（24 m）',
      page: '复习纲要·应用题2',
      img: 'sprint-vt-trapezoid.svg',
      imgCaption: '0–3s 匀加速(9m) + 3–4s 匀速(6m) + 4–7s 匀减速(9m) = 总位移 24m',
      points: [
        '【绘制 v-t 曲线】等腰梯形：0–3 s 从 0 线性升至 v = at = 2×3 = 6 m/s；3–4 s（第 4 秒）保持 6 m/s 水平匀速；4–7 s（第 5–7 秒）以 a = −2 m/s² 线性减至 0',
        '【第 1 段（0–3 s 匀加速）】v₀ = 0, a = 2 m/s², t₁ = 3 s：S₁ = v₀t₁ + ½at₁² = ½ × 2 × 3² = 9 m',
        '【第 2 段（3–4 s 匀速）】v = 6 m/s, t₂ = 1 s：S₂ = vt₂ = 6 × 1 = 6 m',
        '【第 3 段（4–7 s 匀减速）】v₀ = 6 m/s, a = −2 m/s², t₃ = 3 s：S₃ = v₀t₃ + ½at₃² = 6×3 − ½×2×3² = 18 − 9 = 9 m',
        '【总位移】S总 = S₁ + S₂ + S₃ = 9 + 6 + 9 = 24 m（⚠ 考卷要求必须列出公式与计算过程，无过程扣分）'
      ],
      verify: false,
      important: true,
      importantNote: '两份复习资料均作为压轴计算大题出现（高频必考）'
    },
    {
      id: 'p24',
      type: 'principle',
      subtype: 'app',
      module: 'dyn',
      title: '【应用大题 3】立定跳远离地前坐标杆图、受力图、重心加速度、外力合力矩与中心差分速度',
      page: '复习纲要·应用题3',
      img: 'standing-jump-stick.svg',
      imgCaption: '立定跳远离地前 10 点精确坐标杆图与外力受力图（G、Fx、Fy）',
      points: [
        '【(1) 标号并连人体杆图】按坐标标出 ①肩(120,105) ②肘(150,95) ③腕(175,95) ④手(180,95) ⑤髋(75,85) ⑥膝(50,50) ⑦踝(10,30) ⑧足尖(20,20) ⑨头(130,120) ⑩重心(90,80)，依次连接足尖-踝-膝-髋-肩-肘-腕-手及肩-头，重心⑩单独标示',
        '【(2) 画出人体受力图】此时足未离地且忽略空气阻力，人体只受两个外力：①作用于重心⑩竖直向下的重力 G = Mg；②作用于足底的地面支撑反作用力 F反（分解为水平分量 F_x 向右、竖直分量 F_y 向上）',
        '【(3) 重心加速度表达式】水平加速度 Acx = F_x / M；垂直加速度 Acy = (F_y − G) / M = (F_y − Mg) / M',
        '【(4) 外力对重心的合力矩】ΣM = F·d = Nx·dx − Ny·dy；由重心(90,80)与足尖(20,20)得 dx = 80−20 = 60 cm、dy = 90−20 = 70 cm ⇒ 精确表达式 M = 60Nx − 70Ny (N·cm)',
        '【(5) 中心差分瞬时速度公式】水平速度 Vx = (X_{i+1} − X_{i−1}) / (2Δt)；垂直速度 Vy = (Y_{i+1} − Y_{i−1}) / (2Δt)'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 压轴应用大题（注意第 4 问精确化简 M = 60Nx − 70Ny）'
    },
    {
      id: 'p25',
      type: 'principle',
      subtype: 'app',
      module: 'kin',
      title: '【应用大题 4】百米跑单步技术指标填表计算（步长、步频、膝活动度、支撑/缓冲时间与平均速度）',
      page: '官方串讲 PPT',
      img: null,
      imgCaption: '无图',
      points: [
        '【已知数据】支撑时重心前移距离 0.80 m、腾空时重心前移距离 1.40 m；着地时膝关节屈角 153.6°、最大缓冲时膝关节屈角 141.0°；单步时间 0.20 s、腾空时间 0.12 s、蹬伸时间 0.04 s',
        '① 单步步长 = 支撑前移 + 腾空前移 = 0.80 + 1.40 = 2.20 m',
        '② 缓冲阶段膝关节活动度 = 153.6° − 141.0° = 12.6°',
        '③ 单步步频 = 1 ÷ 单步时间 = 1 ÷ 0.20 = 5 步/秒',
        '④ 支撑时间 = 单步时间 − 腾空时间 = 0.20 − 0.12 = 0.08 s（单步周期 = 支撑阶段 + 腾空阶段）',
        '⑤ 缓冲时间 = 支撑时间 − 蹬伸时间 = 0.08 − 0.04 = 0.04 s（支撑阶段 = 缓冲期 + 蹬伸期）',
        '⑥ 单步平均水平速度 = 单步步长 ÷ 单步时间 = 2.20 ÷ 0.20 = 11.0 m/s'
      ],
      verify: false,
      important: true,
      importantNote: '官方串讲 PPT 新增必考填表计算大题'
    }
  ];

  S.principles = principles;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = principles;
  }
})(typeof window !== 'undefined' ? window : globalThis);
