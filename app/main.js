// DealHound: a Black Friday deal finder. The deals are in data.js, so the site
// needs no network to show them; each deal links out to its store.
//
//   #/                 the board, with search and filters
//   #/?cat=Audio&...   the board with filters applied (state lives in the hash)
//   #/deal/<id>        one deal, with its verdict and evidence
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, categories, stores } from './data.js';
import { listPage, dealPage, missing, stateHash } from './views.js';

const app = document.getElementById('app');

const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

function readState() {
  const p = new URLSearchParams(location.hash.replace(/^#\/\??/, ''));
  return {
    cat: p.get('cat') || '',
    store: p.get('store') || '',
    min: p.get('min') || '',
    price: p.get('price') || '',
    signal: p.get('signal') || '',
    sort: p.get('sort') || 'discount',
    q: p.get('q') || '',
  };
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  const min = state.min ? Number(state.min) : 0;
  let shown = deals.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.signal && d.signal !== state.signal) return false;
    if (percentOff(d) < min) return false;
    if (state.price === 'under50' && d.price >= 50) return false;
    if (state.price === '50-100' && (d.price < 50 || d.price >= 100)) return false;
    if (state.price === '100-250' && (d.price < 100 || d.price >= 250)) return false;
    if (state.price === '250plus' && d.price < 250) return false;
    if (q && `${d.title} ${d.store} ${d.category}`.toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    saved: (a, b) => b.was - b.price - (a.was - a.price),
  };
  shown = [...shown].sort(by[state.sort] || by.discount);
  return shown;
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DealHound`;
    app.innerHTML = found ? dealPage(found, deals) : missing();
  } else {
    const state = readState();
    const shown = applyFilters(state);
    document.title = 'DealHound · Black Friday Deal Finder';
    app.innerHTML = listPage(state, shown, deals, categories, stores);
    const q = app.querySelector('#q');
    q.addEventListener('input', () => {
      location.hash = `#/${stateHash({ ...state, q: q.value })}`;
    });
    const go = (patch) => {
      location.hash = `#/${stateHash({ ...state, ...patch })}`;
    };
    app.querySelector('#store').addEventListener('change', (e) => go({ store: e.target.value }));
    app.querySelector('#min').addEventListener('change', (e) => go({ min: e.target.value }));
    app.querySelector('#price').addEventListener('change', (e) => go({ price: e.target.value }));
    app.querySelector('#signal').addEventListener('change', (e) => go({ signal: e.target.value }));
    app.querySelector('#sort').addEventListener('change', (e) => go({ sort: e.target.value }));
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
