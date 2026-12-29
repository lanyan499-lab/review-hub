(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.views = APP.views || {};

  APP.views.session = function renderSession(container, sid, S, params) {
    const esc = APP.util.escapeHtml;
    const icon = APP.icons.svg;
    const scope = params.get('scope') || 'all';
    const mode = params.get('mode') || 'plan';
    const initLevel = params.get('level') || 'medium';
    const focusId = params.get('id') || '';
    const gSetting = () => (Number(APP.store.getGlobalSettings().g) === 10 ? 10 : 9.8);
    const backHref = scope !== 'all' && S.chapterMap[scope]
      ? '#/s/' + encodeURIComponent(sid) + '/c/' + encodeURIComponent(scope)
      : '#/s/' + encodeURIComponent(sid);

    let activeTimer = null;
    function clearTimers() {
      if (activeTimer) {
        clearTimeout(activeTimer);
        clearInterval(activeTimer);
        activeTimer = null;
      }
    }

    // 统一会话统计
    const metrics = {
      startedAt: Date.now(),
      answered: 0,
      correct: 0
    };

    // 构建分段队列（每段可以是 cards / cram_cards / cram_skim / cloze / quiz / calc）
    const segments = buildSegments();
    let segIdx = 0;
    let showingTransition = false;
    let transitionInfo = null;
    let sessionDone = false;

    function filterScope(list) {
      if (scope === 'all') return list.slice();
      return list.filter((it) => (it.chapter || it.module) === scope);
    }

    function buildSegments() {
      const segs = [];

      if (mode === 'cram') {
        const pool = filterScope(APP.plan.getCramPool(sid, S));
        if (pool.length) segs.push({ kind: 'cram_cards', title: '极速闪卡', items: pool });
        if ((S.mnemonics || []).length || (S.formulas || []).length) {
          segs.push({ kind: 'cram_skim', title: '口诀与公式速览' });
        }
        const quickTest = APP.quiz.generateCramQuickTest(S);
        if (quickTest.questions.length) {
          segs.push({ kind: 'quiz', title: '15 分钟快测', paper: quickTest });
        }
        return segs;
      }

      if (mode === 'plan') {
        const daily = APP.plan.getDailySubjectPlan(sid, S);
        let due = filterScope(daily.dueCards || []);
        let fresh = filterScope(daily.newCards || []);
        let cloze = filterScope(daily.clozeItems || []);

        // 若尚未设置考试日期或当日无安排，回退为当前范围的到期闪卡 + 5 挖空 + 5 选择
        if (daily.status !== 'active' || (due.length === 0 && fresh.length === 0 && cloze.length === 0 && !daily.includeMock && daily.quizCount === 0)) {
          due = APP.srs.getDueList(sid, S, scope, false);
          if (due.length === 0) due = filterScope(S.terms).slice(0, 8);
          cloze = filterScope(S.terms).slice(0, 5);
          const qPaper = APP.quiz.generateScopeQuiz(S, scope, 5, gSetting());
          if (due.length) segs.push({ kind: 'cards', title: '到期闪卡', items: due });
          if (cloze.length) segs.push({ kind: 'cloze', title: '挖空默写', items: cloze, level: 'medium' });
          if (qPaper.questions.length) segs.push({ kind: 'quiz', title: '巩固小测', paper: qPaper });
          return segs;
        }

        if (daily.isCram) {
          const pool = filterScope(APP.plan.getCramPool(sid, S));
          if (pool.length) segs.push({ kind: 'cram_cards', title: '极速闪卡', items: pool });
          segs.push({ kind: 'cram_skim', title: '口诀与公式速览' });
          const qt = APP.quiz.generateCramQuickTest(S);
          if (qt.questions.length) segs.push({ kind: 'quiz', title: '15 分钟快测', paper: qt });
          return segs;
        }

        if (due.length) segs.push({ kind: 'cards', title: '到期闪卡', items: due });
        if (fresh.length) segs.push({ kind: 'cards', title: '今日新卡', items: fresh });
        if (cloze.length) segs.push({ kind: 'cloze', title: '挖空默写', items: cloze, level: 'medium' });
        if (daily.includeMock) {
          const mock = APP.quiz.generateMockPaper(S, gSetting());
          if (mock.questions.length) segs.push({ kind: 'quiz', title: '仿真卷', paper: mock });
        } else if (daily.quizCount > 0) {
          const qPaper = APP.quiz.generateScopeQuiz(S, scope, daily.quizCount, gSetting());
          if (qPaper.questions.length) segs.push({ kind: 'quiz', title: '章节小测', paper: qPaper });
        }
        return segs;
      }

      if (mode === 'cards') {
        let queue = APP.srs.getDueList(sid, S, scope, false);
        if (queue.length === 0) queue = APP.srs.getDueList(sid, S, scope, true);
        if (queue.length) segs.push({ kind: 'cards', title: '闪卡背诵', items: queue });
        return segs;
      }

      if (mode === 'cloze') {
        let items = filterScope(S.terms);
        if (focusId) {
          const idx = items.findIndex((t) => t.id === focusId);
          if (idx > 0) items = items.slice(idx).concat(items.slice(0, idx));
        }
        if (items.length) segs.push({ kind: 'cloze', title: '挖空默写', items, level: initLevel });
        return segs;
      }

      if (mode === 'mock') {
        const paper = APP.quiz.generateMockPaper(S, gSetting());
        if (paper.questions.length) segs.push({ kind: 'quiz', title: paper.name, paper });
        return segs;
      }

      if (mode === 'wrong') {
        const paper = APP.quiz.generateWrongPaper(sid, S, gSetting());
        if (paper.questions.length) segs.push({ kind: 'quiz', title: paper.name, paper });
        return segs;
      }

      if (mode === 'quiz') {
        const paper = APP.quiz.generateScopeQuiz(S, scope, 10, gSetting());
        if (paper.questions.length) segs.push({ kind: 'quiz', title: '小测验', paper });
        return segs;
      }

      if (mode === 'calc') {
        const list = filterScope(S.calc || []);
        if (list.length) segs.push({ kind: 'calc', title: '计算训练', templates: list, initialId: focusId || list[0].id });
        return segs;
      }

      if (mode === 'short') {
        let list = filterScope(S.principles || []);
        if (focusId && !list.some((p) => p.id === focusId)) {
          list = (S.principles || []).slice();
        }
        if (list.length) segs.push({ kind: 'short_drill', title: '简答分步练', items: list, initialId: focusId || list[0].id });
        return segs;
      }

      return segs;
    }

    // 当前段内部状态
    let segState = null;

    function initSegState(seg) {
      clearTimers();
      if (!seg) return null;
      if (seg.kind === 'cards' || seg.kind === 'cram_cards') {
        return {
          queue: seg.items.slice(),
          index: 0,
          flipped: false,
          requeuedIds: new Set(),
          done: 0,
          totalInitial: seg.items.length
        };
      }
      if (seg.kind === 'cram_skim') {
        return { revealedFormulas: new Set() };
      }
      if (seg.kind === 'cloze') {
        return {
          level: seg.level || 'medium',
          index: 0,
          submitted: false,
          result: null,
          userInputs: [],
          hardText: '',
          seed: 0
        };
      }
      if (seg.kind === 'quiz') {
        return {
          index: 0,
          answers: {}
        };
      }
      if (seg.kind === 'calc') {
        const selId = seg.templates.some((t) => t.id === seg.initialId) ? seg.initialId : seg.templates[0].id;
        return {
          selectedId: selId,
          useOriginal: true,
          problem: APP.calc.generateProblem(S, selId, { useOriginal: true, g: gSetting() }),
          userAnswer: '',
          graded: null,
          revealedSteps: 0
        };
      }
      if (seg.kind === 'short_drill') {
        const selIdx = Math.max(0, seg.items.findIndex((p) => p.id === seg.initialId));
        return {
          index: selIdx,
          userText: '',
          revealedSteps: 0,
          checked: new Set(),
          submitted: false,
          lastRatio: null
        };
      }
      return {};
    }

    if (segments.length > 0) {
      segState = initSegState(segments[0]);
    } else {
      sessionDone = true;
    }

    function finishSegment(completedLabel) {
      clearTimers();
      const nextIdx = segIdx + 1;
      if (nextIdx < segments.length) {
        showingTransition = true;
        transitionInfo = {
          doneText: completedLabel,
          nextTitle: segments[nextIdx].title,
          nextIdx
        };
        paint();
      } else {
        completeSession();
      }
    }

    function completeSession() {
      clearTimers();
      sessionDone = true;
      const today = APP.util.toDateStr(new Date());
      if (mode === 'plan' || mode === 'cram') {
        APP.store.updatePlanLog(sid, today, {
          done: metrics.answered,
          completed: true
        });
      }
      paint();
    }

    function currentProgressPct() {
      if (sessionDone) return 100;
      if (!segments.length) return 0;
      const seg = segments[segIdx];
      let subPct = 0;
      if (seg.kind === 'cards' || seg.kind === 'cram_cards') {
        subPct = segState.queue.length ? segState.index / segState.queue.length : 1;
      } else if (seg.kind === 'cloze') {
        subPct = seg.items.length ? segState.index / seg.items.length : 1;
      } else if (seg.kind === 'quiz') {
        subPct = seg.paper.questions.length ? segState.index / seg.paper.questions.length : 1;
      } else if (seg.kind === 'cram_skim' || seg.kind === 'calc') {
        subPct = 0.5;
      } else if (seg.kind === 'short_drill') {
        subPct = seg.items.length ? (segState.index + 1) / seg.items.length : 1;
      }
      return Math.round(((segIdx + subPct) / segments.length) * 100);
    }

    // 键盘快捷键（弹窗打开时暂停）
    function onKeyDown(e) {
      const svgModal = document.getElementById('svgModal');
      const searchModal = document.getElementById('searchModal');
      if ((svgModal && !svgModal.hidden) || (searchModal && !searchModal.hidden)) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (sessionDone || showingTransition || !segments[segIdx]) return;

      const seg = segments[segIdx];
      if (seg.kind === 'cards') {
        if (e.code === 'Space') {
          e.preventDefault();
          flipCurrentCard();
        } else if (['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          if (!segState.flipped) flipCurrentCard();
          else rateFlashcard(Number(e.key) - 1);
        }
      } else if (seg.kind === 'cram_cards') {
        if (e.code === 'Space') {
          e.preventDefault();
          flipCurrentCard();
        } else if (e.key === '1') {
          e.preventDefault();
          rateCramCard(false);
        } else if (e.key === '2') {
          e.preventDefault();
          rateCramCard(true);
        }
      }
    }
    document.addEventListener('keydown', onKeyDown);

    function flipCurrentCard() {
      clearTimers();
      segState.flipped = !segState.flipped;
      const el = container.querySelector('#sessionFlashcard');
      if (el) el.classList.toggle('flipped', segState.flipped);
      const panel = container.querySelector('#sessionRatingRow');
      if (panel) panel.style.opacity = segState.flipped ? '1' : '0.45';
    }

    function rateFlashcard(q) {
      const card = segState.queue[segState.index];
      if (!card) return;
      const next = APP.srs.reviewCard(sid, card.id, q, S);
      metrics.answered += 1;
      if (q >= 2) metrics.correct += 1;
      segState.done += 1;
      if (q === 0) {
        segState.queue.push(card);
        APP.util.showToast('10 分钟后再看，本轮稍后重练');
      } else {
        APP.util.showToast('下次复习：' + APP.srs.formatInterval(next.interval));
      }
      segState.index += 1;
      segState.flipped = false;
      if (segState.index >= segState.queue.length) {
        finishSegment(segments[segIdx].title + '完成 ' + segState.totalInitial + '/' + segState.totalInitial);
      } else {
        paint();
      }
    }

    function rateCramCard(remembered) {
      clearTimers();
      const card = segState.queue[segState.index];
      if (!card) return;
      APP.srs.reviewCard(sid, card.id, remembered ? 2 : 0, S, { cramActive: true });
      metrics.answered += 1;
      if (remembered) {
        metrics.correct += 1;
      } else if (!segState.requeuedIds.has(card.id)) {
        // 不记得的卡在队尾再出现一次
        segState.requeuedIds.add(card.id);
        segState.queue.push(card);
      }
      segState.index += 1;
      segState.flipped = false;
      if (segState.index >= segState.queue.length) {
        finishSegment('极速闪卡完成 ' + segState.totalInitial + ' 张');
      } else {
        paint();
      }
    }

    // ---------- 渲染顶条 ----------
    function topChromeHtml(label) {
      return (
        '<div class="session-top">' +
          '<div style="flex:1">' + APP.ui.ProgressBar(currentProgressPct()) + '</div>' +
          '<span style="font-size:13px;color:var(--text-3);white-space:nowrap">' + esc(label || '') + '</span>' +
          '<a href="' + esc(backHref) + '" class="icon-btn" aria-label="退出复习会话" title="退出">' + icon('close') + '</a>' +
        '</div>'
      );
    }

    // ---------- 渲染结束页（只保留 3 项数据：用时、正确率、明日预计时长 + 返回科目） ----------
    function paintSummary() {
      const elapsedSec = Math.max(1, Math.round((Date.now() - metrics.startedAt) / 1000));
      const acc = metrics.answered > 0 ? Math.round((metrics.correct / metrics.answered) * 100) + '%' : '—';
      const tomorrow = APP.util.addDays(APP.util.toDateStr(new Date()), 1);
      const tomorrowPlan = APP.plan.getDailySubjectPlan(sid, S, { today: tomorrow });
      const tomorrowText = tomorrowPlan.estimatedSeconds > 0
        ? APP.util.formatMinutes(tomorrowPlan.estimatedSeconds)
        : '自由复习';

      container.innerHTML =
        '<div class="session-stage view-enter">' +
          topChromeHtml('已完成') +
          '<div class="session-card" style="text-align:center;padding:32px 24px">' +
            '<h1 class="t-page">' + (segments.length ? '本轮复习完成' : '当前范围暂无可练题目') + '</h1>' +
            '<p class="page-header-meta" style="justify-content:center">' + esc(S.manifest.name) + '</p>' +
            '<div class="summary-metrics">' +
              '<div class="summary-metric"><div class="summary-metric-val tabular">' + esc(APP.util.formatDuration(elapsedSec)) + '</div><div class="summary-metric-label">本次用时</div></div>' +
              '<div class="summary-metric"><div class="summary-metric-val tabular">' + acc + '</div><div class="summary-metric-label">正确率</div></div>' +
              '<div class="summary-metric"><div class="summary-metric-val tabular">' + esc(tomorrowText) + '</div><div class="summary-metric-label">明日预计时长</div></div>' +
            '</div>' +
            '<a href="#/s/' + encodeURIComponent(sid) + '" class="btn-primary">返回科目</a>' +
          '</div>' +
        '</div>';
    }

    // ---------- 渲染段间过渡卡 ----------
    function paintTransition() {
      container.innerHTML =
        '<div class="session-stage view-enter">' +
          topChromeHtml('下一项') +
          '<div class="session-card" style="text-align:center;padding:36px 24px">' +
            '<p style="font-size:15px;color:var(--text-2);margin-bottom:8px">' + esc(transitionInfo.doneText) + '</p>' +
            '<h1 class="t-page" style="margin-bottom:24px">下一项：' + esc(transitionInfo.nextTitle) + '</h1>' +
            '<button type="button" id="nextSegBtn" class="btn-primary">继续</button>' +
          '</div>' +
        '</div>';

      container.querySelector('#nextSegBtn').addEventListener('click', () => {
        segIdx = transitionInfo.nextIdx;
        showingTransition = false;
        transitionInfo = null;
        segState = initSegState(segments[segIdx]);
        paint();
      });
    }

    // ---------- 渲染闪卡 / 极速闪卡 ----------
    function paintCards(isCramSpeed) {
      const card = segState.queue[segState.index];
      if (!card) {
        finishSegment(segments[segIdx].title + '完成');
        return;
      }

      const fav = APP.store.isFavorite(sid, card.id);
      const svgHtml = card.img ? S.getSvg(card.img) : '';
      const previews = APP.srs.previewRatings(sid, card.id, S);
      const mnemonics = S.getMnemonicsFor(card.id);
      const label = (segState.index + 1) + ' / ' + segState.queue.length;

      const ratingHtml = isCramSpeed
        ? '<div id="sessionRatingRow" class="rating-row two-col" style="opacity:' + (segState.flipped ? '1' : '0.45') + '">' +
            '<button type="button" class="rate-btn" data-cram-rate="0"><strong>不记得</strong><small>1 · 队尾再看一次</small></button>' +
            '<button type="button" class="rate-btn rate-primary" data-cram-rate="1"><strong>记得</strong><small>2 · 12 小时内巩固</small></button>' +
          '</div>'
        : '<div id="sessionRatingRow" class="rating-row" style="opacity:' + (segState.flipped ? '1' : '0.45') + '">' +
            '<button type="button" class="rate-btn" data-rate="0"><strong>1 忘记</strong><small>' + previews[0] + '</small></button>' +
            '<button type="button" class="rate-btn" data-rate="1"><strong>2 模糊</strong><small>' + previews[1] + '</small></button>' +
            '<button type="button" class="rate-btn" data-rate="2"><strong>3 想起</strong><small>' + previews[2] + '</small></button>' +
            '<button type="button" class="rate-btn rate-primary" data-rate="3"><strong>4 秒答</strong><small>' + previews[3] + '</small></button>' +
          '</div>';

      container.innerHTML =
        '<div class="session-stage view-enter">' +
          topChromeHtml(segments[segIdx].title + ' · ' + label) +
          '<div class="flashcard-wrap">' +
            '<div id="sessionFlashcard" class="flashcard' + (segState.flipped ? ' flipped' : '') + '" role="button" tabindex="0" aria-label="点击翻面查看定义">' +
              '<div class="flashcard-face">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
                  '<span class="mono" style="font-size:13px;color:var(--text-3)">' + esc(card.page || '') + '</span>' +
                  '<button type="button" id="cardFavBtn" class="icon-btn" data-stop-flip aria-label="' + (fav ? '取消收藏' : '收藏') + '">' + icon(fav ? 'starFilled' : 'star', 'icon-sm') + '</button>' +
                '</div>' +

                '<div>' +
                  '<div class="flashcard-term">' + esc(card.title) + '</div>' +
                  (svgHtml
                    ? '<div id="cardThumbZoom" class="flashcard-thumb" data-stop-flip role="button" tabindex="0" aria-label="点击放大图解">' +
                        svgHtml +
                        '<span class="zoom-hint-pill" aria-hidden="true">' + icon('zoomIn', 'icon-sm') + '<span>点击放大</span></span>' +
                      '</div>'
                    : '<p style="text-align:center;color:var(--text-3);font-size:14px;margin-top:24px">无图 · 默念原文定义</p>') +
                '</div>' +

                '<div id="cardFrontHint" style="text-align:center;font-size:13px;color:var(--text-3)">' +
                  (isCramSpeed ? '3 秒后自动翻面 · 点击立即翻面' : '点击卡片或按空格翻面 · 手机左滑忘记 / 右滑想起') +
                '</div>' +
              '</div>' +

              '<div class="flashcard-face flashcard-back">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
                  '<strong>' + esc(card.title) + '</strong>' +
                  '<div style="display:flex;align-items:center;gap:4px">' +
                    (svgHtml ? '<button type="button" id="cardBackZoomBtn" class="btn-text" data-stop-flip>' + icon('zoomIn', 'icon-sm') + '<span>放大图解</span></button>' : '') +
                    '<a href="#/s/' + encodeURIComponent(sid) + '/i/' + encodeURIComponent(card.id) + '" class="btn-text" data-stop-flip>详情</a>' +
                  '</div>' +
                '</div>' +

                '<div class="detail-def" style="margin-top:4px;font-size:17px">' + APP.util.highlightDef(card.def) + '</div>' +

                (mnemonics.length
                  ? '<p style="font-size:14px;color:var(--text-2);border-top:1px solid var(--line);padding-top:10px">口诀（补充）：' + esc(mnemonics[0].text) + '</p>'
                  : '') +

                '<div style="text-align:center;font-size:13px;color:var(--text-3)">' +
                  (isCramSpeed ? '选择“不记得”或“记得”继续' : '按 1 忘记 / 2 模糊 / 3 想起 / 4 秒答') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          ratingHtml +
        '</div>';

      const cardEl = container.querySelector('#sessionFlashcard');
      cardEl.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-flip]')) return;
        flipCurrentCard();
      });
      cardEl.addEventListener('keydown', (e) => {
        if (e.target.closest('[data-stop-flip]')) return;
        if (e.key === 'Enter') { e.preventDefault(); flipCurrentCard(); }
      });

      // 触摸滑动手势
      let sx = 0; let sy = 0;
      cardEl.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
      }, { passive: true });
      cardEl.addEventListener('touchend', (e) => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = Math.abs(e.changedTouches[0].clientY - sy);
        if (Math.abs(dx) > 65 && Math.abs(dx) > dy * 1.4) {
          if (isCramSpeed) rateCramCard(dx > 0);
          else rateFlashcard(dx < 0 ? 0 : 2);
        }
      }, { passive: true });

      const openZoom = (e) => {
        if (e) e.stopPropagation();
        clearTimers();
        APP.app.openSvgModal(sid, card.img, card.title, card.imgCaption);
      };
      const thumbZoom = container.querySelector('#cardThumbZoom');
      if (thumbZoom) {
        thumbZoom.addEventListener('click', openZoom);
        thumbZoom.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openZoom(e); }
        });
      }
      const backZoom = container.querySelector('#cardBackZoomBtn');
      if (backZoom) backZoom.addEventListener('click', openZoom);

      const favBtn = container.querySelector('#cardFavBtn');
      if (favBtn) {
        favBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const added = APP.store.toggleFavorite(sid, card.id);
          APP.util.showToast(added ? '已收藏' : '已取消收藏');
          paint();
        });
      }

      container.querySelectorAll('[data-rate]').forEach((b) => {
        b.addEventListener('click', () => rateFlashcard(Number(b.getAttribute('data-rate'))));
      });
      container.querySelectorAll('[data-cram-rate]').forEach((b) => {
        b.addEventListener('click', () => rateCramCard(b.getAttribute('data-cram-rate') === '1'));
      });

      // 极速闪卡：正面显示 3 秒后自动翻面
      if (isCramSpeed && !segState.flipped) {
        clearTimers();
        let left = 3;
        activeTimer = setInterval(() => {
          left -= 1;
          const hint = container.querySelector('#cardFrontHint');
          if (left > 0) {
            if (hint) hint.textContent = left + ' 秒后自动翻面 · 点击立即翻面';
          } else {
            clearTimers();
            if (!segState.flipped) flipCurrentCard();
          }
        }, 1000);
      }
    }

    // ---------- 渲染突击：口诀与公式速览 ----------
    function paintCramSkim() {
      const mnemonics = S.mnemonics || [];
      const formulas = S.formulas || [];

      container.innerHTML =
        '<div class="session-stage view-enter">' +
          topChromeHtml('口诀与公式速览') +
          '<div class="session-card">' +
            '<h1 class="t-page" style="margin-bottom:8px">口诀与公式速览</h1>' +
            '<p class="page-header-meta" style="margin-bottom:24px">公式右侧默认遮盖，点击逐条自测</p>' +

            (mnemonics.length
              ? '<h2 class="t-section" style="margin-bottom:10px">记忆口诀（补充）</h2>' +
                '<div class="list-group" style="margin-bottom:28px">' +
                  mnemonics.map((m) => APP.ui.ListRow({ title: m.topic || '口诀', subtitle: m.text, chevron: false })).join('') +
                '</div>'
              : '') +

            (formulas.length
              ? '<h2 class="t-section" style="margin-bottom:10px">核心公式（点击揭示右侧）</h2>' +
                '<div class="list-group" style="margin-bottom:28px">' +
                  formulas.map((f) => {
                    const shown = segState.revealedFormulas.has(f.id);
                    const math = shown
                      ? APP.util.renderLatex(f.latex, f.plain, false)
                      : APP.util.renderLatex((f.lhsLatex || '') + ' =', (f.plainLhs || '') + ' =', false) +
                        '<span class="formula-mask">点击揭示</span>';
                    return (
                      '<button type="button" class="list-row clickable" data-skim-formula="' + esc(f.id) + '">' +
                        '<div class="list-row-main"><span class="list-row-title">' + esc(f.name) + '</span></div>' +
                        '<div class="list-row-right">' + math + '</div>' +
                      '</button>'
                    );
                  }).join('') +
                '</div>'
              : '') +

            '<button type="button" id="finishSkimBtn" class="btn-primary" style="width:100%">速览完成，进入下一步</button>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-skim-formula]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fid = btn.getAttribute('data-skim-formula');
          if (segState.revealedFormulas.has(fid)) segState.revealedFormulas.delete(fid);
          else segState.revealedFormulas.add(fid);
          paint();
        });
      });

      container.querySelector('#finishSkimBtn').addEventListener('click', () => {
        finishSegment('口诀与公式速览完成');
      });
    }

    // ---------- 渲染三档挖空默写 ----------
    function paintCloze() {
      const seg = segments[segIdx];
      const term = seg.items[segState.index];
      if (!term) {
        finishSegment('挖空默写完成 ' + seg.items.length + '/' + seg.items.length);
        return;
      }

      const clozeObj = APP.cloze.generateCloze(term, segState.level, segState.seed);
      let workHtml = '';

      if (segState.level === 'hard') {
        workHtml =
          '<textarea id="clozeHardTa" class="text-area" placeholder="整段默写“' + esc(term.title) + '”的原文定义..."' + (segState.submitted ? ' readonly' : '') + '>' +
            esc(segState.hardText) +
          '</textarea>';
        if (segState.submitted && segState.result) {
          const d = segState.result;
          workHtml +=
            '<div style="margin-top:16px">' +
              '<p style="font-size:14px;color:var(--text-2);margin-bottom:8px">相似度 <strong class="tabular">' + d.similarity + '%</strong>（正确 ' + d.matched + ' · 漏字 ' + d.missed + ' · 多字 ' + d.extra + '）</p>' +
              '<div class="diff-box">' +
                d.tokens.map((tk) => '<span class="diff-' + tk.type + '">' + esc(tk.text) + '</span>').join('') +
              '</div>' +
              '<div class="detail-def" style="margin-top:12px;font-size:15px;color:var(--text-2)">原文：' + APP.util.highlightDef(term.def) + '</div>' +
            '</div>';
        }
      } else {
        workHtml =
          '<div class="cloze-box">' +
            clozeObj.parts.map((part) => {
              if (part.type === 'input') {
                const b = part.blank;
                const val = segState.userInputs[b.id] || '';
                let cls = 'cloze-input';
                if (segState.submitted && segState.result) {
                  cls += segState.result.results[b.id].correct ? ' is-correct' : ' is-wrong';
                }
                const w = Math.max(6, Math.min(16, b.answer.length * 2 + 2));
                return '<input type="text" class="' + cls + '" data-blank-id="' + b.id + '" style="width:' + w + 'ch" placeholder="' + esc(b.hint || '填写') + '" value="' + esc(val) + '"' + (segState.submitted ? ' readonly' : '') + ' />';
              }
              return part.isKeyword ? '<strong class="kw">' + esc(part.text) + '</strong>' : esc(part.text);
            }).join('') +
          '</div>';
        if (segState.submitted && segState.result) {
          const r = segState.result;
          workHtml +=
            '<div style="margin-top:14px;font-size:15px">' +
              '<p style="font-weight:600;color:' + (r.allCorrect ? 'var(--ok)' : 'var(--danger)') + '">' +
                (r.allCorrect ? '全部答对' : '命中 ' + r.correctCount + ' / ' + r.total + ' 空') +
              '</p>' +
              '<p style="margin-top:6px;color:var(--text-2)">' + APP.util.highlightDef(term.def) + '</p>' +
            '</div>';
        }
      }

      container.innerHTML =
        '<div class="session-stage view-enter">' +
          topChromeHtml('挖空默写 · ' + (segState.index + 1) + '/' + seg.items.length) +
          '<div class="session-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px">' +
              '<div><h1 class="t-page" style="font-size:22px">' + esc(term.title) + '</h1><span class="mono" style="font-size:13px;color:var(--text-3)">' + esc(term.page || '') + '</span></div>' +
              APP.ui.Segmented([
                { value: 'easy', label: '易' },
                { value: 'medium', label: '中' },
                { value: 'hard', label: '难' }
              ], segState.level, 'data-cloze-level') +
            '</div>' +

            workHtml +

            '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:20px">' +
              '<button type="button" id="clozeSkipBtn" class="btn-text">跳过</button>' +
              (!segState.submitted
                ? '<button type="button" id="clozeSubmitBtn" class="btn-primary">提交判分</button>'
                : '<button type="button" id="clozeNextBtn" class="btn-primary">' + (segState.index < seg.items.length - 1 ? '下一题' : '完成本段') + '</button>') +
            '</div>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-cloze-level]').forEach((b) => {
        b.addEventListener('click', () => {
          segState.level = b.getAttribute('data-cloze-level');
          segState.submitted = false;
          segState.result = null;
          segState.userInputs = [];
          segState.hardText = '';
          segState.seed += 1;
          paint();
        });
      });

      const doSubmit = () => {
        const wKey = 'cloze_' + term.id;
        metrics.answered += 1;
        if (segState.level === 'hard') {
          const ta = container.querySelector('#clozeHardTa');
          segState.hardText = ta ? ta.value : '';
          segState.result = APP.cloze.diffCharacters(clozeObj.plainExpected, segState.hardText);
          segState.submitted = true;
          if (segState.result.similarity >= 90) {
            metrics.correct += 1;
            APP.store.recordCorrectForWrong(sid, wKey);
          } else {
            APP.store.addWrong(sid, { key: wKey, refId: term.id, kind: 'cloze', title: term.title, chapter: term.chapter, prompt: '默写：' + term.title, answerText: clozeObj.plainExpected });
          }
        } else {
          segState.userInputs = Array.from(container.querySelectorAll('.cloze-input')).map((el) => el.value);
          segState.result = APP.cloze.gradeBlanks(clozeObj, segState.userInputs);
          segState.submitted = true;
          if (segState.result.allCorrect) {
            metrics.correct += 1;
            APP.store.recordCorrectForWrong(sid, wKey);
          } else {
            APP.store.addWrong(sid, { key: wKey, refId: term.id, kind: 'cloze', title: term.title, chapter: term.chapter, prompt: '挖空：' + term.title, answerText: clozeObj.plainExpected });
          }
        }
        paint();
      };

      const subBtn = container.querySelector('#clozeSubmitBtn');
      if (subBtn) subBtn.addEventListener('click', doSubmit);

      container.querySelectorAll('.cloze-input').forEach((inp, idx, arr) => {
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (idx < arr.length - 1) arr[idx + 1].focus();
            else doSubmit();
          }
        });
      });

      const advance = () => {
        segState.index += 1;
        segState.submitted = false;
        segState.result = null;
        segState.userInputs = [];
        segState.hardText = '';
        segState.seed += 1;
        if (segState.index >= seg.items.length) finishSegment('挖空默写完成 ' + seg.items.length + '/' + seg.items.length);
        else paint();
      };
      const nextBtn = container.querySelector('#clozeNextBtn');
      if (nextBtn) nextBtn.addEventListener('click', advance);
      const skipBtn = container.querySelector('#clozeSkipBtn');
      if (skipBtn) skipBtn.addEventListener('click', advance);

      if (!segState.submitted) {
        const first = container.querySelector('.cloze-input, #clozeHardTa');
        if (first) first.focus();
      }
    }

    // ---------- 渲染测验 / 仿真卷 / 错题专项 ----------
    function paintQuiz() {
      const seg = segments[segIdx];
      const qs = seg.paper.questions;
      const q = qs[segState.index];
      if (!q) {
        finishSegment(seg.title + '完成');
        return;
      }

      const rec = segState.answers[q.id] || null;
      const kindMap = { term: '名词解释', choice: '单选题', tf: '判断题', fill: '填空题', short: '简答自评', calc: '计算题' };

      const record = (ok, score, ansText, extra) => {
        segState.answers[q.id] = Object.assign({ submitted: true, correct: ok, score, ansText }, extra || {});
        metrics.answered += 1;
        if (ok) metrics.correct += 1;
        const wKey = q.wrongKey || q.id;
        if (ok) APP.store.recordCorrectForWrong(sid, wKey);
        else APP.store.addWrong(sid, { key: wKey, refId: q.refId || q.id, kind: q.kind === 'term' ? 'cloze' : q.kind, title: q.title || q.stem.slice(0, 20), chapter: q.chapter || '', prompt: q.stem, answerText: ansText });
      };

      let qBody = '';
      if (q.kind === 'choice') {
        const letters = ['A', 'B', 'C', 'D'];
        qBody =
          q.options.map((opt, idx) => {
            let cls = 'quiz-option';
            if (rec) {
              if (idx === q.answer) cls += ' correct';
              else if (idx === rec.chosen) cls += ' wrong';
            }
            return '<button type="button" class="' + cls + '" data-qchoice="' + idx + '"' + (rec ? ' disabled' : '') + '><strong>' + letters[idx] + '.</strong><span>' + esc(opt) + '</span></button>';
          }).join('') +
          (rec ? '<p style="margin-top:12px;font-size:14px;color:var(--text-2)">' + esc(q.explain) + '</p>' : '');
      } else if (q.kind === 'tf') {
        qBody =
          '<div style="display:flex;gap:10px">' +
            [true, false].map((v) => {
              let border = '';
              if (rec && v === q.answer) border = 'border-color:var(--ok);color:var(--ok)';
              else if (rec && v === rec.chosen) border = 'border-color:var(--danger);color:var(--danger)';
              return '<button type="button" class="btn-outline" style="flex:1;' + border + '" data-qtf="' + v + '"' + (rec ? ' disabled' : '') + '>' + (v ? '正确' : '错误') + '</button>';
            }).join('') +
          '</div>' +
          (rec ? '<p style="margin-top:12px;font-size:14px;color:var(--text-2)">' + esc(q.explain) + '</p>' : '');
      } else if (q.kind === 'fill') {
        const vals = (rec && rec.inputs) || [];
        qBody =
          '<div style="display:flex;flex-direction:column;gap:10px">' +
            q.blanks.map((_, i) => '<input type="text" class="text-input" data-qfill="' + i + '" placeholder="第 ' + (i + 1) + ' 空" value="' + esc(vals[i] || '') + '"' + (rec ? ' readonly' : '') + ' />').join('') +
            (!rec ? '<div><button type="button" id="qFillSub" class="btn-primary">提交填空</button></div>' : '<p style="font-size:14px;color:var(--text-2)">参考答案：' + esc(q.blanks.join(' / ')) + ' · ' + esc(q.explain) + '</p>') +
          '</div>';
      } else if (q.kind === 'short') {
        const stage = rec ? (rec.submitted ? 'done' : 'check') : 'write';
        qBody =
          '<textarea id="qShortTa" class="text-area" placeholder="输入简答要点..."' + (stage !== 'write' ? ' readonly' : '') + '>' + esc((rec && rec.userText) || '') + '</textarea>' +
          (stage === 'write' ? '<div style="margin-top:12px"><button type="button" id="qShortReveal" class="btn-primary">对照要点自评</button></div>' : '') +
          (stage === 'check'
            ? '<div class="list-group" style="margin-top:14px">' +
                q.points.map((pt, i) => '<label class="checklist-row"><input type="checkbox" class="q-short-cb" data-i="' + i + '" /><span>' + esc(pt) + '</span></label>').join('') +
              '</div><div style="margin-top:12px"><button type="button" id="qShortConfirm" class="btn-primary">确认自评</button></div>'
            : '') +
          (stage === 'done'
            ? '<p style="margin-top:12px;font-size:14px;color:var(--text-2)">命中 ' + rec.hitCount + ' / ' + q.points.length + ' 条要点（' + Math.round(rec.score * 100) + '%）</p>'
            : '');
      } else if (q.kind === 'term') {
        qBody =
          '<textarea id="qTermTa" class="text-area" placeholder="完整默写定义..."' + (rec ? ' readonly' : '') + '>' + esc((rec && rec.userText) || '') + '</textarea>' +
          (!rec ? '<div style="margin-top:12px"><button type="button" id="qTermSub" class="btn-primary">提交逐字比对</button></div>' : '') +
          (rec && rec.diff
            ? '<div style="margin-top:12px">' +
                '<p style="font-size:14px;color:var(--text-2);margin-bottom:6px">相似度 ' + rec.diff.similarity + '%</p>' +
                '<div class="diff-box">' + rec.diff.tokens.map((tk) => '<span class="diff-' + tk.type + '">' + esc(tk.text) + '</span>').join('') + '</div>' +
                '<p style="margin-top:8px;font-size:14px;color:var(--text-2)">原文：' + APP.util.highlightDef(q.defRaw) + '</p>' +
              '</div>'
            : '');
      } else if (q.kind === 'calc') {
        const prob = q.problem;
        qBody =
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
            '<input id="qCalcInp" type="text" class="text-input tabular" style="width:160px" placeholder="输入数值" value="' + esc((rec && rec.raw) || '') + '"' + (rec ? ' readonly' : '') + ' />' +
            '<span class="mono">' + esc(prob.unit) + '</span>' +
            (!rec ? '<button type="button" id="qCalcSub" class="btn-primary">提交</button>' : '') +
          '</div>' +
          (rec
            ? '<div style="margin-top:12px">' +
                '<p style="font-weight:600;color:' + (rec.correct ? 'var(--ok)' : 'var(--danger)') + '">' + (rec.correct ? '回答正确' : '标准答案：' + esc(prob.displayAnswer)) + '</p>' +
                prob.steps.map((st) => '<div class="calc-step"><strong>' + esc(st.label) + '：</strong>' + (st.latex ? APP.util.renderLatex(st.latex, st.plain, false) : esc(st.text)) + '</div>').join('') +
              '</div>'
            : '');
      }

      const isLast = segState.index >= qs.length - 1;
      const doneThis = Boolean(rec && rec.submitted);

      container.innerHTML =
        '<div class="session-stage view-enter">' +
          topChromeHtml(seg.title + ' · ' + (segState.index + 1) + '/' + qs.length) +
          '<div class="session-card">' +
            '<p style="font-size:13px;color:var(--text-3);margin-bottom:8px">' + esc(kindMap[q.kind] || '') + '</p>' +
            '<div class="detail-def" style="margin-top:0;margin-bottom:20px;font-size:16px;white-space:pre-line">' + esc(q.stem) + '</div>' +
            (q.table ? '<div style="margin-bottom:16px">' + APP.ui.renderItemTable(q.table) + '</div>' : '') +
            qBody +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;padding-top:16px;border-top:1px solid var(--line)">' +
              '<button type="button" id="qPrevBtn" class="btn-text"' + (segState.index === 0 ? ' disabled' : '') + '>上一题</button>' +
              '<button type="button" id="qNextBtn" class="' + (doneThis ? 'btn-primary' : 'btn-text') + '">' + (isLast ? '完成测验' : (doneThis ? '下一题' : '跳过')) + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-qchoice]').forEach((b) => {
        b.addEventListener('click', () => {
          const c = Number(b.getAttribute('data-qchoice'));
          record(c === q.answer, c === q.answer ? 1 : 0, q.options[q.answer], { chosen: c });
          paint();
        });
      });
      container.querySelectorAll('[data-qtf]').forEach((b) => {
        b.addEventListener('click', () => {
          const c = b.getAttribute('data-qtf') === 'true';
          record(c === q.answer, c === q.answer ? 1 : 0, q.answer ? '正确' : '错误', { chosen: c });
          paint();
        });
      });
      const fillBtn = container.querySelector('#qFillSub');
      if (fillBtn) {
        fillBtn.addEventListener('click', () => {
          const inputs = Array.from(container.querySelectorAll('[data-qfill]')).map((el) => el.value);
          const g = APP.quiz.gradeFill(q, inputs);
          record(g.correct, g.ratio, q.blanks.join(' / '), { inputs });
          paint();
        });
      }
      const revBtn = container.querySelector('#qShortReveal');
      if (revBtn) {
        revBtn.addEventListener('click', () => {
          const ta = container.querySelector('#qShortTa');
          segState.answers[q.id] = { submitted: false, userText: ta ? ta.value : '' };
          paint();
        });
      }
      const confBtn = container.querySelector('#qShortConfirm');
      if (confBtn) {
        confBtn.addEventListener('click', () => {
          const hit = Array.from(container.querySelectorAll('.q-short-cb')).filter((c) => c.checked).length;
          const ratio = q.points.length ? hit / q.points.length : 1;
          record(ratio >= 0.8, ratio, q.points.join('；'), { userText: (segState.answers[q.id] && segState.answers[q.id].userText) || '', hitCount: hit });
          paint();
        });
      }
      const termBtn = container.querySelector('#qTermSub');
      if (termBtn) {
        termBtn.addEventListener('click', () => {
          const ta = container.querySelector('#qTermTa');
          const txt = ta ? ta.value : '';
          const diff = APP.cloze.diffCharacters(q.expectedPlain, txt);
          record(diff.similarity >= 85, diff.similarity / 100, q.expectedPlain, { userText: txt, diff });
          paint();
        });
      }
      const calcBtn = container.querySelector('#qCalcSub');
      if (calcBtn) {
        calcBtn.addEventListener('click', () => {
          const inp = container.querySelector('#qCalcInp');
          const raw = inp ? inp.value : '';
          const r = APP.calc.gradeNumeric(raw, q.problem.answer);
          record(r.valid && r.correct, r.valid && r.correct ? 1 : 0, q.problem.displayAnswer, { raw });
          paint();
        });
      }

      container.querySelector('#qPrevBtn').addEventListener('click', () => {
        if (segState.index > 0) { segState.index -= 1; paint(); }
      });
      container.querySelector('#qNextBtn').addEventListener('click', () => {
        if (!isLast) {
          segState.index += 1;
          paint();
        } else {
          // 保存测验历史
          const scoreSum = qs.reduce((s, item) => s + ((segState.answers[item.id] && segState.answers[item.id].score) || 0), 0);
          APP.store.addQuizHistory(sid, {
            mode: seg.paper.mode,
            name: seg.title,
            score: Number(scoreSum.toFixed(1)),
            total: qs.length,
            durationSec: Math.round((Date.now() - metrics.startedAt) / 1000)
          });
          finishSegment(seg.title + '完成（得分 ' + scoreSum.toFixed(1) + '/' + qs.length + '）');
        }
      });
    }

    // ---------- 渲染计算训练 ----------
    function paintCalc() {
      const seg = segments[segIdx];
      const g = gSetting();
      const prob = segState.problem;

      const stepsHtml = prob.steps.slice(0, segState.revealedSteps).map((st, idx) =>
        '<div class="calc-step"><strong>' + (idx + 1) + '. ' + esc(st.label) + '：</strong>' +
          (st.latex ? APP.util.renderLatex(st.latex, st.plain, false) : esc(st.text)) +
        '</div>'
      ).join('');

      let fbHtml = '';
      if (segState.graded) {
        if (!segState.graded.valid) {
          fbHtml = '<p style="margin-top:12px;color:var(--warn)">请输入有效数字（支持 120π）。</p>';
        } else if (segState.graded.correct) {
          fbHtml = '<p style="margin-top:12px;color:var(--ok);font-weight:600">回答正确（标准答案：' + esc(prob.displayAnswer) + '，误差 ' + segState.graded.diffPct + '%）</p>';
        } else {
          fbHtml = '<p style="margin-top:12px;color:var(--danger);font-weight:600">误差超出 ±1%（标准答案：' + esc(prob.displayAnswer) + '，已收录至错题本）</p>';
        }
      }

      container.innerHTML =
        '<div class="session-stage view-enter">' +
          topChromeHtml('计算训练') +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px">' +
            '<select id="calcTplSelect" class="select-input" style="max-width:100%" aria-label="选择计算题型">' +
              seg.templates.map((t) => '<option value="' + esc(t.id) + '"' + (t.id === segState.selectedId ? ' selected' : '') + '>' + t.id.toUpperCase() + ' · ' + esc(t.title) + '</option>').join('') +
            '</select>' +
            APP.ui.Segmented([
              { value: '9.8', label: 'g = 9.8' },
              { value: '10', label: 'g = 10' }
            ], String(g), 'data-calc-g') +
          '</div>' +

          '<div class="session-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
              '<strong>' + esc(prob.title) + '</strong>' +
              '<div style="display:flex;gap:4px">' +
                '<button type="button" id="calcOrigBtn" class="btn-text' + (segState.useOriginal ? ' is-active' : '') + '">原题数值</button>' +
                '<button type="button" id="calcRandBtn" class="btn-text' + (!segState.useOriginal ? ' is-active' : '') + '">' + icon('refresh', 'icon-sm') + '<span>随机换数</span></button>' +
              '</div>' +
            '</div>' +

            '<div class="detail-def" style="margin-top:0;margin-bottom:20px;font-size:17px">' + esc(prob.prompt) + '</div>' +

            '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
              '<input id="calcAnsInp" type="text" class="text-input tabular" style="width:170px" placeholder="如 ' + esc(prob.shortAnswer) + '" value="' + esc(segState.userAnswer) + '" />' +
              '<span class="mono" style="color:var(--text-2)">' + esc(prob.unit) + '</span>' +
              '<button type="button" id="calcCheckBtn" class="btn-primary">提交判分</button>' +
            '</div>' +

            fbHtml +

            '<div style="margin-top:24px;padding-top:16px;border-top:1px solid var(--line)">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
                '<span style="font-size:14px;font-weight:600;color:var(--text-2)">分步解析</span>' +
                '<div style="display:flex;gap:4px">' +
                  '<button type="button" id="calcNextStep" class="btn-text"' + (segState.revealedSteps >= prob.steps.length ? ' disabled' : '') + '>下一步 (' + segState.revealedSteps + '/' + prob.steps.length + ')</button>' +
                  '<button type="button" id="calcAllStep" class="btn-text">全部展开</button>' +
                '</div>' +
              '</div>' +
              (stepsHtml || '<p style="margin-top:8px;font-size:13px;color:var(--text-3)">点击“下一步”查看推导过程。</p>') +
            '</div>' +
          '</div>' +
        '</div>';

      const reloadProb = () => {
        segState.problem = APP.calc.generateProblem(S, segState.selectedId, { useOriginal: segState.useOriginal, g: gSetting() });
        segState.userAnswer = '';
        segState.graded = null;
        segState.revealedSteps = 0;
        paint();
      };

      container.querySelector('#calcTplSelect').addEventListener('change', (e) => {
        segState.selectedId = e.target.value;
        segState.useOriginal = true;
        reloadProb();
      });
      container.querySelectorAll('[data-calc-g]').forEach((b) => {
        b.addEventListener('click', () => {
          const nextG = Number(b.getAttribute('data-calc-g'));
          APP.store.updateGlobalSettings({ g: nextG });
          APP.util.showToast('已切换 g = ' + nextG + ' m/s²');
          reloadProb();
        });
      });
      container.querySelector('#calcOrigBtn').addEventListener('click', () => { segState.useOriginal = true; reloadProb(); });
      container.querySelector('#calcRandBtn').addEventListener('click', () => { segState.useOriginal = false; reloadProb(); });

      const doCheck = () => {
        const inp = container.querySelector('#calcAnsInp');
        segState.userAnswer = inp ? inp.value : '';
        segState.graded = APP.calc.gradeNumeric(segState.userAnswer, prob.answer);
        if (segState.graded.valid) {
          segState.revealedSteps = prob.steps.length;
          metrics.answered += 1;
          const wKey = 'calc_' + prob.templateId;
          if (segState.graded.correct) {
            metrics.correct += 1;
            APP.store.recordCorrectForWrong(sid, wKey);
          } else {
            APP.store.addWrong(sid, { key: wKey, refId: prob.templateId, kind: 'calc', title: prob.title, chapter: prob.chapter, prompt: prob.prompt, answerText: prob.displayAnswer });
          }
        }
        paint();
      };
      container.querySelector('#calcCheckBtn').addEventListener('click', doCheck);
      container.querySelector('#calcAnsInp').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); doCheck(); }
      });
      container.querySelector('#calcNextStep').addEventListener('click', () => {
        segState.revealedSteps = Math.min(prob.steps.length, segState.revealedSteps + 1);
        paint();
      });
      container.querySelector('#calcAllStep').addEventListener('click', () => {
        segState.revealedSteps = prob.steps.length;
        paint();
      });
    }

    // ---------- 渲染简答分步练（与计算训练一致的分步展开 + 自评） ----------
    function paintShortDrill() {
      const seg = segments[segIdx];
      const items = seg.items || [];
      const item = items[segState.index] || items[0];
      if (!item) { paintSummary(); return; }

      const points = item.points || [];
      const revealed = Math.min(points.length, segState.revealedSteps);
      const hasSvg = Boolean(item.img && S.getSvg(item.img));

      const stepsHtml = points.slice(0, revealed).map((pt, idx) => {
        const isChecked = segState.checked.has(idx);
        return (
          '<label class="calc-step short-step-check">' +
            '<input type="checkbox" class="short-step-cb" data-step-idx="' + idx + '"' + (isChecked ? ' checked' : '') + (segState.submitted ? ' disabled' : '') + ' />' +
            '<span><strong>第 ' + (idx + 1) + ' 步：</strong>' + esc(pt) + '</span>' +
          '</label>'
        );
      }).join('');

      let fbHtml = '';
      if (segState.submitted && segState.lastRatio !== null) {
        const pct = Math.round(segState.lastRatio * 100);
        const passed = segState.lastRatio >= 0.6;
        fbHtml = '<p style="margin-top:12px;font-weight:600;color:' + (passed ? 'var(--ok)' : 'var(--danger)') + '">' +
          '命中 ' + segState.checked.size + ' / ' + points.length + ' 步（' + pct + '%）' +
          (passed ? ' · 本题过关' : ' · 低于 60%，已收录至错题本') +
        '</p>';
      }

      container.innerHTML =
        '<div class="session-stage view-enter">' +
          topChromeHtml('简答分步练 · ' + (segState.index + 1) + '/' + items.length) +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px">' +
            '<select id="shortItemSelect" class="select-input" style="max-width:100%;flex:1;min-width:0" aria-label="选择简答题">' +
              items.map((p, i) => '<option value="' + i + '"' + (i === segState.index ? ' selected' : '') + '>' + (i + 1) + '. ' + esc(p.title) + '</option>').join('') +
            '</select>' +
            (hasSvg ? '<button type="button" id="shortZoomSvgBtn" class="btn-text">' + icon('zoomIn', 'icon-sm') + '<span>看原理图</span></button>' : '') +
          '</div>' +

          '<div class="session-card">' +
            '<div class="detail-prompt-box" style="margin-top:0">' +
              '<span class="detail-prompt-label">原题目' + (item.page ? ' · ' + esc(item.page) : '') + '</span>' +
              '<div class="detail-prompt-text">' + esc(item.prompt || item.title) + '</div>' +
              APP.ui.renderItemTable(item.table) +
            '</div>' +

            '<textarea id="shortUserTa" class="text-area" style="margin-top:14px" placeholder="先试着列出你的解题步骤或得分要点，再点击下方“下一步”逐步核对..."' + (segState.submitted ? ' readonly' : '') + '>' + esc(segState.userText) + '</textarea>' +

            '<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--line)">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
                '<span style="font-size:14px;font-weight:600;color:var(--text-2)">分步解析（勾选已答中要点）</span>' +
                '<div style="display:flex;gap:4px">' +
                  '<button type="button" id="shortNextStep" class="btn-text"' + (revealed >= points.length ? ' disabled' : '') + '>下一步 (' + revealed + '/' + points.length + ')</button>' +
                  '<button type="button" id="shortAllStep" class="btn-text"' + (revealed >= points.length ? ' disabled' : '') + '>全部展开</button>' +
                '</div>' +
              '</div>' +
              (stepsHtml || '<p style="margin-top:8px;font-size:13px;color:var(--text-3)">点击“下一步”按步骤逐条查看参考要点，与计算题解析一致。</p>') +
            '</div>' +

            fbHtml +

            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:20px;padding-top:14px;border-top:1px solid var(--line)">' +
              '<div style="display:flex;gap:4px">' +
                '<button type="button" id="shortPrevBtn" class="btn-text"' + (segState.index === 0 ? ' disabled' : '') + '>上一题</button>' +
                '<button type="button" id="shortNextBtn" class="btn-text"' + (segState.index >= items.length - 1 ? ' disabled' : '') + '>下一题</button>' +
              '</div>' +
              (!segState.submitted
                ? '<button type="button" id="shortConfirmBtn" class="btn-primary">' + (revealed === 0 ? '展开并提交自评' : '确认自评得分') + '</button>'
                : '<button type="button" id="shortRetryBtn" class="btn-outline">重练本题</button>') +
            '</div>' +
          '</div>' +
        '</div>';

      const switchTo = (nextIndex) => {
        segState.index = nextIndex;
        segState.userText = '';
        segState.revealedSteps = 0;
        segState.checked = new Set();
        segState.submitted = false;
        segState.lastRatio = null;
        paint();
      };

      const ta = container.querySelector('#shortUserTa');
      if (ta) ta.addEventListener('input', () => { segState.userText = ta.value; });

      container.querySelector('#shortItemSelect').addEventListener('change', (e) => {
        switchTo(Number(e.target.value));
      });

      const zoomBtn = container.querySelector('#shortZoomSvgBtn');
      if (zoomBtn) {
        zoomBtn.addEventListener('click', () => APP.app.openSvgModal(sid, item.img, item.title, item.imgCaption));
      }

      container.querySelector('#shortNextStep').addEventListener('click', () => {
        segState.revealedSteps = Math.min(points.length, segState.revealedSteps + 1);
        paint();
      });

      container.querySelector('#shortAllStep').addEventListener('click', () => {
        segState.revealedSteps = points.length;
        paint();
      });

      container.querySelectorAll('.short-step-cb').forEach((cb) => {
        cb.addEventListener('change', () => {
          const i = Number(cb.getAttribute('data-step-idx'));
          if (cb.checked) segState.checked.add(i);
          else segState.checked.delete(i);
        });
      });

      const confBtn = container.querySelector('#shortConfirmBtn');
      if (confBtn) {
        confBtn.addEventListener('click', () => {
          if (segState.revealedSteps < points.length) {
            segState.revealedSteps = points.length;
            APP.util.showToast('已展开全部步骤，请勾选答中的要点后再点一次确认');
            paint();
            return;
          }
          const ratio = points.length ? segState.checked.size / points.length : 1;
          segState.submitted = true;
          segState.lastRatio = ratio;
          metrics.answered += 1;
          const wKey = 'short_' + item.id;
          if (ratio >= 0.6) {
            metrics.correct += 1;
            APP.store.recordCorrectForWrong(sid, wKey);
          } else {
            APP.store.addWrong(sid, {
              key: wKey,
              refId: item.id,
              kind: 'short',
              title: item.title,
              chapter: item.chapter || item.module || '',
              prompt: item.title,
              answerText: points.join('；')
            });
          }
          paint();
        });
      }

      const retryBtn = container.querySelector('#shortRetryBtn');
      if (retryBtn) retryBtn.addEventListener('click', () => switchTo(segState.index));

      container.querySelector('#shortPrevBtn').addEventListener('click', () => {
        if (segState.index > 0) switchTo(segState.index - 1);
      });
      container.querySelector('#shortNextBtn').addEventListener('click', () => {
        if (segState.index < items.length - 1) switchTo(segState.index + 1);
      });
    }

    function paint() {
      if (sessionDone) { paintSummary(); return; }
      if (showingTransition) { paintTransition(); return; }
      const seg = segments[segIdx];
      if (!seg) { paintSummary(); return; }
      if (seg.kind === 'cards') paintCards(false);
      else if (seg.kind === 'cram_cards') paintCards(true);
      else if (seg.kind === 'cram_skim') paintCramSkim();
      else if (seg.kind === 'cloze') paintCloze();
      else if (seg.kind === 'quiz') paintQuiz();
      else if (seg.kind === 'calc') paintCalc();
      else if (seg.kind === 'short_drill') paintShortDrill();
    }

    paint();

    return function cleanup() {
      clearTimers();
      document.removeEventListener('keydown', onKeyDown);
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
