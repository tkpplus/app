import { type RefObject, useEffect, useRef, useState } from 'react';

interface YT { Player: new (el: HTMLElement, o: object) => Reproductor }
export interface Reproductor {
  playVideo(): void; pauseVideo(): void; seekTo(s: number, a: boolean): void; getCurrentTime(): number; getDuration(): number;
  getVideoLoadedFraction(): number; setVolume(v: number): void; mute(): void; unMute(): void; setPlaybackRate(r: number): void; destroy(): void;
  loadModule(m: string): void; unloadModule(m: string): void; getOptions(): string[] | undefined; getOption(m: string, o: string): unknown; setOption(m: string, o: string, v: object): void;
}
declare global { interface Window { YT?: YT; onYouTubeIframeAPIReady?: () => void } }

let api: Promise<YT> | null = null;
function cargar(): Promise<YT> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return (api ??= new Promise((ok, mal) => {
    window.onYouTubeIframeAPIReady = () => ok(window.YT!);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { api = null; s.remove(); mal(new Error('sin conexión')); };
    document.head.append(s);
  }));
}

interface Pista { languageCode: string }
export type Fase = 'cargando' | 'listo' | 'viendo' | 'esperando' | 'pausa' | 'fin' | 'error';

const poner = (r: Reproductor, si: boolean) => { try { if (si) r.loadModule('captions'); else r.unloadModule('captions'); } catch { /* sin subtítulos se sigue viendo */ } };

/** Monta un video de YouTube dentro de `caja` y expone su estado. Cada `id` nuevo crea un reproductor limpio. */
export function usarYouTube(caja: RefObject<HTMLDivElement | null>, id: string, desde: number, alAvanzar?: (t: number, d: number) => void, alListo?: (r: Reproductor) => void, subtitulos = false, mudo = false) {
  const [fase, setFase] = useState<Fase>('cargando');
  const [t, setT] = useState(0);
  const [d, setD] = useState(0);
  const [cargado, setCargado] = useState(0);
  const rep = useRef<Reproductor | null>(null);
  const aviso = useRef(alAvanzar); aviso.current = alAvanzar;
  const listo = useRef(alListo); listo.current = alListo;

  const sub = useRef(subtitulos); sub.current = subtitulos;

  useEffect(() => {
    let vivo = true, acabo = false, r: Reproductor | null = null, ultimo = 0, primera = true;
    setFase('cargando'); setT(desde); setD(0); setCargado(0);
    const hueco = document.createElement('div');
    caja.current?.append(hueco);
    const leer = () => { try { return [r!.getCurrentTime() || 0, r!.getDuration() || 0]; } catch { return [0, 0]; } };
    const guardar = () => { const [a, b] = leer(); if (b && Math.abs(a - ultimo) > 1) { ultimo = a; aviso.current?.(a, b); } };
    cargar().then((yt) => {
      if (!vivo) return;
      r = new yt.Player(hueco, {
        videoId: id, host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%',
        playerVars: { autoplay: 1, mute: mudo ? 1 : 0, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3, disablekb: 1, fs: 0, hl: 'es', start: Math.floor(desde), origin: location.origin },
        events: {
          onReady: () => { if (!vivo) return; rep.current = r; listo.current?.(r!); setD(leer()[1]); setFase((f) => (f === 'cargando' ? 'listo' : f)); },
          onStateChange: (e: { data: number }) => {
            if (!vivo) return;
            if (e.data === 1) { acabo = false; setFase('viendo'); setD(leer()[1]); if (primera) { primera = false; poner(r!, sub.current); setTimeout(() => { if (vivo && !sub.current) poner(r!, false); }, 900); } }
            if (e.data === 2) { setFase('pausa'); guardar(); }
            if (e.data === 3) setFase((f) => (f === 'viendo' ? 'esperando' : f));
            if (e.data === 0) { const x = leer()[1]; acabo = true; aviso.current?.(x, x); setT(x); setFase('fin'); }
          },
          // El módulo de subtítulos tarda en llegar; cuando avisa, se elige la pista en español que subió el canal.
          onApiChange: () => {
            if (!vivo) return;
            if (!sub.current) { poner(r!, false); return; } // YouTube a veces los enciende por su cuenta
            try {
              const es = (r!.getOption('captions', 'tracklist') as Pista[] | undefined)?.find((x) => x.languageCode.startsWith('es'));
              if (es) r!.setOption('captions', 'track', es);
            } catch { /* todavía no hay lista */ }
          },
          onError: () => vivo && setFase('error'),
        },
      });
    }).catch(() => vivo && setFase('error'));
    const reloj = setInterval(() => {
      if (!rep.current || !vivo || acabo) return;
      const [a] = leer(); setT(a); if (a - ultimo > 5) guardar();
      try { setCargado(rep.current.getVideoLoadedFraction() || 0); } catch { /* todavía no responde */ }
    }, 500);
    return () => { if (rep.current) guardar(); vivo = false; clearInterval(reloj); rep.current = null; try { r?.destroy(); } catch { /* ya no existe */ } hueco.remove(); if (caja.current) caja.current.querySelectorAll('iframe').forEach((x) => x.remove()); };
    // `desde` solo importa al montar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, caja]);

  useEffect(() => { if (rep.current) poner(rep.current, subtitulos); }, [subtitulos]);

  const andando = fase === 'viendo' || fase === 'esperando';
  return {
    fase, andando, t, d, cargado, rep,
    ir: (s: number) => { rep.current?.seekTo(Math.max(0, s), true); setT(Math.max(0, s)); },
    alternar: () => { if (andando) { rep.current?.pauseVideo(); if (fase === 'esperando') setFase('pausa'); } else rep.current?.playVideo(); },
  };
}
