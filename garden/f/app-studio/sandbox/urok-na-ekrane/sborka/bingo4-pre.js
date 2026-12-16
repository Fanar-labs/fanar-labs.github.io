<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
<script>
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const ibtn = (cls, title, svg, fn) => { const b = el('button', cls); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); b.innerHTML = svg; b.addEventListener('click', e => { e.stopPropagation(); fn(e); }); return b; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'gtky-bingo-v3', FKEY = 'funclass-board';
  const SVG_PIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1h6l-1 5 3 3H3l3-3z" fill="currentColor"/><path d="M8 9v6" stroke="currentColor" stroke-width="1.6"/></svg>';
  const SVG_PEN = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 2.5l2.5 2.5L6 12.5H3.5V10z"/></svg>';
  const SVG_DIE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="5.3" cy="5.3" r="1.2" fill="currentColor"/><circle cx="10.7" cy="10.7" r="1.2" fill="currentColor"/><circle cx="8" cy="8" r="1.2" fill="currentColor"/></svg>';
