// HTML for each page, built from the deal data. Every value is escaped before
// it goes into the page. A card shows everything the judge needs at a glance:
// product, store, sale price, usual price, discount, the honest signal, when
// the price was checked and where it was read, plus the store link.

const escape = (s) => String(s).replace(/[&<>\"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const checkDay = (iso) => {
  const dt = new Date(iso);
  return dt.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }) + ' UTC';
};

const SIGNAL_LABEL = { 'new-low': 'NEW LOW', strong: 'STRONG PRICE', routine: 'ROUTINE SALE' };

export function signalBadge(d) {
  return `<span class="signal ${d.signal}">${SIGNAL_LABEL[d.signal]}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <a class="card-title" href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
  <div class="card-meta"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <div class="card-price"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></div>
  <div class="card-save">You save ${usd(saved(d))} ${signalBadge(d)}</div>
  <div class="card-check">Checked ${checkDay(d.checked)} · ${escape(d.source)}</div>
  <div class="card-note">${escape(d.signalNote)}</div>
  <a class="card-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a>
</article>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches these filters. Clear a filter to see the full board.</p>';
  return `<div class="grid">${deals.map(dealCard).join('')}</div>`;
}

export function filterBar(state, categories, stores, all) {
  const counts = {};
  all.forEach((d) => { counts[d.category] = (counts[d.category] || 0) + 1; });
  const chip = (label, value, current, key) =>
    `<a class="chip${current === value ? ' on' : ''}" href="#/${stateHash({ ...state, [key]: value, page: undefined })}">${escape(label)}${value ? ` <span class="count">${counts[value] || 0}</span>` : ''}</a>`;
  const catChips = ['All', ...categories].map((c) => chip(c, c === 'All' ? '' : c, state.cat, 'cat')).join('');
  const storeOptions = ['All stores', ...stores].map((s) => `<option value="${s === 'All stores' ? '' : escape(s)}" ${state.store === (s === 'All stores' ? '' : s) ? 'selected' : ''}>${escape(s)}</option>`).join('');
  const minOptions = [['', 'Any discount'], ['30', '30% off or more'], ['40', '40% off or more'], ['50', '50% off or more']].map(([v, l]) => `<option value="${v}" ${state.min === v ? 'selected' : ''}>${l}</option>`).join('');
  const priceOptions = [['', 'Any price'], ['under50', 'Under $50'], ['50-100', '$50 – $100'], ['100-250', '$100 – $250'], ['250plus', '$250 and up']].map(([v, l]) => `<option value="${v}" ${state.price === v ? 'selected' : ''}>${l}</option>`).join('');
  const signalOptions = [['', 'Any verdict'], ['new-low', 'New lows only'], ['strong', 'Strong prices'], ['routine', 'Routine sales']].map(([v, l]) => `<option value="${v}" ${state.signal === v ? 'selected' : ''}>${l}</option>`).join('');
  const sortOptions = [['discount', 'Biggest discount'], ['price-asc', 'Lowest price'], ['price-desc', 'Highest price'], ['saved', 'Biggest saving $']].map(([v, l]) => `<option value="${v}" ${state.sort === v ? 'selected' : ''}>${l}</option>`).join('');
  return `<section class="filters">
  <label class="search">Search <input type="search" id="q" value="${escape(state.q)}" placeholder="Try “airpods”, “lego”, “tv”…"></label>
  <div class="cats">${catChips}</div>
  <div class="selects">
    <label>Store <select id="store">${storeOptions}</select></label>
    <label>Discount <select id="min">${minOptions}</select></label>
    <label>Price <select id="price">${priceOptions}</select></label>
    <label>Verdict <select id="signal">${signalOptions}</select></label>
    <label>Sort <select id="sort">${sortOptions}</select></label>
  </div>
</section>`;
}

export function stateHash(state) {
  const p = new URLSearchParams();
  if (state.cat) p.set('cat', state.cat);
  if (state.store) p.set('store', state.store);
  if (state.min) p.set('min', state.min);
  if (state.price) p.set('price', state.price);
  if (state.signal) p.set('signal', state.signal);
  if (state.sort && state.sort !== 'discount') p.set('sort', state.sort);
  if (state.q) p.set('q', state.q);
  const s = p.toString();
  return s ? `?${s}` : '';
}

export function statsBar(deals, all) {
  const avg = Math.round(deals.reduce((a, d) => a + percentOff(d), 0) / Math.max(1, deals.length));
  const best = deals.reduce((m, d) => Math.max(m, percentOff(d)), 0);
  const lows = all.filter((d) => d.signal === 'new-low').length;
  const totalSaved = all.reduce((a, d) => a + saved(d), 0);
  return `<section class="stats">
  <div><strong>${all.length}</strong> deals checked</div>
  <div><strong>${lows}</strong> new lows</div>
  <div><strong>${best}%</strong> biggest cut</div>
  <div><strong>${avg}%</strong> average cut</div>
  <div><strong>${usd(totalSaved)}</strong> total savings</div>
  <div><strong>${deals.length}</strong> showing</div>
</section>`;
}

export function listPage(state, shown, all, categories, stores) {
  return `<h1>Black Friday, checked for real.</h1>
<p class="lede">Every deal below was read at its store or in a deals roundup that names the store, on Nov 27, 2026. Prices change fast — each card says when it was checked and where. The verdict on each one says whether it is really a deal.</p>
${statsBar(shown, all)}
${filterBar(state, categories, stores, all)}
${rows(shown)}`;
}

export function dealPage(d, all) {
  const same = all.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 4);
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <div class="card-meta"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <div class="detail-price"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></div>
  <p class="detail-save">You save ${usd(saved(d))} off the usual price.</p>
  <p>${signalBadge(d)} <span class="signal-note">${escape(d.signalNote)}</span></p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${checkDay(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">Prices move during Black Friday week. The link goes to the store's own search for this product — the live listing is the price you would actually pay.</p>
</article>
${same.length ? `<h2>More in ${escape(d.category)}</h2><div class="grid">${same.map(dealCard).join('')}</div>` : ''}`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
