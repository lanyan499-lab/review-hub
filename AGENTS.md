# review-hub 发布约定

每次修改本仓库（`review-hub`）并验收完成后，必须自动执行以下流程，确保 GitHub 与腾讯云 EdgeOne Pages 分享链接始终同步：

1. **递增防缓存版本号**（改动涉及 HTML / CSS / JS / 科目数据时）：同步递增 `index.html` 中的 `?v=` 与 `window.APP.VERSION` 以及 `js/loader.js` 的默认版本号。
2. **静态审计**：如改动 SVG 先运行 `build_svg_registry.js`，并运行 `audit_offline_site.js` 确保全部通过。
3. **提交并推送**：确认无临时文件后执行 `git add -A && git commit && git push origin main`，触发腾讯云 EdgeOne Pages 自动部署同步。
4. **保护备份**：禁止修改原 v1 备份目录 `C:\Users\Guan\.gemini\antigravity\scratch\biomech-review`。
