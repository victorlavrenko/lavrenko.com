// Routes are defined by the semantic HTML, not a second hard-coded page list.
const main = document.querySelector('main');
const routes = [...main.querySelectorAll(':scope > .route')];
const routeById = new Map(routes.map(route => [route.id, route]));
const navLinks = [...document.querySelectorAll('.app-bar nav a')];
const home = routeById.get('home');

function render({ focus = false } = {}) {
  const id = location.hash.slice(1) || 'home';
  if (id === main.id) {
    main.querySelector('.route:not([hidden]) h1')?.focus({ preventScroll: true });
    return;
  }
  const target = document.getElementById(id);
  const route = routeById.get(id) ?? target?.closest('.route') ?? home;
  for (const page of routes) page.hidden = page !== route;

  main.dataset.routed = '';
  const heading = route.querySelector('h1');
  document.title = route.id === 'home'
    ? 'Lean Litigation — T-shirts vs. Corporate Suits'
    : heading.innerText.replace(/\s+/g, ' ').trim() + ' | Lean Litigation';
  for (const link of navLinks) {
    const navId = link.hash.slice(1);
    const active = navId === id || navId === route.id ||
      (navId === 'cases' && (id === 'cases' || ['alpoge', 'lavrenko'].includes(route.id))) ||
      (navId === 'news' && route.id.startsWith('news-'));
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  if (target && target !== route && route.contains(target)) {
    requestAnimationFrame(() => {
      if (route.classList.contains('page')) {
        const appBar = document.querySelector('.app-bar');
        route.style.setProperty('--ld-scroll-offset', ((appBar?.getBoundingClientRect().height || 0) + 16) + 'px');
        if (focus) target.focus({ preventScroll: true });
        const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
        if (id === 'lean-top' || target === heading) window.scrollTo({ top: 0, behavior });
        else target.scrollIntoView({ block: 'start', behavior });
      } else target.scrollIntoView({ block: 'start' });
    });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (focus) heading.focus({ preventScroll: true });
  }
}

// The full article is authoritative for titles and dates; teaser copy is a no-JS fallback.
function syncNewsTeasers() {
  for (const title of document.querySelectorAll('[data-news-title]')) {
    const article = routeById.get(title.dataset.newsTitle);
    const source = article?.querySelector('h1');
    if (!source) continue;
    const text = source.textContent.replace(/\s+/g, ' ').trim() + (title.dataset.newsSuffix || '');
    // Rebuild inline technology links without copying headline-specific styling or IDs.
    const nodes = text.split(/(\bLean\b)/g).filter(Boolean).map(part => {
      if (part !== 'Lean') return document.createTextNode(part);
      const link = document.createElement('a');
      link.className = 'lean-link';
      link.href = '#lean';
      link.textContent = part;
      return link;
    });
    title.replaceChildren(...nodes);
    const date = article.querySelector('.article-date time');
    const teaserDate = title.closest('.linked-card')?.querySelector('time');
    if (date && teaserDate) {
      teaserDate.dateTime = date.dateTime;
      teaserDate.title = date.textContent.trim();
      if (!teaserDate.hasAttribute('data-relative-date')) teaserDate.textContent = date.textContent;
    }
  }
}

const calendarDay = date => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
});

function updateNewsDates() {
  const today = calendarDay(new Date());
  for (const row of document.querySelectorAll('[data-featured-days]')) {
    const published = Date.parse(row.dataset.featuredUntil + 'T00:00:00Z');
    const age = Math.floor((today - published) / 86400000);
    row.hidden = !Number.isFinite(age) || age < 0 || age >= Number(row.dataset.featuredDays);
  }
  for (const strip of document.querySelectorAll('.featured-news')) {
    strip.hidden = !strip.querySelector('.featured-news-row:not([hidden])');
  }
  for (const time of document.querySelectorAll('[data-relative-date]')) {
    const event = Date.parse(time.dateTime + 'T00:00:00Z');
    const days = Math.max(0, Math.floor((today - event) / 86400000));
    time.textContent = days === 0 ? 'Today' : days === 1 ? 'Yesterday' :
      days < 31 ? days + ' days ago' : dateFormat.format(event);
    if (time.classList.contains('featured-date')) {
      const words = ['today', 'yesterday', 'two days ago', 'three days ago', 'four days ago', 'five days ago', 'six days ago'];
      time.textContent = words[days] ?? (days + ' days ago');
    }
    const freshness = time.parentElement.querySelector('[data-freshness]');
    if (freshness) freshness.hidden = days > 2;
  }
}

document.querySelector('.skip-link').addEventListener('click', event => {
  const heading = main.querySelector('.route:not([hidden]) h1');
  if (!heading) return;
  event.preventDefault();
  heading.focus();
  heading.scrollIntoView({ block: 'start' });
});
window.addEventListener('hashchange', () => render({ focus: true }));
window.addEventListener('focus', updateNewsDates);
syncNewsTeasers();
updateNewsDates();
setInterval(updateNewsDates, 60000);
render();

// Illustrative funder economics; all inputs are hypothetical.
const capitalInput = document.getElementById('capital-amount');
const successInput = document.getElementById('success-rate');
const yearsInput = document.getElementById('recovery-years');
const moneyFormat = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
const formatMoney = value => moneyFormat.format(value);
const setOutput = (id, value) => { document.getElementById(id).textContent = value; };
function updateFunderCalculator() {
  const capital = Number(capitalInput.value);
  const probability = Number(successInput.value) / 100;
  const years = Number(yearsInput.value);
  const receipt = 3000000 * probability;
  const profit = receipt - capital;
  const annualized = (Math.pow(receipt / capital, 1 / years) - 1) * 100;
  setOutput('capital-value', formatMoney(capital));
  setOutput('success-value', successInput.value + '%');
  setOutput('years-value', years + (years === 1 ? ' year' : ' years'));
  setOutput('twin-profit', formatMoney(profit));
  setOutput('twin-return', annualized.toFixed(1) + '% annualized expected-value return proxy');
  setOutput('profit-difference', formatMoney(profit - 500000));
}
for (const input of [capitalInput, successInput, yearsInput]) {
  input.addEventListener('input', updateFunderCalculator);
}
updateFunderCalculator();
