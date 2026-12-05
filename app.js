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

  const heading = route.querySelector('h1');
  document.title = route.id === 'home'
    ? 'Lean Litigation — T-shirts vs. Corporate Suits'
    : heading.innerText.replace(/\s+/g, ' ').trim() + ' | Lean Litigation';
  for (const link of navLinks) {
    const navId = link.hash.slice(1);
    const active = navId === id ||
      (navId === 'cases' && ['alpoge', 'lavrenko'].includes(route.id)) ||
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

window.addEventListener('hashchange', () => render({ focus: true }));
window.addEventListener('focus', updateNewsDates);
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
