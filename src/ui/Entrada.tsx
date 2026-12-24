import { useEffect, useRef, useState } from 'react';

const CLAVE = 'tkp.plus.entrada';
/** La entrada se ve una vez por visita, al abrir la plataforma. Quien llega con un enlace a un video o a una lectura va directo. */
const toca = () => {
  try {
    if (sessionStorage.getItem(CLAVE)) return false;
    sessionStorage.setItem(CLAVE, '1');
  } catch { /* modo privado */ }
  return ['/', '/quien'].includes(location.pathname) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
};
const mostrar = toca();

/* Los tres tiempos, en milisegundos: los cuadritos arman las letras, la gota de vidrio las deja nítidas y la pantalla se abre. */
const ARMAR = 1350, GOTA = 1150, INICIO_GOTA = 1250, QUIETO = 450, ABRIR = 620;
const FIN = INICIO_GOTA + GOTA + QUIETO;

interface Cuadro { x: number; y: number; dx: number; dy: number; espera: number; giro: number; color: string }
const limitar = (n: number) => Math.min(1, Math.max(0, n));
const llegar = (n: number) => 1 - (1 - n) ** 4;
const suave = (n: number) => (n < 0.5 ? 2 * n * n : 1 - (-2 * n + 2) ** 2 / 2);
/** Azar que siempre da lo mismo, para que cada cuadro conserve su lugar entre un fotograma y otro. */
const azar = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

function animar(lienzo: HTMLCanvasElement, letras: HTMLImageElement, saltar: { cuando: number }, alAbrir: () => void, alTerminar: () => void) {
  const c = lienzo.getContext('2d')!;
  const punto = Math.min(2, window.devicePixelRatio || 1);
  const W = window.innerWidth, H = window.innerHeight;
  lienzo.width = W * punto; lienzo.height = H * punto;
  const ancho = Math.min(W * 0.74, 660), alto = ancho * (720 / 2218);
  const x0 = (W - ancho) / 2, y0 = (H - alto) / 2;
  const fondo = getComputedStyle(lienzo).getPropertyValue('--fondo').trim() || 'black';

  // Se leen las letras en una rejilla: cada casilla con tinta es un cuadrito de ese color.
  const cols = W < 600 ? 62 : 88, lado = ancho / cols, filas = Math.round(alto / lado);
  const mini = document.createElement('canvas'); mini.width = cols; mini.height = filas;
  const m = mini.getContext('2d', { willReadFrequently: true })!;
  m.drawImage(letras, 0, 0, cols, filas);
  const px = m.getImageData(0, 0, cols, filas).data;
  const cuadros: Cuadro[] = [];
  for (let f = 0; f < filas; f++) for (let k = 0; k < cols; k++) {
    const i = (f * cols + k) * 4;
    if (px[i + 3] < 110) continue;
    const n = f * cols + k, r = azar(n), a = azar(n + 0.5) * Math.PI * 2, lejos = (0.18 + azar(n + 0.25) * 0.5) * Math.max(W, H) * 0.6;
    cuadros.push({ x: x0 + k * lado, y: y0 + f * lado, dx: Math.cos(a) * lejos, dy: Math.sin(a) * lejos * 0.7,
      espera: (k / cols) * 0.34 + r * 0.2, giro: (r - 0.5) * 3, color: `rgb(${px[i]} ${px[i + 1]} ${px[i + 2]})` });
  }

  // Casillas de la pantalla, para abrirla al final desde el centro.
  const casilla = Math.max(38, Math.round(Math.max(W, H) / 26));
  const casillas: [number, number, number][] = [];
  for (let y = 0; y < H; y += casilla) for (let x = 0; x < W; x += casilla)
    casillas.push([x, y, limitar(Math.hypot(x + casilla / 2 - W / 2, y + casilla / 2 - H / 2) / Math.hypot(W / 2, H / 2)) * 0.62 + azar(x + y * 7.3) * 0.16]);

  const radio = alto * 0.86, cy = H / 2;
  const luz = (fuerza: number) => {
    const g = c.createRadialGradient(W / 2, cy, 0, W / 2, cy, ancho * 0.95);
    g.addColorStop(0, `rgb(245 196 99 / ${0.26 * fuerza})`); g.addColorStop(0.5, `rgb(200 120 50 / ${0.1 * fuerza})`); g.addColorStop(1, 'rgb(200 120 50 / 0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  };
  const gota = (cx: number, vida: number) => {
    // El vidrio: un velo claro, el borde que atrapa la luz y dos reflejos.
    c.save(); c.globalAlpha = vida;
    c.beginPath(); c.arc(cx, cy, radio, 0, Math.PI * 2);
    let g: CanvasGradient = c.createRadialGradient(cx - radio * 0.3, cy - radio * 0.4, radio * 0.1, cx, cy, radio);
    g.addColorStop(0, 'rgb(255 255 255 / .1)'); g.addColorStop(0.72, 'rgb(255 255 255 / .02)'); g.addColorStop(0.94, 'rgb(255 236 200 / .2)'); g.addColorStop(1, 'rgb(255 255 255 / .06)');
    c.fillStyle = g; c.fill();
    g = c.createLinearGradient(cx - radio, cy - radio, cx + radio, cy + radio);
    g.addColorStop(0, 'rgb(255 255 255 / .95)'); g.addColorStop(0.35, 'rgb(255 255 255 / .12)'); g.addColorStop(0.7, 'rgb(255 217 140 / .1)'); g.addColorStop(1, 'rgb(255 217 140 / .8)');
    c.strokeStyle = g; c.lineWidth = 1.6; c.stroke();
    c.lineCap = 'round'; c.lineWidth = Math.max(3, radio * 0.045); c.strokeStyle = 'rgb(255 255 255 / .5)';
    c.beginPath(); c.arc(cx, cy, radio * 0.88, Math.PI * 1.12, Math.PI * 1.36); c.stroke();
    c.lineWidth = Math.max(2, radio * 0.025); c.strokeStyle = 'rgb(255 217 140 / .4)';
    c.beginPath(); c.arc(cx, cy, radio * 0.9, Math.PI * 0.12, Math.PI * 0.32); c.stroke();
    c.restore();
  };

  let marco = 0, inicio = 0, abierta = false;
  const pintar = (ahora: number) => {
    inicio ||= ahora;
    const t = ahora - inicio;
    if (saltar.cuando < 0) saltar.cuando = t; // tocaron la pantalla: se abre desde donde va
    const abre = Math.min(FIN, saltar.cuando);
    const salida = limitar((t - abre) / ABRIR);
    if (salida > 0 && !abierta) { abierta = true; alAbrir(); }
    c.setTransform(punto, 0, 0, punto, 0, 0);
    c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    c.fillStyle = fondo; c.fillRect(0, 0, W, H);
    luz(llegar(limitar(t / 1600)));

    const paso = limitar((t - INICIO_GOTA) / GOTA);
    const cx = x0 - radio * 1.1 + suave(paso) * (ancho + radio * 2.2);
    const hay = paso > 0 && paso < 1;

    c.save(); c.globalAlpha = 1 - limitar(salida * 2.4);
    // Detrás de la gota ya se leen las letras de verdad.
    if (paso > 0) {
      c.save(); c.beginPath(); c.rect(0, 0, paso === 1 ? W : cx, H); c.clip();
      if (hay) { c.beginPath(); c.rect(0, 0, W, H); c.arc(cx, cy, radio, 0, Math.PI * 2, true); c.clip(); }
      c.drawImage(letras, x0, y0, ancho, alto); c.restore();
    }
    const base = c.globalAlpha;
    if (paso < 1) for (const q of cuadros) {
      const e = llegar(limitar((t / ARMAR - q.espera) / 0.46));
      if (e <= 0) continue;
      let x = q.x + lado / 2 + q.dx * (1 - e), y = q.y + lado / 2 + q.dy * (1 - e), s = lado * (0.86 + (1 - e) * 1.5);
      if (hay) {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) / radio;
        if (d >= 1) { if (x < cx) continue; } else {
          // Refracción: el centro se agranda y el borde se comprime, como en una gota de agua.
          const k = 1 + 0.42 * (1 - d * d);
          x = cx + dx * k * (1 - 0.1 * d); y = cy + dy * k * (1 - 0.1 * d); s = lado * k * 0.96;
        }
      }
      c.globalAlpha = base * (0.12 + 0.88 * e * e); c.fillStyle = q.color;
      if (e < 0.995) { c.save(); c.translate(x, y); c.rotate(q.giro * (1 - e)); c.fillRect(-s / 2, -s / 2, s, s); c.restore(); }
      else c.fillRect(x - s / 2, y - s / 2, s, s);
    }
    c.globalAlpha = base;
    if (hay) gota(cx, Math.min(1, paso * 6, (1 - paso) * 6));
    c.restore();

    if (salida > 0) {
      // Cada casilla se encoge hasta desaparecer y deja ver la página.
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'black';
      for (const [x, y, d] of casillas) {
        const e = limitar((salida - d * 0.8) / 0.36); if (e <= 0) continue;
        const s = (casilla + 1) * llegar(e); c.fillRect(x + (casilla - s) / 2, y + (casilla - s) / 2, s, s);
      }
      c.globalCompositeOperation = 'source-over';
    }
    if (salida >= 1) { alTerminar(); return; }
    marco = requestAnimationFrame(pintar);
  };
  marco = requestAnimationFrame(pintar);
  return () => cancelAnimationFrame(marco);
}

export function Entrada() {
  const [fase, setFase] = useState<'entra' | 'sale' | 'no'>(mostrar ? 'entra' : 'no');
  const lienzo = useRef<HTMLCanvasElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const saltar = useRef({ cuando: Infinity });
  const pasar = () => { if (saltar.current.cuando === Infinity) saltar.current.cuando = -1; };

  useEffect(() => {
    if (!mostrar) return;
    boton.current?.focus({ preventScroll: true });
    let vivo = true, parar = () => {};
    const letras = new Image();
    const fuera = () => { if (vivo) setFase('no'); };
    letras.onload = () => { if (vivo && lienzo.current) parar = animar(lienzo.current, letras, saltar.current, () => setFase('sale'), fuera); };
    letras.onerror = fuera;
    letras.src = '/media/tkpplus.svg';
    // Si la pestaña está escondida no hay fotogramas: la entrada nunca debe quedarse tapando la página.
    const tope = setTimeout(fuera, FIN + ABRIR + 2500);
    window.addEventListener('keydown', pasar);
    return () => { vivo = false; parar(); clearTimeout(tope); window.removeEventListener('keydown', pasar); };
  }, []);

  if (fase === 'no') return null;
  return (
    <div className={`entrada-tkp ${fase}`} onClick={pasar}>
      <canvas ref={lienzo} aria-hidden />
      <button ref={boton} className="boton">Entrar</button>
    </div>
  );
}
