(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const query = byId('query'), topic = byId('topic'), status = byId('status');
  const rows = [...document.querySelectorAll('tr.record')];
  const normalise = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  function update() {
    // Treat a pasted link solely as text, giving an edition precedence over its folder.
    const raw = query.value.trim();
    const text = raw.split(/[?#]/)[0].replace(/\/+$/, '').replace(/\/index\.html?$/i, '');
    const token = text.split('/').pop().replace(/\.(?:pdf|html?)$/i, '').toUpperCase();
    const edition = token.match(/^[A-Z]{2}(\d{5})[A-Z]?$/);
    const family = token.match(/^(?:FIPA[ -]?)?(\d{1,5})$/);
    const number = edition?.[1] || family?.[1].padStart(5, '0');
    const terms = normalise(raw).split(' ');
    const hasOriginal = number && rows.some(row => row.dataset.number === number);
    let shown = 0, message = '';
    for (const row of rows) {
      const d = row.dataset;
      const successor = number && !hasOriginal && d.supersedes.split(' ').includes(number);
      const haystack = normalise([d.title, d.id, d.alias, d.topic].join(' '));
      const match = number ? d.number === number || successor :
        !raw || (terms[0] && terms.every(term => haystack.includes(term)));
      row.hidden = !match || (!!topic.value && topic.value !== d.topic) ||
        (!!status.value && status.value !== d.status);
      if (row.hidden) continue;
      shown++;
      if (successor) {
        message = 'FIPA ' + number + ' is absent from this collection. Showing its documented successors only.';
      } else if (edition && token !== d.id) {
        message = token === d.alias
          ? 'The cover reads ' + token + '. The saved file is ' + d.id + '. No separate edition has been verified.'
          : 'The requested edition ' + token + ' is unavailable. The related file below is ' + d.id + '.';
      } else if (number && d.id !== d.alias) {
        message = 'The filename is ' + d.id + ' and the cover reads ' + d.alias + '. See the record for details.';
      }
    }
    if (!shown && (number === '00007' || number === '00025')) {
      message = 'References to FIPA ' + number + ' survive, but no standalone document was saved in this collection.';
    }
    byId('notice').textContent = message;
    byId('notice').hidden = !message;
    byId('empty').hidden = shown !== 0;
    byId('count').textContent = shown + (shown === 1 ? ' specification' : ' specifications');
  }

  query.addEventListener('input', update);
  query.form?.addEventListener('submit', e => { e.preventDefault(); update(); });
  for (const select of [topic, status]) select.addEventListener('change', update);
  byId('clear').addEventListener('click', e => {
    e.preventDefault();
    query.value = topic.value = status.value = '';
    update();
    query.focus();
  });
  const supplied = new URLSearchParams(location.search).get('q');
  if (supplied !== null) query.value = supplied;
  update();
})();
