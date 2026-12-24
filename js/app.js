(function (root) {
  'use strict';
  const APP = (root.APP = root.APP || {});

  function applyTheme(theme) {
    if (typeof document === 'undefined') return;
    const rootEl = document.documentElement;
    if (theme === 'dark') rootEl.setAttribute('data-theme', 'dark');
    else if (theme === 'light') rootEl.setAttribute('data-theme', 'light');
    else rootEl.removeAttribute('data-theme');
  }

  function openSvgModal(sid, filename, title, caption) {
    if (typeof document === 'undefined') return;
    const modal = document.getElementById('svgModal');
    const titleEl = document.getElementById('svgModalTitle');
    const bodyEl = document.getElementById('svgModalBody');
    const capEl = document.getElementById('svgModalCaption');
    if (!modal || !bodyEl) return;
    const S = APP.loader.getSubject(sid);
    const svgHtml = S ? S.getSvg(filename) : '';
    if (!svgHtml) return;
    titleEl.textContent = title || '原理图解';
    bodyEl.innerHTML = svgHtml;
    capEl.textContent = caption || '';
    modal.hidden = false;
  }

  function closeSvgModal() {
    if (typeof document === 'undefined') return;
    const modal = document.getElementById('svgModal');
    if (modal) modal.hidden = true;
  }

  // ---------- 命令式搜索弹窗（默认当前科目，可切全部科目） ----------
  let searchScopeAll = false;

  function openSearchModal() {
    if (typeof document === 'undefined') return;
    const modal = document.getElementById('searchModal');
    const input = document.getElementById('searchModalInput');
    if (!modal || !input) return;
    const ctx = APP.router.getContext();
    searchScopeAll = !ctx.sid;
    modal.hidden = false;
    renderSearchScopeBar();
    input.value = '';
    renderSearchResults('');
    setTimeout(() => input.focus(), 20);
  }

  function closeSearchModal() {
    if (typeof document === 'undefined') return;
    const modal = document.getElementById('searchModal');
    if (modal) modal.hidden = true;
  }

  function renderSearchScopeBar() {
    const bar = document.getElementById('searchScopeBar');
    if (!bar) return;
    const ctx = APP.router.getContext();
    const curEntry = ctx.sid ? APP.loader.getRegistryEntry(ctx.sid) : null;
    if (!curEntry) {
      bar.innerHTML = '<span>搜索范围：全部科目</span>';
      return;
    }
    bar.innerHTML =
      '<span>搜索范围</span>' +
      APP.ui.Segmented([
        { value: 'cur', label: curEntry.name },
        { value: 'all', label: '全部科目' }
      ], searchScopeAll ? 'all' : 'cur', 'data-search-scope');

    bar.querySelectorAll('[data-search-scope]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        searchScopeAll = btn.getAttribute('data-search-scope') === 'all';
        renderSearchScopeBar();
        if (searchScopeAll) {
          await Promise.all((APP.registry || []).map((s) => APP.loadSubject(s.id).catch(() => null)));
        }
        const input = document.getElementById('searchModalInput');
        renderSearchResults(input ? input.value : '');
      });
    });
  }

  async function renderSearchResults(query) {
    const box = document.getElementById('searchModalResults');
    if (!box) return;
    const q = (query || '').trim().toLowerCase();
    const ctx = APP.router.getContext();

    if (!q) {
      box.innerHTML = APP.ui.EmptyState('search', '输入术语、定义关键词或页码（如 P54）');
      return;
    }

    const targetSids = searchScopeAll || !ctx.sid
      ? (APP.registry || []).map((s) => s.id)
      : [ctx.sid];

    // 确保搜索目标科目已加载
    await Promise.all(targetSids.map((sid) => APP.loadSubject(sid).catch(() => null)));

    const hits = [];
    targetSids.forEach((sid) => {
      const S = APP.loader.getSubject(sid);
      const entry = APP.loader.getRegistryEntry(sid);
      if (!S || !entry) return;
      S.allItems.forEach((it) => {
        const ch = S.chapterMap[it.chapter];
        const hay = [
          it.title || it.name || '',
          it.page || '',
          it.def ? APP.util.stripBrackets(it.def) : '',
          it.content || '',
          it.plain || '',
          (it.points || []).join(' '),
          ch ? ch.name : ''
        ].join(' ').toLowerCase();
        if (hay.includes(q)) {
          hits.push({ sid, entry, ch, item: it });
        }
      });
    });

    if (hits.length === 0) {
      box.innerHTML = APP.ui.EmptyState('search', '未找到匹配 “' + query + '” 的知识点');
      return;
    }

    box.innerHTML = hits.slice(0, 20).map((h) => {
      const href = h.item.type === 'formula'
        ? '#/s/' + encodeURIComponent(h.sid) + '/formula'
        : (h.item.type === 'calc'
          ? '#/s/' + encodeURIComponent(h.sid) + '/session?scope=all&mode=calc&id=' + encodeURIComponent(h.item.id)
          : '#/s/' + encodeURIComponent(h.sid) + '/i/' + encodeURIComponent(h.item.id));
      const pathText = h.entry.name + (h.ch ? ' / ' + h.ch.name : '') + ' · ' + APP.util.typeLabel(h.item);
      return APP.ui.ListRow({
        title: h.item.title || h.item.name,
        subtitle: pathText,
        href,
        accentColor: h.entry.color,
        rightHtml: h.item.page ? '<span class="mono">' + APP.util.escapeHtml(h.item.page) + '</span>' : ''
      });
    }).join('');

    box.querySelectorAll('a.list-row').forEach((a) => {
      a.addEventListener('click', () => closeSearchModal());
    });
  }

  function hydrateShellIcons() {
    const pairs = [
      ['topLogoIcon', 'layers', ''],
      ['openSearchBtn', 'search', ''],
      ['openSettingsBtn', 'settings', ''],
      ['searchModalIcon', 'search', ''],
      ['closeSvgModalBtn', 'close', '']
    ];
    pairs.forEach(([id, name, cls]) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = APP.icons.svg(name, cls);
    });
    document.querySelectorAll('[data-close-search].icon-btn').forEach((btn) => {
      btn.innerHTML = APP.icons.svg('close');
    });
  }

  function bindGlobalEvents() {
    const openSearchBtn = document.getElementById('openSearchBtn');
    if (openSearchBtn) openSearchBtn.addEventListener('click', openSearchModal);

    document.querySelectorAll('[data-close-search]').forEach((el) => {
      el.addEventListener('click', closeSearchModal);
    });

    document.querySelectorAll('[data-close-svg-modal]').forEach((el) => {
      el.addEventListener('click', closeSvgModal);
    });

    const searchInput = document.getElementById('searchModalInput');
    if (searchInput) {
      searchInput.addEventListener('input', () => renderSearchResults(searchInput.value));
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const first = document.querySelector('#searchModalResults a.list-row');
          if (first) {
            e.preventDefault();
            closeSearchModal();
            APP.router.navigate(first.getAttribute('href'));
          }
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchModal();
      } else if (e.key === 'Escape') {
        closeSearchModal();
        closeSvgModal();
        APP.ui.closeBottomSheet();
      }
    });
  }

  function boot() {
    APP.store.migrateLegacy();
    hydrateShellIcons();
    applyTheme(APP.store.getGlobalSettings().theme);
    bindGlobalEvents();
    APP.router.start();
  }

  APP.app = {
    applyTheme,
    openSvgModal,
    closeSvgModal,
    openSearchModal,
    closeSearchModal
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
