import { useEffect, useRef, useState } from 'react';

/** Voz del propio dispositivo. Si no hay una voz del idioma, el botón no aparece. */
export function usarVoz(idioma: string) {
  const [voz, setVoz] = useState<SpeechSynthesisVoice | null>(null);
  const [hablando, setHablando] = useState(false);
  const turno = useRef(0);
  useEffect(() => {
    const s = window.speechSynthesis; if (!s) return;
    const f = () => { const l = s.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(idioma)); setVoz(l.find((v) => /MX|US|419/i.test(v.lang)) ?? l[0] ?? null); };
    f(); s.addEventListener?.('voiceschanged', f);
    return () => { s.removeEventListener?.('voiceschanged', f); turno.current++; s.cancel(); };
  }, [idioma]);
  const callar = () => { turno.current++; speechSynthesis.cancel(); setHablando(false); };
  const decir = (partes: string[]) => {
    callar(); if (!voz) return;
    const mio = turno.current;
    setHablando(true);
    // Un párrafo a la vez: Chrome corta las lecturas largas.
    const seguir = (i: number) => {
      if (mio !== turno.current) return;
      if (i >= partes.length) { setHablando(false); return; }
      const u = new SpeechSynthesisUtterance(partes[i]); u.voice = voz; u.lang = voz.lang; u.rate = 0.92;
      u.onend = () => seguir(i + 1); u.onerror = () => { if (mio === turno.current) setHablando(false); };
      speechSynthesis.speak(u);
    };
    seguir(0);
  };
  return { hay: !!voz, hablando, decir, callar };
}
