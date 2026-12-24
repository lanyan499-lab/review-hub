(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  BM.views.cards = function renderCards(container, params) {
    const isDaily = params.get('daily') === '1';
    const state = {
      scope: params.get('scope') || 'all',
      practiceAll: false,
      queue: [],
      index: 0,
      flipped: false,
      doneCount: 0,
      swipeHint: ''
    };

    function buildQueue() {
      state.queue = BM.srs.getDueList(state.scope, state.practiceAll);
      state.index = 0;
      state.flipped = false;
    }

    buildQueue();

    function currentCard() {
      return state.queue[state.index] || null;
    }

    function rate(q) {
      const card = currentCard();
      if (!card) return;
      const nextState = BM.srs.reviewCard(card.id, q);
      state.doneCount += 1;

      if (q === 0) {
        // 评“忘记”的卡片本轮稍后重新出现在队列末尾
        state.queue.push(card);
        BM.util.showToast('已标记忘记（10 分钟后再看，本轮稍后重练）');
      } else {
        BM.util.showToast('下次复习：' + BM.srs.formatInterval(nextState.interval));
      }

      state.index += 1;
      state.flipped = false;
      paint();
    }

    function toggleFlip() {
      if (!currentCard()) return;
      state.flipped = !state.flipped;
      const cardEl = container.querySelector('#flashcardEl');
      if (cardEl) {
        cardEl.classList.toggle('flipped', state.flipped);
      }
      const ratingEl = container.querySelector('#ratingPanel');
      if (ratingEl) {
        ratingEl.style.opacity = state.flipped ? '1' : '0.45';
      }
    }

    function onKeyDown(e) {
      const svgModal = document.getElementById('svgModal');
      if (svgModal && !svgModal.hidden) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!currentCard()) return;

      if (e.code === 'Space') {
        e.preventDefault();
        toggleFlip();
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        if (!state.flipped) {
          toggleFlip();
        } else {
          rate(Number(e.key) - 1);
        }
      }
    }

    document.addEventListener('keydown', onKeyDown);

    function bindSwipe(cardEl) {
      let startX = 0;
      let startY = 0;
      let dragging = false;

      cardEl.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        dragging = true;
      }, { passive: true });

      cardEl.addEventListener('touchend', (e) => {
        if (!dragging || !e.changedTouches.length) return;
        dragging = false;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) {
            rate(0); // 左滑 = 忘记
          } else {
            rate(2); // 右滑 = 想起
          }
        }
      }, { passive: true });
    }

    function paint() {
      const settings = BM.store.getSettings();
      const card = currentCard();
      const modules = BM.data.modules;
      const remaining = Math.max(0, state.queue.length - state.index);

      const dailyBanner = isDaily
        ? '<div class="exam-tip-bar" style="margin-bottom:14px">' +
            '<span><strong>今日复习 1/3：</strong>到期闪卡 → 5 道挖空 → 5 道选择</span>' +
            '<a href="#/cloze?daily=1" class="btn btn-sm btn-primary">进入下一步：5 道挖空 →</a>' +
          '</div>'
        : '';

      const controlsHtml =
        '<div class="filter-bar">' +
          '<button type="button" class="pill ' + (state.scope === 'all' ? 'active' : '') + '" data-scope="all">全部名词</button>' +
          '<button type="button" class="pill ' + (state.scope === 'fav' ? 'active' : '') + '" data-scope="fav">只看收藏</button>' +
          '<button type="button" class="pill ' + (state.scope === 'wrong' ? 'active' : '') + '" data-scope="wrong">只看错题</button>' +
          '<select id="cardModSelect" class="input-select" style="height:34px;font-size:0.84rem" aria-label="按模块筛选闪卡">' +
            '<option value="all">按模块筛选...</option>' +
            modules.map((m) =>
              '<option value="' + m.id + '"' + (state.scope === m.id ? ' selected' : '') + '>' + BM.util.escapeHtml(m.shortName) + '</option>'
            ).join('') +
          '</select>' +
          '<label style="display:inline-flex;align-items:center;gap:6px;margin-left:auto;font-size:0.86rem;cursor:pointer">' +
            '<input type="checkbox" id="cramModeToggle"' + (settings.cramMode ? ' checked' : '') + ' />' +
            '<span>考前突击模式（间隔上限 2 天）</span>' +
          '</label>' +
        '</div>';

      let bodyHtml = '';
      if (!card) {
        bodyHtml =
          '<div class="card empty-state">' +
            '<strong>🎉 当前范围的到期闪卡已全部复习完成！</strong>' +
            '<p style="margin-bottom:16px">本轮已完成 ' + state.doneCount + ' 次回忆评分，间隔重复时间已自动保存。</p>' +
            '<div class="btn-group" style="justify-content:center">' +
              '<button type="button" id="practiceAllBtn" class="btn btn-primary">提前加练全部卡片</button>' +
              (isDaily
                ? '<a href="#/cloze?daily=1" class="btn btn-accent">下一步：5 道挖空默写 →</a>'
                : '<a href="#/cloze" class="btn">去挖空默写</a>') +
              '<a href="#/" class="btn">返回首页</a>' +
            '</div>' +
          '</div>';
      } else {
        const mod = BM.util.getModule(card.module);
        const fav = BM.store.isFavorite(card.id);
        const srsInfo = BM.store.getSrsCard(card.id);
        const previews = BM.srs.previewRatings(card.id, settings.cramMode);
        const mnemonics = BM.data.getMnemonicsFor(card.id);

        bodyHtml =
          '<div style="display:flex;justify-content:space-between;align-items:center;max-width:660px;margin:0 auto 10px;font-size:0.86rem;color:var(--text-muted)">' +
            '<span>待复习队列：剩余 <strong class="tabular">' + remaining + '</strong> 张（已完成 ' + state.doneCount + ' 次）</span>' +
            '<span>' + (srsInfo ? '已复习 ' + srsInfo.reps + ' 次 · 难度系数 ' + srsInfo.ease : '新卡片') + '</span>' +
          '</div>' +

          '<div class="flashcard-stage">' +
            '<div id="flashcardEl" class="flashcard' + (state.flipped ? ' flipped' : '') + '" role="button" tabindex="0" aria-label="点击翻面查看完整定义">' +
              '<div class="flashcard-face flashcard-front">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
                  '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
                    '<span class="badge badge-module" style="background:' + mod.color + '">' + BM.util.escapeHtml(mod.shortName) + '</span>' +
                    (card.page ? '<span class="badge badge-page">' + BM.util.escapeHtml(card.page) + '</span>' : '') +
                    (card.flag === 'x' ? '<span class="badge badge-danger">⚠ 笔记标记存疑</span>' : '') +
                  '</div>' +
                  '<button type="button" class="btn btn-sm" id="cardFavBtn" aria-label="收藏该卡片">' + (fav ? '★ 已收藏' : '☆ 收藏') + '</button>' +
                '</div>' +

                '<div>' +
                  '<div class="flashcard-term">' + BM.util.escapeHtml(card.title) + '</div>' +
                  (card.img
                    ? '<div id="cardThumbZoom" class="flashcard-thumb zoomable" data-stop-flip role="button" tabindex="0" aria-label="点击放大查看力学原理图" title="点击放大图解">' +
                        BM.svgs.get(card.img, card.imgCaption) +
                        '<span class="zoom-hint-pill" aria-hidden="true">🔍 点击放大</span>' +
                      '</div>'
                    : '<div style="text-align:center;color:var(--text-muted);font-size:0.84rem;padding:24px 0">（无图 · 请在脑中默念完整原文定义）</div>') +
                '</div>' +

                '<div style="text-align:center;font-size:0.82rem;color:var(--text-muted)">点击卡片或按 <kbd>空格</kbd> 翻面 · 手机左滑=忘记 / 右滑=想起</div>' +
              '</div>' +

              '<div class="flashcard-face flashcard-back">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
                  '<strong>' + BM.util.escapeHtml(card.title) + '</strong>' +
                  '<div class="btn-group">' +
                    (card.img ? '<button type="button" id="cardBackZoomBtn" class="btn btn-sm btn-soft" data-stop-flip>🔍 放大图解</button>' : '') +
                    '<a href="#/item/' + card.id + '" class="btn btn-sm" data-stop-flip>查看图文详情 →</a>' +
                  '</div>' +
                '</div>' +

                '<div class="detail-def-box" style="margin:6px 0">' +
                  BM.util.highlightDef(card.def) +
                '</div>' +

                (mnemonics.length
                  ? '<div style="font-size:0.86rem;color:var(--primary);background:var(--primary-soft);padding:8px 10px;border-radius:8px">' +
                      '<span class="badge badge-supp" style="margin-right:6px">补充口诀</span>' +
                      BM.util.escapeHtml(mnemonics[0].text) +
                    '</div>'
                  : '') +

                '<div style="text-align:center;font-size:0.8rem;color:var(--text-muted)">按 <kbd>1</kbd> 忘记 / <kbd>2</kbd> 模糊 / <kbd>3</kbd> 想起 / <kbd>4</kbd> 秒答</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div id="ratingPanel" class="rating-grid" style="opacity:' + (state.flipped ? '1' : '0.55') + '">' +
            '<button type="button" class="rate-btn rate-0" data-rate="0"><strong>1 忘记</strong><small>' + previews[0] + '</small></button>' +
            '<button type="button" class="rate-btn rate-1" data-rate="1"><strong>2 模糊</strong><small>' + previews[1] + '</small></button>' +
            '<button type="button" class="rate-btn rate-2" data-rate="2"><strong>3 想起</strong><small>' + previews[2] + '</small></button>' +
            '<button type="button" class="rate-btn rate-3" data-rate="3"><strong>4 秒答</strong><small>' + previews[3] + '</small></button>' +
          '</div>';
      }

      container.innerHTML =
        '<div class="page-head">' +
          '<div>' +
            '<h1 class="page-title">闪卡背诵（SM-2 间隔重复）</h1>' +
            '<p class="page-sub">' + (BM.data.terms || []).length + ' 个名词解释逐字记忆 · 评分后自动排程并持久化保存</p>' +
          '</div>' +
        '</div>' +
        dailyBanner +
        controlsHtml +
        bodyHtml;

      container.querySelectorAll('[data-scope]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.scope = btn.getAttribute('data-scope');
          state.practiceAll = false;
          buildQueue();
          paint();
        });
      });

      const modSel = container.querySelector('#cardModSelect');
      if (modSel) {
        modSel.addEventListener('change', () => {
          state.scope = modSel.value;
          state.practiceAll = false;
          buildQueue();
          paint();
        });
      }

      const cramToggle = container.querySelector('#cramModeToggle');
      if (cramToggle) {
        cramToggle.addEventListener('change', () => {
          BM.store.updateSettings({ cramMode: cramToggle.checked });
          BM.util.showToast(cramToggle.checked ? '已开启考前模式（复习间隔上限 2 天）' : '已关闭考前模式');
          paint();
        });
      }

      const practiceAllBtn = container.querySelector('#practiceAllBtn');
      if (practiceAllBtn) {
        practiceAllBtn.addEventListener('click', () => {
          state.practiceAll = true;
          buildQueue();
          paint();
        });
      }

      const cardEl = container.querySelector('#flashcardEl');
      if (cardEl) {
        cardEl.addEventListener('click', (e) => {
          if (e.target.closest('#cardFavBtn') || e.target.closest('[data-stop-flip]')) return;
          toggleFlip();
        });
        cardEl.addEventListener('keydown', (e) => {
          if (e.target.closest('#cardFavBtn') || e.target.closest('[data-stop-flip]')) return;
          if (e.key === 'Enter') {
            e.preventDefault();
            toggleFlip();
          }
        });
        bindSwipe(cardEl);
      }

      const openCardZoom = (e) => {
        if (e) e.stopPropagation();
        if (card && card.img) {
          BM.app.openSvgModal(card.img, card.title, card.imgCaption);
        }
      };

      const thumbZoom = container.querySelector('#cardThumbZoom');
      if (thumbZoom && card && card.img) {
        thumbZoom.addEventListener('click', openCardZoom);
        thumbZoom.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openCardZoom(e);
          }
        });
      }

      const backZoomBtn = container.querySelector('#cardBackZoomBtn');
      if (backZoomBtn && card && card.img) {
        backZoomBtn.addEventListener('click', openCardZoom);
      }

      const favBtn = container.querySelector('#cardFavBtn');
      if (favBtn && card) {
        favBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const added = BM.store.toggleFavorite(card.id);
          BM.util.showToast(added ? '已收藏卡片' : '已取消收藏');
          paint();
        });
      }

      container.querySelectorAll('[data-rate]').forEach((btn) => {
        btn.addEventListener('click', () => {
          rate(Number(btn.getAttribute('data-rate')));
        });
      });
    }

    paint();

    return function cleanup() {
      document.removeEventListener('keydown', onKeyDown);
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
