(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});
  APP.views = APP.views || {};

  let currentCleanup = null;
  let currentContext = { sid: null, cid: null, iid: null, route: '/' };

  function defaultSubjectId() {
    const reg = APP.registry || [];
    return reg.length > 0 ? reg[0].id : 'biomech';
  }

  // 解析旧 v1 路由并重定向到新多科目路由
  function resolveLegacyRedirect(path, params) {
    const sid = defaultSubjectId();
    if (path === '/learn') {
      const mod = params.get('module');
      return mod && mod !== 'all' ? '#/s/' + sid + '/c/' + encodeURIComponent(mod) : '#/s/' + sid;
    }
    if (path.startsWith('/item/')) {
      const id = path.slice('/item/'.length);
      return '#/s/' + sid + '/i/' + encodeURIComponent(id);
    }
    if (path === '/cards') {
      return '#/s/' + sid + '/session?scope=all&mode=cards';
    }
    if (path === '/cloze') {
      const diff = params.get('diff') || 'medium';
      const id = params.get('id');
      return '#/s/' + sid + '/session?scope=all&mode=cloze&level=' + encodeURIComponent(diff) + (id ? '&id=' + encodeURIComponent(id) : '');
    }
    if (path === '/quiz') {
      const mode = params.get('mode') === 'mock' ? 'mock' : (params.get('mode') === 'wrong' ? 'wrong' : 'quiz');
      return '#/s/' + sid + '/session?scope=all&mode=' + mode;
    }
    if (path === '/calc') {
      const id = params.get('id');
      return '#/s/' + sid + '/session?scope=all&mode=calc' + (id ? '&id=' + encodeURIComponent(id) : '');
    }
    if (path === '/formula') return '#/s/' + sid + '/formula';
    if (path === '/wrong') return '#/s/' + sid + '/wrong';
    return null;
  }

  function parseHash(hashStr) {
    const raw = (hashStr || (typeof window !== 'undefined' ? window.location.hash : '') || '#/').replace(/^#/, '') || '/';
    const [pathPart, queryPart] = raw.split('?');
    const path = pathPart.startsWith('/') ? pathPart : '/' + pathPart;
    const params = new URLSearchParams(queryPart || '');
    return { path, params };
  }

  function matchRoute(path, params) {
    const redirect = resolveLegacyRedirect(path, params);
    if (redirect) return { type: 'redirect', to: redirect };

    if (path === '/' || path === '') return { type: 'home' };
    if (path === '/settings') return { type: 'settings' };
    if (path === '/__ui') return { type: 'dev_ui' };

    const mSub = path.match(/^\/s\/([^/]+)$/);
    if (mSub) return { type: 'subject', sid: decodeURIComponent(mSub[1]) };

    const mChap = path.match(/^\/s\/([^/]+)\/c\/([^/]+)$/);
    if (mChap) return { type: 'chapter', sid: decodeURIComponent(mChap[1]), cid: decodeURIComponent(mChap[2]) };

    const mItem = path.match(/^\/s\/([^/]+)\/i\/([^/]+)$/);
    if (mItem) return { type: 'item', sid: decodeURIComponent(mItem[1]), iid: decodeURIComponent(mItem[2]) };

    const mTool = path.match(/^\/s\/([^/]+)\/(session|formula|wrong|stats)$/);
    if (mTool) return { type: mTool[2], sid: decodeURIComponent(mTool[1]) };

    return { type: 'not_found' };
  }

  function setSubjectAccent(sid) {
    if (typeof document === 'undefined') return;
    const entry = sid ? APP.loader.getRegistryEntry(sid) : null;
    if (entry && entry.color) {
      document.body.style.setProperty('--subject', entry.color);
    } else {
      document.body.style.removeProperty('--subject');
    }
  }

  function setBreadcrumb(items) {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('topBreadcrumb');
    if (el) el.innerHTML = APP.ui.renderBreadcrumb(items);

    const isSub = Array.isArray(items) && items.length > 0;
    document.body.classList.toggle('is-subpage', isSub);

    const backBtn = document.getElementById('mobileBackBtn');
    const titleEl = document.getElementById('mobileTopTitle');
    if (backBtn && titleEl) {
      if (isSub) {
        const prev = items.length >= 2 ? items[items.length - 2] : { href: '#/' };
        const curr = items[items.length - 1];
        backBtn.setAttribute('href', (prev && prev.href) || '#/');
        backBtn.innerHTML = APP.icons.svg('chevronLeft');
        backBtn.hidden = false;
        titleEl.textContent = (curr && curr.label) || '';
        titleEl.hidden = false;
      } else {
        backBtn.hidden = true;
        titleEl.hidden = true;
        titleEl.textContent = '';
      }
    }
  }

  function navigate(hash) {
    if (typeof window === 'undefined') return;
    if (window.location.hash === hash) {
      renderCurrent();
    } else {
      window.location.hash = hash;
    }
  }

  function showLoading(main) {
    main.innerHTML =
      '<div class="empty-state">' +
        APP.icons.svg('layers', 'icon-lg') +
        '<p>正在加载科目内容...</p>' +
      '</div>';
  }

  async function renderCurrent() {
    if (typeof document === 'undefined') return;
    if (typeof currentCleanup === 'function') {
      try { currentCleanup(); } catch (_e) {}
      currentCleanup = null;
    }
    APP.ui.closeBottomSheet();
    APP.ui.setMobilePrimaryDock('');

    const main = document.getElementById('appMain');
    if (!main) return;
    const { path, params } = parseHash();
    const matched = matchRoute(path, params);

    if (matched.type === 'redirect') {
      window.location.replace(matched.to);
      return;
    }

    const isSession = matched.type === 'session';
    document.body.classList.toggle('session-mode', isSession);
    setSubjectAccent(matched.sid || null);
    currentContext = { sid: matched.sid || null, cid: matched.cid || null, iid: matched.iid || null, route: path };

    let cleanup = null;

    if (matched.type === 'home') {
      setBreadcrumb([]);
      if (APP.views.home) cleanup = APP.views.home(main, params);
    } else if (matched.type === 'settings') {
      setBreadcrumb([{ label: '总览', href: '#/' }, { label: '设置' }]);
      if (APP.views.settings) cleanup = APP.views.settings(main, params);
    } else if (matched.type === 'dev_ui') {
      setBreadcrumb([{ label: '总览', href: '#/' }, { label: '组件演示' }]);
      cleanup = APP.ui.renderDevGallery(main);
    } else if (matched.sid) {
      const entry = APP.loader.getRegistryEntry(matched.sid);
      if (!entry) {
        setBreadcrumb([{ label: '总览', href: '#/' }, { label: '未找到科目' }]);
        main.innerHTML = APP.ui.EmptyState('alert', '未找到科目：' + matched.sid, '<a href="#/" class="btn-text">返回总览</a>');
        return;
      }

      // 超过 80ms 才显示骨架，避免瞬时闪屏
      let loadingTimer = setTimeout(() => showLoading(main), 80);
      let S;
      try {
        S = await APP.loadSubject(matched.sid);
      } catch (err) {
        clearTimeout(loadingTimer);
        setBreadcrumb([{ label: '总览', href: '#/' }, { label: entry.name }]);
        main.innerHTML = APP.ui.EmptyState('alert', err.message || '加载科目数据失败', '<a href="#/" class="btn-text">返回总览</a>');
        return;
      }
      clearTimeout(loadingTimer);

      const subCrumb = { label: S.manifest.name, href: '#/s/' + encodeURIComponent(matched.sid) };

      if (matched.type === 'subject') {
        setBreadcrumb([{ label: '总览', href: '#/' }, { label: S.manifest.name }]);
        if (APP.views.subject) cleanup = APP.views.subject(main, matched.sid, S, params);
      } else if (matched.type === 'chapter') {
        const ch = S.chapterMap[matched.cid];
        setBreadcrumb([{ label: '总览', href: '#/' }, subCrumb, { label: ch ? ch.name : matched.cid }]);
        if (APP.views.chapter) cleanup = APP.views.chapter(main, matched.sid, matched.cid, S, params);
      } else if (matched.type === 'item') {
        const item = S.getItem(matched.iid);
        const ch = item ? S.chapterMap[item.chapter] : null;
        const crumbs = [{ label: '总览', href: '#/' }, subCrumb];
        if (ch) crumbs.push({ label: ch.name, href: '#/s/' + encodeURIComponent(matched.sid) + '/c/' + encodeURIComponent(ch.id) });
        crumbs.push({ label: item ? item.title : matched.iid });
        setBreadcrumb(crumbs);
        if (APP.views.item) cleanup = APP.views.item(main, matched.sid, matched.iid, S, params);
      } else if (matched.type === 'session') {
        setBreadcrumb([]);
        if (APP.views.session) cleanup = APP.views.session(main, matched.sid, S, params);
      } else if (matched.type === 'formula') {
        setBreadcrumb([{ label: '总览', href: '#/' }, subCrumb, { label: '公式墙' }]);
        if (APP.views.formula) cleanup = APP.views.formula(main, matched.sid, S, params);
      } else if (matched.type === 'wrong') {
        setBreadcrumb([{ label: '总览', href: '#/' }, subCrumb, { label: '错题与收藏' }]);
        if (APP.views.wrong) cleanup = APP.views.wrong(main, matched.sid, S, params);
      } else if (matched.type === 'stats') {
        setBreadcrumb([{ label: '总览', href: '#/' }, subCrumb, { label: '学习统计' }]);
        if (APP.views.stats) cleanup = APP.views.stats(main, matched.sid, S, params);
      }
    } else {
      setBreadcrumb([{ label: '总览', href: '#/' }, { label: '页面未找到' }]);
      main.innerHTML = APP.ui.EmptyState('alert', '页面不存在', '<a href="#/" class="btn-text">返回总览</a>');
    }

    currentCleanup = typeof cleanup === 'function' ? cleanup : null;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function initEdgeSwipeBack() {
    if (typeof window === 'undefined') return;
    let sx = 0;
    let sy = 0;
    let active = false;
    window.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1 && e.touches[0].clientX <= 24) {
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        active = true;
      } else {
        active = false;
      }
    }, { passive: true });
    window.addEventListener('touchend', (e) => {
      if (!active || !e.changedTouches.length) return;
      active = false;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = Math.abs(e.changedTouches[0].clientY - sy);
      if (dx > 75 && dy < 60 && currentContext.route !== '/') {
        window.history.back();
      }
    }, { passive: true });
  }

  function start() {
    if (typeof window === 'undefined') return;
    window.addEventListener('hashchange', renderCurrent);
    initEdgeSwipeBack();
    renderCurrent();
  }

  APP.router = {
    parseHash,
    matchRoute,
    resolveLegacyRedirect,
    navigate,
    renderCurrent,
    getContext: () => Object.assign({}, currentContext),
    start
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP.router;
  }
})(typeof window !== 'undefined' ? window : globalThis);
