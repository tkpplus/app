import { useMemo, useState } from 'react';
import { LIBROS, type Pregunta } from '../lib/datos';
import { lecturas, trivia } from '../lib/lecturas';
import { anotarRecord } from '../lib/perfil';
import { Reto, barajar } from '../ui/Reto';

export default function GranReto({ id }: { id: string }) {
  const [tema, setTema] = useState<string | null>(null);
  const temas = useMemo(() => [
    ...trivia.map((t) => ({ t: t.tema === 'Parashá Semanal' ? 'La Torá' : t.tema, l: t.preguntas })),
    ...LIBROS.map((b) => ({ t: `Libro de ${b.nombre}`, l: lecturas.filter((p) => p.libro === b.id).flatMap((p) => p.preguntas) })),
  ].filter((t) => t.l.length >= 5), []);
  const preguntas = useMemo<Pregunta[]>(() => barajar(temas.find((t) => t.t === tema)?.l ?? []).slice(0, 10), [tema, temas]);
  if (!tema) return (
    <div className="pieza reto"><div className="trivia"><h2>¿De qué quieres que te pregunten?</h2><div className="opciones">{temas.map((t) => <button key={t.t} className="opcion" onClick={() => setTema(t.t)}>{t.t}</button>)}</div></div></div>
  );
  return <div className="pieza reto"><Reto preguntas={preguntas} alTerminar={(n) => anotarRecord(id, n)} salir={<button className="boton" onClick={() => setTema(null)}>Cambiar de tema</button>} /></div>;
}
