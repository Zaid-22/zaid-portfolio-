'use strict';
const themeToggle = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');
function displayTheme(light) {
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  themeColor.content = light ? '#f6f8f3' : '#0e1011';
  const action = light ? 'Switch to dark mode' : 'Switch to light mode';
  themeToggle.setAttribute('aria-label', action);
  themeToggle.title = action;
}
displayTheme(document.documentElement.dataset.theme === 'light');
themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
  displayTheme(document.documentElement.dataset.theme !== 'light');
  try {
    localStorage.setItem('zaid-theme', document.documentElement.dataset.theme);
  } catch {
    /* The current page still works when storage is blocked. */
  }
});
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
function closeMenu(returnFocus = false) {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.querySelector('span').textContent = 'Menu';
  navLinks.classList.remove('open');
  if (returnFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  const opening = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(opening));
  menuButton.querySelector('span').textContent = opening ? 'Close' : 'Menu';
  navLinks.classList.toggle('open', opening);
});
navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => closeMenu()));
// Close the disclosure when Tab or Shift+Tab moves beyond its controls.
document.addEventListener('focusin', (event) => {
  if (
    menuButton.getAttribute('aria-expanded') === 'true' &&
    !menuButton.contains(event.target) &&
    !navLinks.contains(event.target)
  )
    closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') closeMenu(true);
});
document.addEventListener('click', (event) => {
  if (menuButton.getAttribute('aria-expanded') === 'true' && !event.target.closest('.site-header'))
    closeMenu();
});
window.matchMedia('(min-width: 621px)').addEventListener('change', (event) => {
  if (event.matches) closeMenu();
});
const links = [...navLinks.querySelectorAll('a[href^="#"]')];
const sections = links.map((link) => document.querySelector(link.getAttribute('href')));
let framePending = false;
function updateActiveSection() {
  let active = null;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.42) active = section.id;
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = 'contact';
  for (const link of links) {
    if (link.getAttribute('href') === '#' + active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  framePending = false;
}
window.addEventListener(
  'scroll',
  () => {
    if (!framePending) {
      framePending = true;
      requestAnimationFrame(updateActiveSection);
    }
  },
  { passive: true },
);
window.addEventListener('resize', updateActiveSection);
updateActiveSection();
const copyButton = document.querySelector('.copy-email');
const copyStatus = document.querySelector('.copy-status');
let copyReset;
copyButton.addEventListener('click', async () => {
  clearTimeout(copyReset);
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText('ZaidAsaireh@gmail.com');
    copyButton.querySelector('span').textContent = 'Copied';
    copyStatus.textContent = 'Email address copied to your clipboard.';
    copyReset = setTimeout(() => {
      copyButton.querySelector('span').textContent = 'Copy email';
      copyStatus.textContent = '';
    }, 5000);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('.email-link span'));
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
    copyStatus.textContent =
      'Email selected. Use your device’s Copy command, or tap the email to open your mail app.';
  }
});

for (const figure of document.querySelectorAll('.project figure')) {
  const picker = figure.querySelector('.screen-picker');
  const link = figure.querySelector('.preview');
  const thumbnail = link.querySelector('img');
  const buttons = picker.querySelectorAll('button');
  let outgoing;
  picker.hidden = false;

  // Keep vertical scrolling and pinch zoom native. A horizontal swipe changes views.
  let start;
  let swiped = false;
  link.addEventListener(
    'click',
    (event) => {
      if (swiped && event.detail) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true,
  );
  link.addEventListener('pointerdown', (event) => {
    swiped = false;
    start = event.isPrimary && event.pointerType === 'touch' ? event : null;
  });
  link.addEventListener('pointercancel', () => {
    start = null;
  });
  link.addEventListener('pointerup', (event) => {
    if (!start || start.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const current = [...buttons].findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    buttons[(current + (dx < 0 ? 1 : -1) + buttons.length) % buttons.length].click();
    // Some touch browsers also dispatch a click at the end of the swipe.
    swiped = true;
  });
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      for (const choice of buttons) choice.setAttribute('aria-pressed', String(choice === button));
      outgoing?.remove();
      if (!reduceMotion.matches && thumbnail.naturalWidth) {
        const previous = thumbnail.cloneNode();
        previous.alt = '';
        previous.removeAttribute('loading');
        previous.className = 'outgoing';
        link.append(previous);
        outgoing = previous;
      }
      link.href = thumbnail.src = button.dataset.src;
      thumbnail.alt = button.dataset.alt;
      const previous = outgoing;
      if (previous) {
        thumbnail
          .decode()
          .then(() => {
            if (!previous.isConnected || reduceMotion.matches) return;
            return previous.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-out' })
              .finished;
          })
          .catch(() => {})
          .finally(() => previous.remove());
      }
    });
  }
}

const preview = document.querySelector('dialog');
if (preview.showModal) {
  const viewport = preview.querySelector('#image-viewport');
  const image = viewport.querySelector('img');
  const zoom = preview.querySelector('.zoom');
  const title = preview.querySelector('h2');

  let focalX = 0.5,
    focalY = 0.5;
  function setZoom(enlarged, x = focalX, y = focalY) {
    viewport.classList.toggle('zoomed', enlarged);
    zoom.textContent = enlarged ? 'Fit image' : 'Zoom in';
    viewport.setAttribute(
      'aria-label',
      enlarged ? 'Zoomed screenshot. Swipe or use arrow keys to pan.' : 'Project screenshot',
    );
    if (enlarged) {
      viewport.scrollLeft = image.clientWidth * x - viewport.clientWidth / 2;
      viewport.scrollTop = image.clientHeight * y - viewport.clientHeight / 2;
    }
  }

  for (const link of document.querySelectorAll('.preview')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const selected = link.closest('figure').querySelector('[aria-pressed="true"]');
      focalX = Number(selected.dataset.x ?? 0.5);
      focalY = Number(selected.dataset.y ?? 0.5);
      title.textContent = link.closest('article').querySelector('h3').textContent;
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      setZoom(false);
      preview.showModal();
    });
  }
  zoom.addEventListener('click', () => {
    setZoom(!viewport.classList.contains('zoomed'));
    if (viewport.classList.contains('zoomed')) viewport.focus({ preventScroll: true });
  });
  image.addEventListener('click', (event) => {
    // Account for horizontal margins when the image is fitted to a short screen.
    const width = Math.min(image.clientWidth, (image.clientHeight * 1360) / 880);
    const left = (image.clientWidth - width) / 2;
    setZoom(
      !viewport.classList.contains('zoomed'),
      (event.offsetX - left) / width,
      event.offsetY / image.clientHeight,
    );
  });
  preview.querySelector('.close-preview').addEventListener('click', () => preview.close());
  preview.addEventListener('click', (event) => {
    if (event.target === preview) preview.close();
  });
}
