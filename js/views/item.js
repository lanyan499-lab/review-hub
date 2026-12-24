(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  BM.views.item = function renderItem(container, id) {
    const allItems = BM.util.getAllItems();
    const idx = allItems.findIndex((it) => it.id === id);
    const item = idx >= 0 ? allItems[idx] : null;

    if (!item) {
      container.innerHTML =
        '<div class="card empty-state">' +
          '<strong>未找到考点 ' + BM.util.escapeHtml(id) + '</strong>' +
          '<p style="margin-bottom:14px">该条目可能不存在。</p>' +
          '<a href="#/learn" class="btn btn-primary">返回知识图鉴</a>' +
        '</div>';
      return;
    }

    const mod = BM.util.getModule(item.module);
    const prevItem = idx > 0 ? allItems[idx - 1] : null;
    const nextItem = idx < allItems.length - 1 ? allItems[idx + 1] : null;
    const mnemonics = BM.data.getMnemonicsFor(item.id);
    const linkedFormulas = (BM.data.formulas || []).filter((f) => (f.refIds || []).includes(item.id));

    function paint() {
      const fav = BM.store.isFavorite(item.id);
      const mastered = BM.store.isMastered(item.id);

      let mainContentHtml = '';
      if (item.type === 'term') {
        mainContentHtml =
          '<div class="detail-def-box">' +
            '<div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:6px">教材/笔记原文定义（高亮词为挖空关键词）</div>' +
            '<div>' + BM.util.highlightDef(item.def) + '</div>' +
          '</div>';
      } else if (item.type === 'principle') {
        const heading = item.subtype === 'app'
          ? '压轴应用大题分步详解（共 ' + item.points.length + ' 个得分模块）'
          : '简答 / 论述核心得分要点（共 ' + item.points.length + ' 条）';
        mainContentHtml =
          '<div class="detail-def-box">' +
            '<div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:8px">' + heading + '</div>' +
            '<ol class="detail-points">' +
              item.points.map((pt) => '<li>' + BM.util.escapeHtml(pt) + '</li>').join('') +
            '</ol>' +
          '</div>';
      } else {
        mainContentHtml =
          '<div class="detail-def-box">' +
            '<div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:6px">选择题核心考点</div>' +
            '<div>' + BM.util.escapeHtml(item.content) + '</div>' +
          '</div>';
      }

      const verifyBannerHtml = (item.flag === 'x' || item.verify)
        ? '<div class="detail-block" style="border-color:var(--warning);background:var(--warning-soft);margin-bottom:14px">' +
            '<div class="detail-block-title" style="color:var(--warning)">' +
              (item.flag === 'x' ? '⚠ 笔记标记存疑（原笔记打 ✗）' : '⚠ 待核对教材项') +
            '</div>' +
            '<div style="font-size:0.9rem">' + BM.util.escapeHtml(item.verifyNote || '建议对照教材原文确认本条内容。') + '</div>' +
          '</div>'
        : '';

      const supplementHtml = item.supplement && item.supplement.text
        ? '<div class="detail-block" style="border-color:var(--primary);background:var(--primary-soft)">' +
            '<div class="detail-block-title" style="color:var(--primary)">纲要深化要点 <span class="badge badge-success">' + BM.util.escapeHtml(item.supplement.source || '复习纲要') + '</span></div>' +
            '<p style="font-size:0.94rem">' + BM.util.escapeHtml(item.supplement.text) + '</p>' +
          '</div>'
        : '';

      const mnemonicHtml = mnemonics.length
        ? '<div class="detail-block">' +
            '<div class="detail-block-title">记忆口诀 <span class="badge badge-supp">补充</span></div>' +
            mnemonics.map((m) =>
              '<p style="font-weight:600;color:var(--primary)">' + BM.util.escapeHtml(m.text) + '</p>'
            ).join('') +
          '</div>'
        : '';

      const exampleHtml = item.example && item.example.text
        ? '<div class="detail-block">' +
            '<div class="detail-block-title">体育场景例子 <span class="badge badge-supp">' + BM.util.escapeHtml(item.example.source || '补充') + '</span></div>' +
            '<p style="font-size:0.94rem">' + BM.util.escapeHtml(item.example.text) + '</p>' +
          '</div>'
        : '';

      const confusionHtml = item.confusion && item.confusion.text
        ? '<div class="detail-block">' +
            '<div class="detail-block-title">易混辨析 <span class="badge badge-supp">' + BM.util.escapeHtml(item.confusion.source || '补充') + '</span></div>' +
            '<p style="font-size:0.94rem">' + BM.util.escapeHtml(item.confusion.text) + '</p>' +
          '</div>'
        : '';

      const formulaHtml = linkedFormulas.length
        ? '<div class="detail-block">' +
            '<div class="detail-block-title">关联公式</div>' +
            '<div style="display:flex;flex-direction:column;gap:8px">' +
              linkedFormulas.map((f) =>
                '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:8px;background:var(--bg-subtle)">' +
                  '<span><strong>' + BM.util.escapeHtml(f.name) + '</strong></span>' +
                  '<span>' + BM.util.renderLatex(f.latex, f.plain, false) + '</span>' +
                '</div>'
              ).join('') +
            '</div>' +
          '</div>'
        : '';

      const diagramHtml = item.img
        ? '<div class="diagram-box">' +
            '<div id="itemDiagramCanvas" class="diagram-canvas" role="button" tabindex="0" aria-label="点击放大查看力学原理图">' +
              BM.svgs.get(item.img, item.imgCaption) +
            '</div>' +
            '<div class="diagram-caption">' +
              '<span>' + BM.util.escapeHtml(item.imgCaption || item.img) + '</span>' +
              '<button type="button" id="zoomDiagramBtn" class="btn btn-sm">🔍 放大</button>' +
            '</div>' +
          '</div>'
        : '<div class="diagram-box">' +
            '<div class="diagram-canvas no-img">' +
              '<span style="font-size:1.3rem">📝</span>' +
              '<strong>无图</strong>' +
              '<span style="font-size:0.82rem">本条目为纯文字定义/要点，重点背诵关键词</span>' +
            '</div>' +
          '</div>';

      container.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:14px;flex-wrap:wrap">' +
          '<a href="#/learn" class="btn btn-sm">← 返回图鉴</a>' +
          '<div class="btn-group">' +
            (prevItem ? '<a href="#/item/' + prevItem.id + '" class="btn btn-sm">上一条</a>' : '') +
            (nextItem ? '<a href="#/item/' + nextItem.id + '" class="btn btn-sm">下一条</a>' : '') +
          '</div>' +
        '</div>' +

        '<div class="detail-layout">' +
          '<div class="detail-text-col card">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:10px">' +
              '<span class="badge badge-module" style="background:' + mod.color + '">' + BM.util.escapeHtml(mod.name) + '</span>' +
              (item.subtype === 'app'
                ? '<span class="badge badge-supp">🔥 压轴应用大题</span>'
                : '<span class="badge badge-neutral">' + BM.util.typeLabel(item) + '</span>') +
              (item.page ? '<span class="badge badge-page">' + BM.util.escapeHtml(item.page) + '</span>' : '') +
              (item.flag === 'x' ? '<span class="badge badge-danger">⚠ 笔记标记存疑</span>' : '') +
              (item.verify && item.flag !== 'x' ? '<span class="badge badge-warn">待核对</span>' : '') +
            '</div>' +
            '<h1 class="page-title" style="margin-bottom:14px">' + BM.util.escapeHtml(item.title) + '</h1>' +
            verifyBannerHtml +
            mainContentHtml +
            supplementHtml +
            mnemonicHtml +
            exampleHtml +
            confusionHtml +
            formulaHtml +
            '<div class="btn-group" style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border)">' +
              '<button type="button" id="btnFav" class="btn ' + (fav ? 'btn-accent' : '') + '" aria-pressed="' + fav + '">' + (fav ? '★ 已收藏' : '⭐ 收藏') + '</button>' +
              '<button type="button" id="btnMaster" class="btn ' + (mastered ? 'btn-success' : '') + '" aria-pressed="' + mastered + '">' + (mastered ? '✅ 已掌握' : '✅ 标记已掌握') + '</button>' +
              (item.type === 'term'
                ? '<button type="button" id="btnAddToday" class="btn btn-soft">➕ 加入今日复习</button>' +
                  '<a href="#/cloze?id=' + item.id + '" class="btn">✎ 去挖空默写</a>'
                : '') +
              (item.id === 'p22' ? '<a href="#/calc?id=k07" class="btn btn-soft">📐 练习纵跳高度计算</a>' : '') +
              (item.id === 'p23' ? '<a href="#/calc?id=k08" class="btn btn-soft">📐 练习分段位移计算</a>' : '') +
              (item.id === 'p24' ? '<a href="#/calc?id=k06" class="btn btn-soft">📐 练习中心差分计算</a>' : '') +
            '</div>' +
          '</div>' +

          '<div class="detail-diagram-col">' +
            diagramHtml +
          '</div>' +
        '</div>';

      const btnFav = container.querySelector('#btnFav');
      if (btnFav) {
        btnFav.addEventListener('click', () => {
          const added = BM.store.toggleFavorite(item.id);
          BM.util.showToast(added ? '已加入收藏' : '已取消收藏');
          paint();
        });
      }

      const btnMaster = container.querySelector('#btnMaster');
      if (btnMaster) {
        btnMaster.addEventListener('click', () => {
          const nowMastered = BM.store.toggleMastered(item.id);
          BM.util.showToast(nowMastered ? '已标记为掌握' : '已取消掌握标记');
          paint();
        });
      }

      const btnAddToday = container.querySelector('#btnAddToday');
      if (btnAddToday) {
        btnAddToday.addEventListener('click', () => {
          BM.store.addToTodayReview(item.id);
          BM.util.showToast('已加入今日闪卡复习队列');
        });
      }

      const openZoom = () => {
        if (item.img) {
          BM.app.openSvgModal(item.img, item.title, item.imgCaption);
        }
      };

      const canvas = container.querySelector('#itemDiagramCanvas');
      const zoomBtn = container.querySelector('#zoomDiagramBtn');
      if (canvas) {
        canvas.addEventListener('click', openZoom);
        canvas.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openZoom();
          }
        });
      }
      if (zoomBtn) {
        zoomBtn.addEventListener('click', openZoom);
      }
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
