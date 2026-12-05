// Routes are defined by the semantic HTML, not a second hard-coded page list.
const main = document.querySelector('main');
const routes = [...main.querySelectorAll(':scope > .route')];
const routeById = new Map(routes.map(route => [route.id, route]));
const navLinks = [...document.querySelectorAll('.app-bar nav a')];
const home = routeById.get('home');
const titleSuffix = 'A PeaceTech VC project · Israel';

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
  document.title = heading.innerText.replace(/\s+/g, ' ').trim() + ' | ' + titleSuffix;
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
