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
    const active = navId === id ||
      (navId === 'cases' && (id === 'cases' || ['alpoge', 'lavrenko'].includes(route.id))) ||
      (navId === 'news' && route.id.startsWith('news-'));
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  if (target && target !== route && route.contains(target)) {
    requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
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
  for (const time of document.querySelectorAll('[data-relative-date]')) {
    const event = Date.parse(time.dateTime + 'T00:00:00Z');
    const days = Math.max(0, Math.floor((today - event) / 86400000));
    time.textContent = days === 0 ? 'Today' : days === 1 ? 'Yesterday' :
      days < 31 ? days + ' days ago' : dateFormat.format(event);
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

// Recovery calculator: native inputs and outputs, with a single calculation path.
const recoveryInput = document.getElementById('recovery-amount');
const traditionalInput = document.getElementById('traditional-fee');
const leanInput = document.getElementById('lean-fee');
const moneyFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
});
const formatMoney = value => moneyFormat.format(value);
const calculatorOutputs = Object.fromEntries(
  ['recovery-value', 'traditional-rate', 'lean-rate', 'traditional-result',
    'lean-result', 'fee-savings', 'lean-bar'].map(id => [id, document.getElementById(id)])
);

function updateRecoveryCalculator() {
  const recovery = Number(recoveryInput.value);
  const traditional = Number(traditionalInput.value);
  const lean = Number(leanInput.value);
  calculatorOutputs['recovery-value'].textContent = formatMoney(recovery);
  calculatorOutputs['traditional-rate'].textContent = traditional + '%';
  calculatorOutputs['lean-rate'].textContent = lean + '%';
  calculatorOutputs['traditional-result'].textContent = formatMoney(recovery * traditional / 100);
  calculatorOutputs['lean-result'].textContent = formatMoney(recovery * lean / 100);
  calculatorOutputs['fee-savings'].textContent = formatMoney(recovery * (traditional - lean) / 100);
  calculatorOutputs['lean-bar'].style.width = (100 * lean / traditional) + '%';
}

for (const input of [recoveryInput, traditionalInput, leanInput]) {
  input.addEventListener('input', updateRecoveryCalculator);
}
updateRecoveryCalculator();
