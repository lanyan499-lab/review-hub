(function (root) {
  'use strict';
  const BM = (root.BM = root.BM || {});
  BM.views = BM.views || {};

  let currentCleanup = null;

  function parseRoute() {
    const raw = (window.location.hash || '#/').replace(/^#/, '') || '/';
    const [pathPart, queryPart] = raw.split('?');
    const path = pathPart.startsWith('/') ? pathPart : '/' + pathPart;
    const params = new URLSearchParams(queryPart || '');
    return { path, params };
  }

  function navigate(hash) {
    if (window.location.hash === hash) {
      renderRoute();
    } else {
      window.location.hash = hash;
    }
  }

  function updateActiveNav(path) {
    const base = path.startsWith('/item/') ? '/learn' : path;
    document.querySelectorAll('[data-route]').forEach((el) => {
      const target = el.getAttribute('data-route');
      el.classList.toggle('active', target === base);
    });
  }

  function updateNavBadges() {
    if (typeof document === 'undefined' || !BM.store || !BM.srs) return;
    const dueCount = BM.srs.getDueList('all').length;
    const wrongCount = BM.store.getWrongList().length;

    const dueBadge = document.getElementById('navDueBadge');
    if (dueBadge) {
      dueBadge.textContent = String(dueCount);
      dueBadge.hidden = dueCount <= 0;
    }
    const wrongBadge = document.getElementById('navWrongBadge');
    if (wrongBadge) {
      wrongBadge.textContent = String(wrongCount);
      wrongBadge.hidden = wrongCount <= 0;
    }
  }

  function applyTheme(theme) {
    if (typeof document === 'undefined') return;
    const rootEl = document.documentElement;
    const icon = document.getElementById('themeIcon');
    if (theme === 'dark') {
      rootEl.setAttribute('data-theme', 'dark');
      if (icon) icon.textContent = '☾';
    } else if (theme === 'light') {
      rootEl.setAttribute('data-theme', 'light');
      if (icon) icon.textContent = '☀';
    } else {
      rootEl.removeAttribute('data-theme');
      if (icon) icon.textContent = '◐';
    }
  }

  function initTheme() {
    const saved = BM.store ? BM.store.getSettings().theme : (localStorage.getItem('bm_theme') || 'auto');
    applyTheme(saved);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        const cur = BM.store ? BM.store.getSettings().theme : (localStorage.getItem('bm_theme') || 'auto');
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        let next;
        if (cur === 'auto') {
          next = prefersDark ? 'light' : 'dark';
        } else if (cur === 'dark') {
          next = 'light';
        } else {
          next = 'dark';
        }
        if (BM.store) {
          BM.store.updateSettings({ theme: next });
        } else {
          localStorage.setItem('bm_theme', next);
        }
        applyTheme(next);
        BM.util.showToast(next === 'dark' ? '已切换深色模式' : '已切换浅色模式');
      });
    }
  }

  function openSvgModal(filename, title, caption) {
    const modal = document.getElementById('svgModal');
    const titleEl = document.getElementById('svgModalTitle');
    const bodyEl = document.getElementById('svgModalBody');
    const capEl = document.getElementById('svgModalCaption');
    if (!modal || !bodyEl) return;
    titleEl.textContent = title || '力学原理图解';
    bodyEl.innerHTML = BM.svgs.get(filename, caption || title);
    capEl.textContent = caption || '';
    modal.hidden = false;
  }

  function closeSvgModal() {
    const modal = document.getElementById('svgModal');
    if (modal) modal.hidden = true;
  }

  function initModalsAndMenus() {
    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeSvgModal);
    });

    const moreBtn = document.getElementById('mobileMoreBtn');
    const moreSheet = document.getElementById('mobileMoreSheet');
    if (moreBtn && moreSheet) {
      moreBtn.addEventListener('click', () => {
        const opening = moreSheet.hidden;
        moreSheet.hidden = !opening;
        moreBtn.setAttribute('aria-expanded', String(opening));
      });
      moreSheet.querySelectorAll('[data-close-more]').forEach((el) => {
        el.addEventListener('click', () => {
          moreSheet.hidden = true;
          moreBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeSvgModal();
        if (moreSheet && !moreSheet.hidden) {
          moreSheet.hidden = true;
          if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  function initGlobalSearch() {
    const input = document.getElementById('globalSearchInput');
    const dropdown = document.getElementById('globalSearchDropdown');
    const wrap = document.getElementById('globalSearchWrap');
    if (!input || !dropdown) return;

    function search(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        dropdown.hidden = true;
        dropdown.innerHTML = '';
        return;
      }
      const items = BM.util.getAllItems();
      const hits = items.filter((it) => {
        const hay = [
          it.title,
          it.page || '',
          it.def ? BM.util.stripBrackets(it.def) : '',
          it.content || '',
          (it.points || []).join(' '),
          BM.util.getModule(it.module).name
        ].join(' ').toLowerCase();
        return hay.includes(q);
      }).slice(0, 12);

      if (hits.length === 0) {
        dropdown.innerHTML = '<div class="search-empty">未找到匹配 “' + BM.util.escapeHtml(query) + '” 的考点</div>';
      } else {
        dropdown.innerHTML = hits.map((it) => {
          const mod = BM.util.getModule(it.module);
          const snippet = it.def
            ? BM.util.stripBrackets(it.def)
            : (it.points ? it.points[0] : (it.content || ''));
          return (
            '<a class="search-item" href="#/item/' + it.id + '" role="option">' +
              '<div class="search-item-head">' +
                '<span class="badge badge-module" style="background:' + mod.color + '">' + BM.util.escapeHtml(mod.shortName) + '</span>' +
                '<span>' + BM.util.escapeHtml(it.title) + '</span>' +
                (it.page ? '<span class="badge badge-page">' + BM.util.escapeHtml(it.page) + '</span>' : '') +
              '</div>' +
              '<div class="search-item-sub">' + BM.util.escapeHtml(snippet) + '</div>' +
            '</a>'
          );
        }).join('');
      }
      dropdown.hidden = false;
    }

    input.addEventListener('input', () => search(input.value));
    input.addEventListener('focus', () => {
      if (input.value.trim()) search(input.value);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const first = dropdown.querySelector('a.search-item');
        if (first) {
          e.preventDefault();
          dropdown.hidden = true;
          navigate(first.getAttribute('href'));
          input.blur();
        }
      }
    });

    dropdown.addEventListener('click', (e) => {
      if (e.target.closest('a.search-item')) {
        dropdown.hidden = true;
        input.value = '';
      }
    });

    document.addEventListener('click', (e) => {
      if (wrap && !wrap.contains(e.target)) {
        dropdown.hidden = true;
      }
    });
  }

  function renderPlaceholder(container, title, desc) {
    container.innerHTML =
      '<div class="card">' +
        '<h1 class="page-title">' + BM.util.escapeHtml(title) + '</h1>' +
        '<p class="page-sub">' + BM.util.escapeHtml(desc) + '</p>' +
      '</div>';
  }

  function renderRoute() {
    if (typeof currentCleanup === 'function') {
      try {
        currentCleanup();
      } catch (_e) {
        // ignore cleanup error
      }
      currentCleanup = null;
    }

    const main = document.getElementById('appMain');
    if (!main) return;
    const { path, params } = parseRoute();
    updateActiveNav(path);
    updateNavBadges();

    let cleanup = null;

    if (path === '/' || path === '') {
      if (BM.views.home) cleanup = BM.views.home(main, params);
      else renderPlaceholder(main, '首页仪表盘', '骨架路由就绪。');
    } else if (path === '/learn') {
      if (BM.views.learn) cleanup = BM.views.learn(main, params);
      else renderPlaceholder(main, '知识图鉴', '骨架路由就绪。');
    } else if (path.startsWith('/item/')) {
      const id = decodeURIComponent(path.slice('/item/'.length));
      if (BM.views.item) cleanup = BM.views.item(main, id, params);
      else renderPlaceholder(main, '考点详情 ' + id, '骨架路由就绪。');
    } else if (path === '/cards') {
      if (BM.views.cards) cleanup = BM.views.cards(main, params);
      else renderPlaceholder(main, '闪卡背诵', '骨架路由就绪。');
    } else if (path === '/cloze') {
      if (BM.views.cloze) cleanup = BM.views.cloze(main, params);
      else renderPlaceholder(main, '挖空默写', '骨架路由就绪。');
    } else if (path === '/quiz') {
      if (BM.views.quiz) cleanup = BM.views.quiz(main, params);
      else renderPlaceholder(main, '模拟自测', '骨架路由就绪。');
    } else if (path === '/calc') {
      if (BM.views.calc) cleanup = BM.views.calc(main, params);
      else renderPlaceholder(main, '计算训练', '骨架路由就绪。');
    } else if (path === '/formula') {
      if (BM.views.formula) cleanup = BM.views.formula(main, params);
      else renderPlaceholder(main, '公式墙', '骨架路由就绪。');
    } else if (path === '/wrong') {
      if (BM.views.wrong) cleanup = BM.views.wrong(main, params);
      else renderPlaceholder(main, '错题与收藏', '骨架路由就绪。');
    } else if (path === '/settings') {
      if (BM.views.settings) cleanup = BM.views.settings(main, params);
      else renderPlaceholder(main, '设置与数据管理', '骨架路由就绪。');
    } else {
      renderPlaceholder(main, '页面未找到', '请从顶部导航重新选择学习模块。');
    }

    currentCleanup = typeof cleanup === 'function' ? cleanup : null;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function logDataCounts() {
    const counts = {
      terms: (BM.data.terms || []).length,
      principles: (BM.data.principles || []).length,
      choicePoints: (BM.data.choicePoints || []).length,
      formulas: (BM.data.formulas || []).length,
      calcTemplates: (BM.data.calcTemplates || []).length,
      mnemonics: (BM.data.mnemonics || []).length
    };
    console.info(
      '[运动生物力学复习站] 数据加载完成：' +
      counts.terms + ' 名词 / ' +
      counts.principles + ' 简答 / ' +
      counts.choicePoints + ' 选择 / ' +
      counts.formulas + ' 公式 / ' +
      counts.calcTemplates + ' 计算 / ' +
      counts.mnemonics + ' 口诀'
    );
    return counts;
  }

  function boot() {
    logDataCounts();
    initTheme();
    initModalsAndMenus();
    initGlobalSearch();
    window.addEventListener('hashchange', renderRoute);
    renderRoute();
  }

  BM.app = {
    navigate,
    renderRoute,
    applyTheme,
    updateNavBadges,
    openSvgModal,
    closeSvgModal,
    logDataCounts
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
