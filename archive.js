(() => {
  const root = document.querySelector('.archive');
  const views = Array.from(root.querySelectorAll('.views a'));
  const query = document.getElementById('query');
  const year = document.getElementById('year');
  const result = document.getElementById('result');
  const filters = document.getElementById('filters');
  const reset = document.getElementById('reset');
  const normalized = text => text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\u3400-\u9fff]+/g, ' ').trim();

  const sections = views.map(link => {
    const section = document.querySelector(link.hash);
    const entries = Array.from(section.querySelectorAll('li'), element => {
      const yearGroup = element.closest('.year');
      const stamp = yearGroup ? yearGroup.querySelector('h3').textContent :
        element.querySelector('time').dateTime.slice(0, 4);
      const urls = Array.from(element.querySelectorAll('a[href]'), link => link.href);
      const text = normalized([element.innerText, ...urls, stamp].join(' '));
      return { element, stamp, text };
    });
    return { link, section, entries, groups: section.querySelectorAll('.year') };
  });
  let active;
  function filter() {
    // Treat versioned arXiv IDs and PDF links like their abstract pages.
    const input = query.value.trim().replace(/^(?:https?:\/\/(?:www\.)?arxiv\.org\/(?:abs|pdf)\/|arxiv:\s*)?((?:[a-z-]+\/\d{7}|\d{4}\.\d{4,5}))(?:v\d+)?(?:\.pdf)?(?:[?#].*)?$/i, '$1');
    const terms = normalized(input).split(/\s+/);
    let count = 0;
    for (const { element, stamp, text } of active.entries) {
      const show = (!year.value || stamp === year.value) && terms.every(term => text.includes(term));
      element.hidden = !show;
      if (show) count++;
    }
    for (const group of active.groups) group.hidden = !group.querySelector('li:not([hidden])');
    const kind = active.section.id === 'articles' ? 'journal article' : 'preprint';
    result.textContent = count === 0 ? 'No matches. Try another search or reset the filters.' :
      count + ' ' + kind + (count === 1 ? '' : 's') + (year.value ? ' in ' + year.value : '');
  }
  function showView() {
    const hash = window.location.hash;
    active = hash === '#preprints' ? sections[1] : sections[0];
    for (const view of sections) {
      view.section.hidden = view !== active;
      if (view === active) view.link.setAttribute('aria-current', 'true');
      else view.link.removeAttribute('aria-current');
    }
    const searchLabel = active.section.id === 'preprints' ? 'Title, author or arXiv ID' : 'Title, author, journal, DOI or arXiv ID';
    query.placeholder = active.section.id === 'articles' ? 'Title, author, DOI or arXiv ID' : searchLabel;
    query.setAttribute('aria-label', searchLabel);
    const years = new Set(active.entries.map(entry => entry.stamp));
    year.replaceChildren(new Option('All years', ''), ...Array.from(years, y => new Option(y, y)));
    query.value = '';
    filter();
    if (hash === '#articles' || hash === '#preprints') {
      document.getElementById('browse').scrollIntoView({behavior:'instant'});
    } else if (hash === '#earlier' || /^#articles-\d{4}$/.test(hash)) {
      document.getElementById(hash === '#earlier' ? 'articles-2024' : hash.slice(1))?.scrollIntoView({behavior:'instant'});
    }
  }
  for (const link of views) link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    showView();
  });
  query.addEventListener('input', filter);
  year.addEventListener('change', filter);
  reset.addEventListener('click', () => {
    query.value = '';
    year.value = '';
    filter();
    query.focus();
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#main') return;
    showView();
  });
  filters.hidden = false;
  root.classList.add('enhanced');
  showView();
  // Restore the toolbar after the browser performs its initial fragment jump.
  if (location.hash === '#preprints' || location.hash === '#articles') {
    window.addEventListener('load', () => document.getElementById('browse').scrollIntoView({behavior:'instant'}), {once:true});
  }
})();
