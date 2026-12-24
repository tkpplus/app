/** Navegación con flechas (control remoto o teclado), al estilo de una app de TV. */
const SELECTOR = 'a[href], button:not(:disabled), input:not(:disabled), select, [tabindex="0"]';
const esTV = /Tizen|Web0S|SMART-TV|SmartTV|AFT[A-Z]|GoogleTV|Android TV|BRAVIA/i.test(navigator.userAgent);

export function mejorCandidato(de: DOMRect, dir: string, rects: { r: DOMRect; i: number }[]) {
  let mejor = -1, puntos = Infinity;
  const cx = de.left + de.width / 2, cy = de.top + de.height / 2;
  for (const { r, i } of rects) {
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const horiz = dir === 'ArrowLeft' || dir === 'ArrowRight';
    const avance = dir === 'ArrowRight' ? r.left - de.right : dir === 'ArrowLeft' ? de.left - r.right : dir === 'ArrowDown' ? r.top - de.bottom : de.top - r.bottom;
    if (avance < -6) continue;
    if (horiz && (r.bottom <= de.top + 4 || r.top >= de.bottom - 4)) continue; // izquierda/derecha no cambia de fila
    const cruce = horiz ? Math.abs(y - cy) : Math.max(0, Math.max(r.left - de.right, de.left - r.right)) * 2 + Math.abs(x - cx) * 0.2;
    const p = Math.max(0, avance) * (horiz ? 1 : 3) + cruce;
    if (p < puntos) { puntos = p; mejor = i; }
  }
  return mejor;
}

export function activarFlechas() {
  if (esTV) document.documentElement.classList.add('tv');
  const tecla = (e: KeyboardEvent) => {
    if (!/^Arrow/.test(e.key) || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const a = document.activeElement as HTMLElement | null;
    // Sin foco previo, las flechas siguen desplazando la página como en cualquier sitio.
    if (!esTV && (!a || a === document.body || a.tagName === 'MAIN')) return;
    if (a?.closest('[data-flechas-propias]') || a?.tagName === 'IFRAME' || a?.tagName === 'SELECT') return;
    if (a instanceof HTMLInputElement && (a.type === 'range' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
    const raiz = document.querySelector('dialog[open]') ?? document;
    const todos = [...raiz.querySelectorAll<HTMLElement>(SELECTOR)].filter((el) => el !== a && el.checkVisibility({ visibilityProperty: true }) && el.tabIndex >= 0);
    if (!a || a === document.body) { todos[0]?.focus(); e.preventDefault(); return; }
    const i = mejorCandidato(a.getBoundingClientRect(), e.key, todos.map((el, i) => ({ r: el.getBoundingClientRect(), i })));
    if (i < 0) return;
    e.preventDefault();
    todos[i].focus({ preventScroll: true });
    todos[i].scrollIntoView({ block: e.key === 'ArrowUp' || e.key === 'ArrowDown' ? 'center' : 'nearest', inline: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  window.addEventListener('keydown', tecla);
  return () => window.removeEventListener('keydown', tecla);
}
