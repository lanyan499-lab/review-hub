(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.views = APP.views || {};

  APP.views.item = function renderItem(container, sid, iid, S) {
    const esc = APP.util.escapeHtml;
    const icon = APP.icons.svg;
    const item = S.getItem(iid);

    if (!item) {
      container.innerHTML = APP.ui.EmptyState('alert', '未找到知识点：' + iid, '<a href="#/s/' + encodeURIComponent(sid) + '" class="btn-text">返回科目主页</a>');
      return;
    }

    const chapterItems = S.getChapterItems(item.chapter);
    const idx = chapterItems.findIndex((it) => it.id === item.id);
    const prevItem = chapterItems.length > 1
      ? chapterItems[(idx - 1 + chapterItems.length) % chapterItems.length]
      : null;
    const nextItem = chapterItems.length > 1
      ? chapterItems[(idx + 1) % chapterItems.length]
      : null;

    const mnemonics = S.getMnemonicsFor(item.id);
    const linkedFormulas = (S.formulas || []).filter((f) => (f.refIds || []).includes(item.id));

    function paint() {
      const fav = APP.store.isFavorite(sid, item.id);
      const mastered = APP.store.isMastered(sid, item.id);

      let bodyHtml = '';
      if (item.type === 'term') {
        bodyHtml = '<div class="detail-def">' + APP.util.highlightDef(item.def) + '</div>';
      } else if (item.type === 'principle') {
        const promptText = item.prompt || (item.title + (item.page ? '（' + item.page + '）' : ''));
        bodyHtml =
          '<div class="detail-prompt-box">' +
            '<span class="detail-prompt-label">原题目' + (item.page ? ' · ' + esc(item.page) : '') + '</span>' +
            '<div class="detail-prompt-text">' + esc(promptText) + '</div>' +
            APP.ui.renderItemTable(item.table) +
          '</div>' +
          '<div class="detail-steps-list">' +
            (item.points || []).map((pt, i) =>
              '<div class="calc-step"><strong>第 ' + (i + 1) + ' 步：</strong>' + esc(pt) + '</div>'
            ).join('') +
          '</div>';
      } else if (item.type === 'choice') {
        bodyHtml = '<div class="detail-def">' + esc(item.content || '') + '</div>';
      } else if (item.type === 'formula') {
        bodyHtml =
          '<div class="math-display" style="margin-top:20px">' +
            APP.util.renderLatex(item.latex, item.plain, true) +
          '</div>' +
          '<div style="margin-top:16px;font-size:15px;color:var(--text-2);display:flex;flex-direction:column;gap:6px">' +
            (item.symbols ? '<div><strong>符号：</strong>' + esc(typeof item.symbols === 'string' ? item.symbols : JSON.stringify(item.symbols)) + '</div>' : '') +
            (item.units ? '<div><strong>单位：</strong><span class="mono">' + esc(item.units) + '</span></div>' : '') +
            (item.condition ? '<div><strong>适用条件：</strong>' + esc(item.condition) + '</div>' : '') +
          '</div>';
      } else if (item.type === 'calc') {
        const sample = APP.calc.generateProblem(S, item.id, { useOriginal: true, g: APP.store.getGlobalSettings().g || 9.8 });
        bodyHtml =
          '<div class="detail-def">' + esc(sample ? sample.prompt : (item.originalText || '')) + '</div>' +
          (sample
            ? '<div style="margin-top:16px">' +
                sample.steps.map((st, i) =>
                  '<div class="calc-step"><strong>' + (i + 1) + '. ' + esc(st.label) + '：</strong>' +
                    (st.latex ? APP.util.renderLatex(st.latex, st.plain, false) : esc(st.text)) +
                  '</div>'
                ).join('') +
              '</div>'
            : '');
      }

      const verifyHtml = (item.flag === 'x' || item.verify)
        ? '<div class="detail-note-line">' +
            '<strong>' + (item.flag === 'x' ? '待核对（原笔记标记存疑）' : '待核对教材原文') + '：</strong>' +
            esc(item.verifyNote || '建议对照教材核对本条内容。') +
          '</div>'
        : '';

      // 拓展内容默认收起（口诀 / 纲要深化 / 举例 / 易混辨析 / 关联公式）
      const disclosures = [];
      if (item.supplement && item.supplement.text) {
        disclosures.push({
          title: '纲要深化要点',
          source: item.supplement.source || '复习纲要',
          html: '<p>' + esc(item.supplement.text) + '</p>'
        });
      }
      if (mnemonics.length > 0) {
        disclosures.push({
          title: '记忆口诀',
          source: '补充',
          html: mnemonics.map((m) => '<p style="font-weight:500">' + esc(m.text) + '</p>').join('')
        });
      }
      if (item.example && item.example.text) {
        disclosures.push({
          title: '举例',
          source: item.example.source || '补充',
          html: '<p>' + esc(item.example.text) + '</p>'
        });
      }
      if (item.confusion && item.confusion.text) {
        disclosures.push({
          title: '易混辨析',
          source: item.confusion.source || '补充',
          html: '<p>' + esc(item.confusion.text) + '</p>'
        });
      }
      if (linkedFormulas.length > 0) {
        disclosures.push({
          title: '关联公式',
          source: '',
          html: linkedFormulas.map((f) =>
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)">' +
              '<span>' + esc(f.name) + '</span>' +
              '<span>' + APP.util.renderLatex(f.latex, f.plain, false) + '</span>' +
            '</div>'
          ).join('')
        });
      }

      const disclosuresHtml = disclosures.length > 0
        ? '<div class="disclosure-list">' +
            disclosures.map((d) =>
              '<details class="disclosure">' +
                '<summary>' +
                  '<span>' + esc(d.title) + (d.source ? '<span class="source-note">' + esc(d.source) + '</span>' : '') + '</span>' +
                  icon('chevronDown', 'icon-sm') +
                '</summary>' +
                '<div class="disclosure-body">' + d.html + '</div>' +
              '</details>'
            ).join('') +
          '</div>'
        : '';

      const svgContent = item.img ? S.getSvg(item.img) : '';
      const hasDiagram = Boolean(svgContent);
      const diagramColHtml = hasDiagram
        ? '<div class="detail-diagram-col">' +
            '<div class="diagram-frame">' +
              '<div id="detailDiagramStage" class="diagram-stage" role="button" tabindex="0" aria-label="点击放大查看原理图解">' +
                svgContent +
              '</div>' +
              '<div class="diagram-foot">' +
                '<span>' + esc(item.imgCaption || '') + '</span>' +
                '<button type="button" id="detailZoomBtn" class="btn-text">' + icon('zoomIn', 'icon-sm') + '<span>放大</span></button>' +
              '</div>' +
            '</div>' +
          '</div>'
        : '';

      // 快捷进入针对性练习的轻量文字链（放正文下方，避免挤占手机底部栏）
      const quickPracticeLinks = [];
      if (item.type === 'term') {
        quickPracticeLinks.push('<a href="#/s/' + encodeURIComponent(sid) + '/session?scope=' + encodeURIComponent(item.chapter) + '&mode=cloze&level=medium&id=' + encodeURIComponent(item.id) + '" class="btn-text is-active">' + icon('edit', 'icon-sm') + '<span>默写本条</span></a>');
      } else if (item.type === 'principle') {
        quickPracticeLinks.push('<a href="#/s/' + encodeURIComponent(sid) + '/session?scope=' + encodeURIComponent(item.chapter) + '&mode=short&id=' + encodeURIComponent(item.id) + '" class="btn-text is-active">' + icon('edit', 'icon-sm') + '<span>分步练习本题</span></a>');
      } else if (item.type === 'calc') {
        quickPracticeLinks.push('<a href="#/s/' + encodeURIComponent(sid) + '/session?scope=all&mode=calc&id=' + encodeURIComponent(item.id) + '" class="btn-text is-active">' + icon('calculator', 'icon-sm') + '<span>随机练题</span></a>');
      }
      if (item.id === 'p22' && S.manifest.hasCalc) {
        quickPracticeLinks.push('<a href="#/s/' + encodeURIComponent(sid) + '/session?scope=all&mode=calc&id=k07" class="btn-text is-active">' + icon('calculator', 'icon-sm') + '<span>练习纵跳高度计算</span></a>');
      } else if (item.id === 'p23' && S.manifest.hasCalc) {
        quickPracticeLinks.push('<a href="#/s/' + encodeURIComponent(sid) + '/session?scope=all&mode=calc&id=k08" class="btn-text is-active">' + icon('calculator', 'icon-sm') + '<span>练习分段位移计算</span></a>');
      } else if (item.id === 'p25' && S.manifest.hasCalc) {
        quickPracticeLinks.push('<a href="#/s/' + encodeURIComponent(sid) + '/session?scope=all&mode=calc&id=k11" class="btn-text is-active">' + icon('calculator', 'icon-sm') + '<span>练习百米单步指标计算</span></a>');
      }
      const quickPracticeHtml = quickPracticeLinks.join('');

      container.innerHTML =
        '<div class="view-enter">' +
          '<div class="detail-grid' + (hasDiagram ? '' : ' is-single') + '">' +
            '<div class="detail-text-col">' +
              '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap">' +
                '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
                  '<h1 class="t-page">' + esc(item.title || item.name) + '</h1>' +
                  (item.important ? '<span class="tag-important" title="' + esc(item.importantNote || '多份资料重复出现的高频重点') + '">高频重点</span>' : '') +
                '</div>' +
                (item.page ? '<span class="mono" style="font-size:14px;color:var(--text-3)">' + esc(item.page) + '</span>' : '') +
              '</div>' +
              '<p class="page-header-meta">' + esc(APP.util.typeLabel(item)) + (item.important && item.importantNote ? ' · ' + esc(item.importantNote) : '') + '</p>' +
              verifyHtml +
              bodyHtml +
              (quickPracticeHtml ? '<div class="detail-quick-practice">' + quickPracticeHtml + '</div>' : '') +
              disclosuresHtml +
            '</div>' +

            diagramColHtml +
          '</div>' +

          '<div class="detail-footer-nav">' +
            (prevItem
              ? '<a href="#/s/' + encodeURIComponent(sid) + '/i/' + encodeURIComponent(prevItem.id) + '" class="btn-text detail-nav-link">' + icon('chevronLeft', 'icon-sm') + '<span>上一条</span></a>'
              : '<span class="detail-nav-spacer"></span>') +

            '<div class="detail-footer-actions">' +
              '<button type="button" id="itemFavBtn" class="btn-text detail-action-btn' + (fav ? ' is-active' : '') + '" aria-pressed="' + fav + '" aria-label="' + (fav ? '已收藏' : '收藏') + '" title="' + (fav ? '已收藏' : '收藏') + '">' +
                icon(fav ? 'starFilled' : 'star', 'icon-sm') + '<span class="detail-action-label">' + (fav ? '已收藏' : '收藏') + '</span>' +
              '</button>' +
              '<button type="button" id="itemMasterBtn" class="btn-text detail-action-btn' + (mastered ? ' is-active' : '') + '" aria-pressed="' + mastered + '" aria-label="' + (mastered ? '已掌握' : '标记已掌握') + '" title="' + (mastered ? '已掌握' : '标记已掌握') + '">' +
                icon('check', 'icon-sm') + '<span class="detail-action-label">' + (mastered ? '已掌握' : '标记已掌握') + '</span>' +
              '</button>' +
            '</div>' +

            (nextItem
              ? '<a href="#/s/' + encodeURIComponent(sid) + '/i/' + encodeURIComponent(nextItem.id) + '" class="btn-text detail-nav-link"><span>下一条</span>' + icon('chevronRight', 'icon-sm') + '</a>'
              : '<span class="detail-nav-spacer"></span>') +
          '</div>' +
        '</div>';

      const favBtn = container.querySelector('#itemFavBtn');
      if (favBtn) {
        favBtn.addEventListener('click', () => {
          const added = APP.store.toggleFavorite(sid, item.id);
          APP.util.showToast(added ? '已加入收藏' : '已取消收藏');
          paint();
        });
      }

      const masterBtn = container.querySelector('#itemMasterBtn');
      if (masterBtn) {
        masterBtn.addEventListener('click', () => {
          const nowMastered = APP.store.toggleMastered(sid, item.id);
          APP.util.showToast(nowMastered ? '已标记为掌握' : '已取消掌握');
          paint();
        });
      }

      const doZoom = () => {
        if (item.img) APP.app.openSvgModal(sid, item.img, item.title || item.name, item.imgCaption);
      };
      const stage = container.querySelector('#detailDiagramStage');
      const zoomBtn = container.querySelector('#detailZoomBtn');
      if (stage) {
        stage.addEventListener('click', doZoom);
        stage.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doZoom(); }
        });
      }
      if (zoomBtn) zoomBtn.addEventListener('click', doZoom);
    }

    paint();
  };
})(typeof window !== 'undefined' ? window : globalThis);
