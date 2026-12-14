// Socle documentation: search, current section in the contents, copy-link anchors.
(() => {
  const main = document.getElementById('content');
  if (!main) return;

  // ---------- Copy-link anchors ----------
  const toast = document.createElement('p');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  let toastTimer;
  const say = (text) => {
    toast.textContent = text;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1800);
  };

  const anchorTarget = (heading) => heading.id || heading.closest('.section-entry[id]')?.id || '';
  main.querySelectorAll('h2[id], h3[id], .section-entry[id] > h4').forEach((heading) => {
    const id = anchorTarget(heading);
    if (!id) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'anchor';
    button.textContent = '#';
    button.setAttribute('aria-label', `Copy the link to “${heading.textContent.trim()}”`);
    button.addEventListener('click', async () => {
      const url = `${location.origin}${location.pathname}#${id}`;
      history.replaceState(null, '', `#${id}`);
      try {
        await navigator.clipboard.writeText(url);
        say('Link copied');
      } catch {
        say('Link ready in the address bar');
      }
    });
    heading.appendChild(button);
  });

  // ---------- Current section in the contents ----------
  const tocLinks = [...document.querySelectorAll('.toc a[href^="#"]')];
  const byId = new Map(tocLinks.map((a) => [a.getAttribute('href').slice(1), a]));
  const sections = [...main.querySelectorAll(':scope > section[id]')];
  const mark = (id) => tocLinks.forEach((a) => (a === byId.get(id) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  if ('IntersectionObserver' in window && sections.length) {
    const visible = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
      const first = sections.find((s) => (visible.get(s.id) || 0) > 0);
      if (first) mark(first.id);
    }, { rootMargin: '-15% 0px -70% 0px', threshold: [0, 0.01] });
    sections.forEach((s) => io.observe(s));
  }

  // ---------- Search ----------
  const input = document.getElementById('doc-search');
  const list = document.getElementById('search-results');
  const status = document.getElementById('search-status');
  const toc = document.querySelector('.toc');
  if (!input || !list) return;

  const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const textOf = (nodes) => nodes.map((n) => n.innerText || n.textContent).join(' ').replace(/\s+/g, ' ').replace(/#\s*$/, '').trim();

  // Entries: every subsection heading with an id, every section entry, every FAQ question.
  const entries = [];
  sections.forEach((section) => {
    const crumb = section.querySelector('h2')?.firstChild?.textContent.trim() || '';
    const blocks = [];
    let current = { id: section.id, title: crumb, nodes: [] };
    [...section.children].forEach((child) => {
      if (child.matches('h3[id]')) {
        blocks.push(current);
        current = { id: child.id, title: child.firstChild.textContent.trim(), nodes: [] };
      } else if (child.matches('.section-entry[id]')) {
        blocks.push(current);
        const h = child.querySelector('h4');
        blocks.push({ id: child.id, title: h ? h.firstChild.textContent.trim() : '', nodes: [...child.children].filter((n) => n !== h) });
        current = { id: current.id, title: current.title, nodes: [] };
      } else if (child.matches('details')) {
        const q = child.querySelector('summary');
        if (!child.id) child.id = `faq-${fold(q.textContent).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48)}`;
        blocks.push({ id: child.id, title: q.textContent.trim(), nodes: [...child.children].filter((n) => n !== q), details: child });
      } else if (!child.matches('h2')) {
        current.nodes.push(child);
      }
    });
    blocks.push(current);
    blocks.forEach((b) => {
      if (!b.title) return;
      const text = textOf(b.nodes);
      entries.push({ ...b, crumb: b.title === crumb ? '' : crumb, text, hay: fold(`${b.title} ${text}`), titleHay: fold(b.title) });
    });
  });

  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const highlight = (s, terms) => {
    let out = escapeHtml(s);
    terms.forEach((t) => {
      if (t.length < 2) return;
      out = out.replace(new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<mark>$1</mark>');
    });
    return out;
  };
  const snippet = (text, terms) => {
    const f = fold(text);
    const at = Math.max(0, f.indexOf(terms[0]));
    const start = Math.max(0, at - 50);
    return (start > 0 ? '…' : '') + text.slice(start, start + 150) + (start + 150 < text.length ? '…' : '');
  };

  const run = () => {
    const q = fold(input.value.trim());
    list.innerHTML = '';
    if (!q) {
      status.textContent = '';
      toc.hidden = false;
      return;
    }
    const terms = q.split(/\s+/).filter(Boolean);
    const hits = entries
      .filter((e) => terms.every((t) => e.hay.includes(t)))
      .map((e) => ({ e, score: terms.reduce((n, t) => n + (e.titleHay.includes(t) ? 10 : 0) + (e.titleHay.startsWith(t) ? 5 : 0), 0) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    toc.hidden = hits.length > 0;
    status.textContent = hits.length ? `${hits.length === 10 ? 'Top 10' : hits.length} result${hits.length > 1 ? 's' : ''}` : 'No results. Try another word, or write to support.';
    hits.forEach(({ e }) => {
      const li = document.createElement('li');
      li.innerHTML = `<a href="#${e.id}"><span class="search__title">${highlight(e.title, terms)}</span>${e.crumb ? `<span class="search__crumb label">${escapeHtml(e.crumb)}</span>` : ''}<span class="search__snippet">${highlight(snippet(e.text, terms), terms)}</span></a>`;
      li.firstChild.addEventListener('click', () => {
        if (e.details) e.details.open = true;
        const target = document.getElementById(e.id);
        target?.classList.remove('is-hit');
        void target?.offsetWidth;
        target?.classList.add('is-hit');
      });
      list.appendChild(li);
    });
  };
  input.addEventListener('input', run);
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { input.value = ''; run(); }
    if (ev.key === 'ArrowDown') { list.querySelector('a')?.focus(); ev.preventDefault(); }
    if (ev.key === 'Enter') { list.querySelector('a')?.click(); ev.preventDefault(); }
  });
  list.addEventListener('keydown', (ev) => {
    const links = [...list.querySelectorAll('a')];
    const i = links.indexOf(document.activeElement);
    if (ev.key === 'ArrowDown' && i < links.length - 1) { links[i + 1].focus(); ev.preventDefault(); }
    if (ev.key === 'ArrowUp') { (i > 0 ? links[i - 1] : input).focus(); ev.preventDefault(); }
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      ev.preventDefault();
      input.focus();
    }
  });

  // Open a FAQ answer reached by its link.
  const openFromHash = () => {
    const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el && el.tagName === 'DETAILS') el.open = true;
  };
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();
