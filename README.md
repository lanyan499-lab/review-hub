# Review Hub · 多科目离线考试复习中心

纯静态、零构建、支持双击 `index.html` 离线运行（`file://` 零 CORS 报错）的多科目交互式考试复习网站。

- **逐层下钻导航**：`总览 #/` → `科目 #/s/:sid` → `章节 #/s/:sid/c/:cid` → `知识点 #/s/:sid/i/:iid`
- **14 天倒推复习计划**：按各科考试日期自动划分新学期（D1–D8）、巩固期（D9–D11）、仿真期（D12）与突击期（D13–D14），支持剩余天数不足 14 天时按比例压缩、跨科目每日时长裁剪与考前至少复习 3 次保底。
- **考前突击模式**：D13 自动开启（亦可手动开关），SRS 间隔封顶 0.5 天，提供极速闪卡（3 秒自动翻面）、口诀与公式速览、15 分钟快测。
- **全题型专注会话**：闪卡（含正反面 SVG 原理图点击放大）、三档挖空与逐字 LCS Diff、选择/判断/填空/简答要点自评/仿真卷、参数随机化计算训练。
- **旧进度无损迁移**：首次打开自动将 v1 的 `bm_*` 进度迁移至 `rv:biomech:*`，旧链接自动重定向。

---

## 目录说明

```text
review-hub/
├─ index.html                # 单页外壳、极简顶部栏、防缓存版本常量 APP.VERSION
├─ README.md                 # 本说明文档
├─ css/
│  ├─ base.css               # 设计规范变量、三层排版、深色模式、[hidden] 保护
│  └─ components.css         # 统一组件与全屏复习会话样式
├─ js/
│  ├─ app.js                 # 启动入口、主题切换、命令式搜索、图解放大弹窗
│  ├─ router.js              # 四级下钻路由、面包屑与 v1 旧路由重定向
│  ├─ loader.js              # 按需注入 <script> 加载科目数据（自动拼接 ?v= 版本号）
│  ├─ icons.js  ui.js        # 线性 SVG 图标库与共享组件
│  ├─ store.js               # rv:global:* / rv:<sid>:* 命名空间存储、导出导入、bm_* 迁移
│  ├─ srs.js  plan.js        # SM-2 考前封顶算法、14 天计划引擎与考前突击池
│  ├─ cloze.js quiz.js calc.js katex-helper.js
│  └─ views/                 # home / subject / chapter / item / session / formula / wrong / stats / settings
└─ subjects/
   ├─ registry.js            # 全部已注册科目清单（仅此文件在首页加载）
   ├─ _template/             # 新增科目复制模板
   └─ biomech/               # 科目示例：《运动生物力学》
      ├─ manifest.js         # 章节顺序、题型开关、examBlueprint、hasCalc
      ├─ terms.js principles.js choice_points.js formulas.js calc.js mnemonics.js
      └─ svg/ *.svg registry.js
```

---

## 新增科目步骤

无需修改任何核心 `js/` 或 `css/` 代码，只需 5 步：

1. **复制模板目录**：将 `subjects/_template/` 复制为 `subjects/<新科目id>/`（全小写英文/数字，如 `anatomy`、`physiology`），并把各文件中的 `__SID__`、`__NAME__` 替换为实际科目 id 与名称。
2. **逐字录入资料**：
   - 名词解释（`terms.js`）**严格保持定义原文逐字不变**，用 `【关键词】` 标出挖空词。
   - 补充口诀、举例、易混辨析务必标注 `source: "补充"`；存疑内容标注 `verify: true` 与 `verifyNote`。
3. **配置 `manifest.js` 与 `subjects/registry.js`**：
   - 在 `manifest.js` 中按学习顺序填写 `chapters`、`itemTypes`、`examBlueprint`；该科目无计算题时将 `hasCalc` 设为 `false`（界面自动隐藏计算入口）。
   - 在 `subjects/registry.js` 中追加一行科目注册信息（推荐配色顺序：`#2563eb #0d9488 #7c3aed #db2777 #ca8a04 #0284c7 #16a34a #ea580c`）。
4. **绘制 SVG 并编译注册表与审计**：
   - 将手绘原理图放入 `subjects/<新科目id>/svg/*.svg`（线条与文字使用 `currentColor` 适配深色模式，`<defs>` ID 按图加唯一前缀）。
   - 执行编译与离线审计脚本：
     ```bash
     node "<skill_dir>/scripts/build_svg_registry.js" . --all
     node "<skill_dir>/scripts/audit_offline_site.js" .
     ```
5. **递增防缓存版本号并推送**：见下文“版本号递增提醒”，然后 `git add -A && git commit && git push`。

---

## ⚠ 发布更新前必做：防缓存版本号递增提醒

为避免微信内置浏览器或手机 Safari/Chrome 缓存旧版 CSS/JS 导致页面错乱，本站所有本地静态资源（包括 `loader.js` 动态加载的科目脚本）都统一携带 `?v=<版本号>` 参数：

- **每次 `git push` 发布新版本或新增科目之前，请将版本号加 1**（例如 `v=2` → `v=3`）：
  1. 修改 `index.html` 中 `window.APP.VERSION = '3'`；
  2. 将 `index.html` 中所有本地 CSS/JS 引用里的 `?v=2` 批量替换为 `?v=3`；
  3. `js/loader.js` 会自动读取 `window.APP.VERSION` 并为所有按需加载的科目脚本拼接 `?v=3`，无需单独改动 `loader.js`。

---

## 本地运行与零成本托管

- **离线直接打开**：双击根目录 `index.html` 即可在浏览器中使用。
- **本地开发预览**：
  ```bash
  python -m http.server 18765 --bind 127.0.0.1
  ```
- **自动部署线上链接**：将本 GitHub 仓库绑定至腾讯云 EdgeOne Pages（Git 导入模式，分支 `main`，根目录 `/`），之后每次 `git push` 都会自动触发云端重新部署并更新原分享网址。
