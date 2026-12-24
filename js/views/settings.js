(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.views = APP.views || {};

  APP.views.settings = function renderSettings(container) {
    const esc = APP.util.escapeHtml;
    const icon = APP.icons.svg;
    let confirmReset = false;
    let exportScope = 'all';
    let importDraft = '';

    function getOrderedRegistry() {
      const reg = (APP.registry || []).slice();
      const order = APP.store.getGlobalSettings().subjectOrder || [];
      if (!order.length) return reg;
      const rank = {};
      order.forEach((id, i) => { rank[id] = i; });
      return reg.sort((a, b) => (rank[a.id] ?? 999) - (rank[b.id] ?? 999));
    }

    function moveSubject(sid, dir) {
      const ids = getOrderedRegistry().map((s) => s.id);
      const idx = ids.indexOf(sid);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= ids.length) return;
      const tmp = ids[idx];
      ids[idx] = ids[target];
      ids[target] = tmp;
      APP.store.updateGlobalSettings({ subjectOrder: ids });
      paint();
    }

    function paint() {
      const settings = APP.store.getGlobalSettings();
      const subjects = getOrderedRegistry();
      const today = APP.util.toDateStr(new Date());

      const subjectRowsHtml = subjects.map((s, idx) => {
        const exam = APP.store.getExamConfig(s.id);
        return (
          '<div class="list-row has-accent-bar" style="flex-wrap:wrap">' +
            '<span class="list-row-bar" style="background:' + esc(s.color) + '"></span>' +
            '<div class="list-row-main">' +
              '<span class="list-row-title">' + esc(s.name) + '</span>' +
              '<span class="list-row-sub">ID：' + esc(s.id) + (exam.examDate ? ' · 考试 ' + esc(exam.examDate) : ' · 未设置考试日期') + '</span>' +
            '</div>' +
            '<div class="list-row-right" style="flex-wrap:wrap">' +
              '<input type="date" class="text-input" style="height:34px" data-sub-date="' + esc(s.id) + '" value="' + esc(exam.examDate || '') + '" aria-label="' + esc(s.name) + '考试日期" />' +
              '<button type="button" class="icon-btn" data-move-up="' + esc(s.id) + '"' + (idx === 0 ? ' disabled' : '') + ' aria-label="上移">' + icon('arrowUp', 'icon-sm') + '</button>' +
              '<button type="button" class="icon-btn" data-move-down="' + esc(s.id) + '"' + (idx === subjects.length - 1 ? ' disabled' : '') + ' aria-label="下移">' + icon('arrowDown', 'icon-sm') + '</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      container.innerHTML =
        '<div class="view-enter">' +
          '<div class="page-header">' +
            '<div>' +
              '<h1 class="t-page">全局设置</h1>' +
              '<p class="page-header-meta">所有学习进度离线保存在本机浏览器 localStorage（命名空间 rv:）</p>' +
            '</div>' +
          '</div>' +

          '<section class="section">' +
            '<div class="section-head"><h2 class="t-section">外观与学习预算</h2></div>' +
            '<div class="list-group">' +
              '<div class="list-row">' +
                '<div class="list-row-main"><span class="list-row-title">外观主题</span><span class="list-row-sub">支持跟随系统或手动切换深色模式</span></div>' +
                '<div class="list-row-right">' +
                  APP.ui.Segmented([
                    { value: 'auto', label: '跟随系统' },
                    { value: 'light', label: '浅色' },
                    { value: 'dark', label: '深色' }
                  ], settings.theme, 'data-set-theme') +
                '</div>' +
              '</div>' +

              '<div class="list-row">' +
                '<div class="list-row-main"><span class="list-row-title">每日复习时长上限</span><span class="list-row-sub">跨科目共享；超出上限时按考试紧迫度自动顺延</span></div>' +
                '<div class="list-row-right">' +
                  '<select id="dailyMinSelect" class="select-input" aria-label="每日复习时长上限">' +
                    [30, 45, 60, 90, 120].map((m) =>
                      '<option value="' + m + '"' + (settings.dailyMinutes === m ? ' selected' : '') + '>' + m + ' 分钟</option>'
                    ).join('') +
                  '</select>' +
                '</div>' +
              '</div>' +

              '<div class="list-row">' +
                '<div class="list-row-main"><span class="list-row-title">默认重力加速度 g</span><span class="list-row-sub">用于含力学计算题的科目</span></div>' +
                '<div class="list-row-right">' +
                  APP.ui.Segmented([
                    { value: '9.8', label: '9.8 m/s²' },
                    { value: '10', label: '10 m/s²' }
                  ], String(settings.g), 'data-set-global-g') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="section">' +
            '<div class="section-head"><h2 class="t-section">科目管理与考试日期</h2></div>' +
            '<div class="list-group">' + subjectRowsHtml + '</div>' +
            '<p style="margin-top:10px;font-size:13px;color:var(--text-3)">如需新增科目，复制仓库中的 subjects/_template/ 填写数据并在 subjects/registry.js 追加一行后推送即可（详见 README.md）。</p>' +
          '</section>' +

          '<section class="section">' +
            '<div class="section-head"><h2 class="t-section">进度导出、导入与重置</h2></div>' +
            '<div class="stats-card" style="display:flex;flex-direction:column;gap:16px">' +
              '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
                '<label for="exportScopeSel" style="font-size:14px;color:var(--text-2)">操作范围</label>' +
                '<select id="exportScopeSel" class="select-input">' +
                  '<option value="all"' + (exportScope === 'all' ? ' selected' : '') + '>全部科目</option>' +
                  subjects.map((s) => '<option value="' + esc(s.id) + '"' + (exportScope === s.id ? ' selected' : '') + '>仅 ' + esc(s.name) + '</option>').join('') +
                '</select>' +
                '<button type="button" id="exportBtn" class="btn-primary">' + icon('download', 'icon-sm') + '<span>导出 JSON</span></button>' +
                '<button type="button" id="copyBtn" class="btn-outline">' + icon('copy', 'icon-sm') + '<span>复制 JSON</span></button>' +
              '</div>' +

              '<div style="display:flex;flex-direction:column;gap:10px;padding-top:12px;border-top:1px solid var(--line)">' +
                '<label for="importFileInp" style="font-size:14px;color:var(--text-2)">从文件或粘贴的 JSON 恢复进度（兼容 v1 旧备份）</label>' +
                '<input id="importFileInp" type="file" accept=".json,application/json" />' +
                '<textarea id="importJsonTa" class="text-area" style="min-height:84px;font-size:13px" placeholder="粘贴之前导出的进度 JSON...">' + esc(importDraft) + '</textarea>' +
                '<div><button type="button" id="importPasteBtn" class="btn-outline">' + icon('upload', 'icon-sm') + '<span>从文本框导入恢复</span></button></div>' +
              '</div>' +

              '<div style="padding-top:12px;border-top:1px solid var(--line)">' +
                (!confirmReset
                  ? '<button type="button" id="askResetBtn" class="btn-text is-danger">' + icon('trash', 'icon-sm') + '<span>重置' + (exportScope === 'all' ? '全部科目' : '所选科目') + '进度</span></button>'
                  : '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
                      '<span style="font-size:14px;color:var(--danger);font-weight:500">确定清空当前所选范围的学习进度？建议先导出备份。</span>' +
                      '<button type="button" id="confirmResetBtn" class="btn-outline" style="border-color:var(--danger);color:var(--danger)">确认清空</button>' +
                      '<button type="button" id="cancelResetBtn" class="btn-text">取消</button>' +
                    '</div>') +
              '</div>' +
            '</div>' +
          '</section>' +
        '</div>';

      container.querySelectorAll('[data-set-theme]').forEach((b) => {
        b.addEventListener('click', () => {
          const theme = b.getAttribute('data-set-theme');
          APP.store.updateGlobalSettings({ theme });
          APP.app.applyTheme(theme);
          APP.util.showToast('主题已切换');
          paint();
        });
      });

      container.querySelector('#dailyMinSelect').addEventListener('change', (e) => {
        APP.store.updateGlobalSettings({ dailyMinutes: Number(e.target.value) });
        APP.util.showToast('每日学习上限已设为 ' + e.target.value + ' 分钟');
      });

      container.querySelectorAll('[data-set-global-g]').forEach((b) => {
        b.addEventListener('click', () => {
          const g = Number(b.getAttribute('data-set-global-g'));
          APP.store.updateGlobalSettings({ g });
          APP.util.showToast('默认 g 已设为 ' + g + ' m/s²');
          paint();
        });
      });

      container.querySelectorAll('[data-sub-date]').forEach((inp) => {
        inp.addEventListener('change', () => {
          const sid = inp.getAttribute('data-sub-date');
          const val = inp.value;
          const diff = val ? APP.util.diffDays(today, val) : null;
          APP.store.updateExamConfig(sid, {
            examDate: val,
            startOverride: '',
            windowStart: (diff !== null && diff >= 0 && diff < 13) ? today : ''
          });
          APP.util.showToast(val ? '考试日期已保存' : '已清除考试日期');
          paint();
        });
      });

      container.querySelectorAll('[data-move-up]').forEach((b) => {
        b.addEventListener('click', () => moveSubject(b.getAttribute('data-move-up'), -1));
      });
      container.querySelectorAll('[data-move-down]').forEach((b) => {
        b.addEventListener('click', () => moveSubject(b.getAttribute('data-move-down'), 1));
      });

      container.querySelector('#exportScopeSel').addEventListener('change', (e) => {
        exportScope = e.target.value;
        confirmReset = false;
        paint();
      });

      container.querySelector('#exportBtn').addEventListener('click', () => {
        const json = JSON.stringify(APP.store.exportData(exportScope), null, 2);
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'review-hub-' + exportScope + '-' + today + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        APP.util.showToast('进度文件已导出');
      });

      container.querySelector('#copyBtn').addEventListener('click', () => {
        const json = JSON.stringify(APP.store.exportData(exportScope), null, 2);
        importDraft = json;
        const ta = container.querySelector('#importJsonTa');
        if (ta) ta.value = json;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(json).then(
            () => APP.util.showToast('已复制 JSON 并填入下方文本框'),
            () => APP.util.showToast('已填入下方文本框，可手动复制')
          );
        } else {
          APP.util.showToast('已填入下方文本框，可手动复制');
        }
      });

      const ta = container.querySelector('#importJsonTa');
      if (ta) ta.addEventListener('input', () => { importDraft = ta.value; });

      container.querySelector('#importFileInp').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const res = APP.store.importData(String(reader.result || ''));
            APP.util.showToast('导入成功，已恢复 ' + res.restoredKeys + ' 项进度');
            paint();
          } catch (err) {
            APP.util.showToast('导入失败：' + err.message);
          }
        };
        reader.readAsText(file, 'utf-8');
      });

      container.querySelector('#importPasteBtn').addEventListener('click', () => {
        const raw = importDraft.trim();
        if (!raw) { APP.util.showToast('请先粘贴进度 JSON'); return; }
        try {
          const res = APP.store.importData(raw);
          APP.util.showToast('导入成功，已恢复 ' + res.restoredKeys + ' 项进度');
          paint();
        } catch (err) {
          APP.util.showToast('导入失败：' + err.message);
        }
      });

      const askReset = container.querySelector('#askResetBtn');
      if (askReset) askReset.addEventListener('click', () => { confirmReset = true; paint(); });
      const cancelReset = container.querySelector('#cancelResetBtn');
      if (cancelReset) cancelReset.addEventListener('click', () => { confirmReset = false; paint(); });
      const confirmBtn = container.querySelector('#confirmResetBtn');
      if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
          if (exportScope === 'all') {
            APP.store.resetAll();
            APP.app.applyTheme('auto');
          } else {
            APP.store.resetSubject(exportScope);
          }
          confirmReset = false;
          APP.util.showToast('进度已清空');
          paint();
        });
      }
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
