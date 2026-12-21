// Letrero que explica un indicador en palabras simples (A113). Hecho por Claude como excepción de zona; Gemini lo pule.
// Se abre al pasar el mouse, al enfocar con el teclado o al tocar (móvil); Escape lo cierra. Se dibuja en un portal con
// posición fija para que no lo recorten las tablas con desplazamiento. Todo el texto se pinta como texto, nunca como HTML.
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface Explicacion {
  termino: string;
  simple: string;
  para_que: string;
  por_que: string;
  mejora: string;
}

const SECCIONES: [keyof Explicacion, string][] = [
  ['simple', 'Qué es'],
  ['para_que', 'Para qué sirve'],
  ['por_que', 'Por qué importa'],
  ['mejora', 'Qué se puede mejorar'],
];

const ANCHO = 360;
const MARGEN = 8;

export const ExplicacionIndicador: React.FC<{
  explicacion: Explicacion | null | undefined;
  children: React.ReactNode;
  className?: string;
}> = ({ explicacion, children, className }) => {
  const [abierto, setAbierto] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; arriba: boolean } | null>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const letrero = useRef<HTMLDivElement>(null);
  const cierre = useRef<number | null>(null);
  const id = useId();

  const abrir = useCallback(() => {
    if (cierre.current) window.clearTimeout(cierre.current);
    setAbierto(true);
  }, []);
  const cerrarLuego = useCallback(() => {
    if (cierre.current) window.clearTimeout(cierre.current);
    cierre.current = window.setTimeout(() => setAbierto(false), 120);
  }, []);

  // Coloca el letrero debajo del nombre; si no cabe abajo, arriba. Nunca se sale por los lados.
  useLayoutEffect(() => {
    if (!abierto || !boton.current) return;
    const r = boton.current.getBoundingClientRect();
    const alto = letrero.current?.offsetHeight ?? 240;
    const arriba = r.bottom + MARGEN + alto > window.innerHeight && r.top - MARGEN - alto > 0;
    const ancho = Math.min(ANCHO, window.innerWidth - 2 * MARGEN);
    const left = Math.max(MARGEN, Math.min(r.left, window.innerWidth - ancho - MARGEN));
    setPos({ top: arriba ? r.top - MARGEN - alto : r.bottom + MARGEN, left, arriba });
  }, [abierto]);

  useEffect(() => {
    if (!abierto) return;
    const cerrar = () => setAbierto(false);
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && cerrar();
    window.addEventListener('scroll', cerrar, true);
    window.addEventListener('resize', cerrar);
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('scroll', cerrar, true);
      window.removeEventListener('resize', cerrar);
      window.removeEventListener('keydown', tecla);
    };
  }, [abierto]);

  useEffect(() => () => { if (cierre.current) window.clearTimeout(cierre.current); }, []);

  if (!explicacion) return <span className={className}>{children}</span>;

  return (
    <>
      <button
        ref={boton}
        type="button"
        aria-describedby={abierto ? id : undefined}
        aria-expanded={abierto}
        onMouseEnter={abrir}
        onMouseLeave={cerrarLuego}
        onFocus={abrir}
        onBlur={cerrarLuego}
        onClick={() => setAbierto((v) => !v)}
        className={cn(
          'group inline-flex items-start gap-1 text-left cursor-help rounded-sm underline decoration-dotted decoration-text-muted/60 underline-offset-[3px] hover:decoration-action focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-action/50',
          className
        )}
      >
        <span>{children}</span>
        <Info className="w-3.5 h-3.5 mt-px shrink-0 text-text-muted group-hover:text-action" aria-hidden="true" />
      </button>
      {abierto &&
        createPortal(
          <div
            ref={letrero}
            id={id}
            role="tooltip"
            onMouseEnter={abrir}
            onMouseLeave={cerrarLuego}
            style={{ position: 'fixed', top: pos?.top ?? -9999, left: pos?.left ?? -9999, width: Math.min(ANCHO, window.innerWidth - 2 * MARGEN) }}
            className="z-[100] rounded-xl border border-border bg-surface p-4 shadow-xl text-left"
          >
            <p className="text-[10px] font-mono uppercase tracking-wider text-text-muted">Término técnico</p>
            <p className="text-sm font-semibold text-action mb-2">{explicacion.termino}</p>
            <dl className="space-y-2">
              {SECCIONES.map(([campo, titulo]) => (
                <div key={campo}>
                  <dt className="text-[11px] font-semibold text-text">{titulo}</dt>
                  <dd className="text-xs leading-relaxed text-text-muted">{explicacion[campo]}</dd>
                </div>
              ))}
            </dl>
          </div>,
          document.body
        )}
    </>
  );
};
