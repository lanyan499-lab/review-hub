(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  BM.views.settings = function renderSettings(container) {
    let confirmResetStep = false;
    let importDraft = '';

    function paint() {
      const settings = BM.store.getSettings();
      const examDate = BM.store.getExamDate();
      const srsCount = Object.keys(BM.store.getSrsMap()).length;
      const favCount = BM.store.getFavorites().length;
      const wrongCount = BM.store.getWrongList().length;
      const historyCount = BM.store.getQuizHistory().length;

      container.innerHTML =
        '<div class="page-head">' +
          '<div>' +
            '<h1 class="page-title">设置与进度管理</h1>' +
            '<p class="page-sub">全部学习数据离线保存在浏览器 localStorage（键前缀 bm_），支持随时导出 JSON 备份</p>' +
          '</div>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px">' +
          '<section class="card" style="display:flex;flex-direction:column;gap:14px">' +
            '<h2 style="font-size:1.06rem">学习偏好</h2>' +

            '<label style="display:flex;flex-direction:column;gap:6px">' +
              '<span style="font-weight:600;font-size:0.9rem">考试日期（首页倒计时）</span>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
                '<input id="setExamDateInput" type="date" class="input-text" value="' + BM.util.escapeHtml(examDate) + '" />' +
                '<button type="button" id="clearExamDateBtn" class="btn btn-sm">清除</button>' +
              '</div>' +
            '</label>' +

            '<div>' +
              '<div style="font-weight:600;font-size:0.9rem;margin-bottom:6px">重力加速度 g 值（计算训练与仿真卷）</div>' +
              '<div class="btn-group">' +
                '<button type="button" class="pill ' + (settings.g === 9.8 ? 'active' : '') + '" data-pref-g="9.8">g = 9.8 m/s²（默认）</button>' +
                '<button type="button" class="pill ' + (settings.g === 10 ? 'active' : '') + '" data-pref-g="10">g = 10 m/s²</button>' +
              '</div>' +
            '</div>' +

            '<div>' +
              '<div style="font-weight:600;font-size:0.9rem;margin-bottom:6px">外观主题</div>' +
              '<div class="btn-group">' +
                '<button type="button" class="pill ' + (settings.theme === 'auto' ? 'active' : '') + '" data-pref-theme="auto">跟随系统</button>' +
                '<button type="button" class="pill ' + (settings.theme === 'light' ? 'active' : '') + '" data-pref-theme="light">浅色模式</button>' +
                '<button type="button" class="pill ' + (settings.theme === 'dark' ? 'active' : '') + '" data-pref-theme="dark">深色模式</button>' +
              '</div>' +
            '</div>' +

            '<label style="display:flex;align-items:center;gap:8px;cursor:pointer">' +
              '<input type="checkbox" id="prefCramToggle"' + (settings.cramMode ? ' checked' : '') + ' />' +
              '<span><strong>考前突击模式</strong>（将所有闪卡复习间隔上限压至 2 天）</span>' +
            '</label>' +
          '</section>' +

          '<section class="card" style="display:flex;flex-direction:column;gap:14px">' +
            '<h2 style="font-size:1.06rem">进度导入 / 导出 / 重置</h2>' +

            '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font-size:0.86rem;background:var(--bg-subtle);padding:10px;border-radius:8px">' +
              '<div>闪卡记录：<strong class="tabular">' + srsCount + '</strong> 张</div>' +
              '<div>重点收藏：<strong class="tabular">' + favCount + '</strong> 条</div>' +
              '<div>错题本：<strong class="tabular">' + wrongCount + '</strong> 条</div>' +
              '<div>自测记录：<strong class="tabular">' + historyCount + '</strong> 次</div>' +
            '</div>' +

            '<div class="btn-group">' +
              '<button type="button" id="exportJsonBtn" class="btn btn-primary">⬇ 导出进度 JSON 文件</button>' +
              '<button type="button" id="copyJsonBtn" class="btn">📋 复制 JSON</button>' +
            '</div>' +

            '<div>' +
              '<div style="font-weight:600;font-size:0.9rem;margin-bottom:6px">导入进度 JSON</div>' +
              '<div style="display:flex;flex-direction:column;gap:8px">' +
                '<input id="importFileInput" type="file" accept=".json,application/json" aria-label="选择进度 JSON 文件导入" />' +
                '<textarea id="importJsonText" class="cloze-textarea" style="min-height:78px;font-size:0.82rem" placeholder="或者直接粘贴之前导出的 JSON 文本，点击下方按钮恢复...">' + BM.util.escapeHtml(importDraft) + '</textarea>' +
                '<div><button type="button" id="importPasteBtn" class="btn btn-soft">⬆ 从文本框导入恢复</button></div>' +
              '</div>' +
            '</div>' +

            '<div style="padding-top:12px;border-top:1px solid var(--border)">' +
              (!confirmResetStep
                ? '<button type="button" id="askResetBtn" class="btn btn-danger">🗑 重置全部学习进度</button>'
                : '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">' +
                    '<span style="font-size:0.86rem;color:var(--danger);font-weight:600">确定清空所有 bm_ 进度？不可撤销（请先导出备份）</span>' +
                    '<button type="button" id="confirmResetBtn" class="btn btn-danger btn-sm">确认清空</button>' +
                    '<button type="button" id="cancelResetBtn" class="btn btn-sm">取消</button>' +
                  '</div>') +
            '</div>' +
          '</section>' +
        '</div>';

      container.querySelector('#setExamDateInput').addEventListener('change', (e) => {
        BM.store.setExamDate(e.target.value);
        BM.util.showToast('考试日期已更新');
      });
      container.querySelector('#clearExamDateBtn').addEventListener('click', () => {
        BM.store.setExamDate('');
        BM.util.showToast('已清除考试日期');
        paint();
      });

      container.querySelectorAll('[data-pref-g]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const g = Number(btn.getAttribute('data-pref-g'));
          BM.store.updateSettings({ g });
          BM.util.showToast('重力加速度已设为 ' + g + ' m/s²');
          paint();
        });
      });

      container.querySelectorAll('[data-pref-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const theme = btn.getAttribute('data-pref-theme');
          BM.store.updateSettings({ theme });
          BM.app.applyTheme(theme);
          BM.util.showToast('主题已切换');
          paint();
        });
      });

      container.querySelector('#prefCramToggle').addEventListener('change', (e) => {
        BM.store.updateSettings({ cramMode: e.target.checked });
        BM.util.showToast(e.target.checked ? '已开启考前突击模式' : '已关闭考前突击模式');
      });

      container.querySelector('#exportJsonBtn').addEventListener('click', () => {
        const payload = JSON.stringify(BM.store.exportAll(), null, 2);
        const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const dateTag = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = 'biomech-review-progress-' + dateTag + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        BM.util.showToast('进度 JSON 已导出下载');
      });

      container.querySelector('#copyJsonBtn').addEventListener('click', () => {
        const payload = JSON.stringify(BM.store.exportAll(), null, 2);
        importDraft = payload;
        const ta = container.querySelector('#importJsonText');
        if (ta) ta.value = payload;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(payload).then(
            () => BM.util.showToast('已复制到剪贴板并填入下方文本框'),
            () => BM.util.showToast('已填入下方文本框，可手动复制')
          );
        } else {
          BM.util.showToast('已填入下方文本框，可手动复制');
        }
      });

      container.querySelector('#importFileInput').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            BM.store.importAll(String(reader.result || ''));
            BM.util.showToast('进度导入恢复成功！');
            paint();
          } catch (err) {
            BM.util.showToast('导入失败：' + err.message);
          }
        };
        reader.readAsText(file, 'utf-8');
      });

      const importTa = container.querySelector('#importJsonText');
      if (importTa) {
        importTa.addEventListener('input', () => {
          importDraft = importTa.value;
        });
      }

      container.querySelector('#importPasteBtn').addEventListener('click', () => {
        const ta = container.querySelector('#importJsonText');
        const raw = ta ? ta.value.trim() : '';
        if (!raw) {
          BM.util.showToast('请先粘贴进度 JSON 文本');
          return;
        }
        try {
          BM.store.importAll(raw);
          BM.util.showToast('进度导入恢复成功！');
          paint();
        } catch (err) {
          BM.util.showToast('导入失败：' + err.message);
        }
      });

      const askBtn = container.querySelector('#askResetBtn');
      if (askBtn) {
        askBtn.addEventListener('click', () => {
          confirmResetStep = true;
          paint();
        });
      }
      const cancelBtn = container.querySelector('#cancelResetBtn');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          confirmResetStep = false;
          paint();
        });
      }
      const confirmBtn = container.querySelector('#confirmResetBtn');
      if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
          BM.store.resetAll();
          BM.app.applyTheme('auto');
          confirmResetStep = false;
          BM.util.showToast('全部进度已重置');
          paint();
        });
      }
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
