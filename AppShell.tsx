import { Signature } from '@/components/ui/Signature';
import { t as tr } from '@/i18n';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { flushOutbox } from '@/lib/data';
import { queryClient } from '@/lib/queryClient';
import { useOnline } from '@/hooks/useOnline';
import { useRealtime } from '@/hooks/useRealtime';
import { Mascot } from '@/theme/Mascot';
import { useTheme } from '@/theme/theme';

const MAIN = [
  { to: '/', label: 'Hoy', end: true }, { to: '/calendario', label: 'Calendario' }, { to: '/tareas', label: 'Tareas' },
  { to: '/notas', label: 'Notas' }, { to: '/habitos', label: 'Hábitos' }, { to: '/diario', label: 'Diario' },
  { to: '/cumpleanos', label: 'Cumpleaños' }, { to: '/presupuesto', label: 'Presupuesto' }, { to: '/limpieza', label: 'Limpieza' },
  { to: '/comidas', label: 'Comidas' }, { to: '/objetivos', label: 'Objetivos' }, { to: '/ajustes', label: 'Ajustes' },
];
export function AppShell() {
  const { online, pending } = useOnline();
  useRealtime();
  const theme = useTheme();
  const barRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  // deja la sección activa al centro de la barra del celular
  useEffect(() => {
    const bar = barRef.current;
    const on = bar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (bar && on) bar.scrollTo({ left: on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
  }, [pathname]);

  useEffect(() => {
    const onOnline = () => { void flushOutbox().then(() => queryClient.invalidateQueries()); };
    window.addEventListener('online', onOnline);
    void flushOutbox();
    return () => window.removeEventListener('online', onOnline);
  }, []);

  return (
    <div className="flex h-full">
      <aside className="hidden w-52 shrink-0 flex-col overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-r border-line px-5 py-8 md:flex">
        <Mascot id={theme} className="mb-6 h-28 w-28 shrink-0 self-center" />
        <p className="mb-8 text-center text-lg font-bold tracking-[0.2em]">AGENDA</p>
        <nav className="flex flex-col gap-1">
          {MAIN.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `rounded-full px-4 py-2 text-sm transition duration-200 active:scale-95 ${isActive ? 'bg-accent text-paper shadow-md shadow-accent/30' : 'text-mute hover:translate-x-1 hover:bg-sand hover:text-ink'}`}>{tr(n.label)}</NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {(!online || pending > 0) && (
          <div className="border-b border-line bg-sand px-4 py-1.5 text-center text-xs text-mute" role="status">
            {!online ? 'Sin conexión: los cambios se guardan en el dispositivo' : 'Sincronizando cambios…'}
            {pending > 0 && ` (${pending} pendientes)`}
          </div>
        )}
        <main className="flex flex-1 flex-col overflow-y-auto px-4 pb-28 pt-[max(1.25rem,env(safe-area-inset-top))] md:px-8 md:pb-10 md:pt-8">
          <div className="flex flex-[1_0_auto] flex-col [&>*]:w-full"><Outlet /></div>
          <footer className="shrink-0 pb-1 pt-8 text-accent"><Signature /></footer>
        </main>
      </div>

      <nav ref={barRef} className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.5rem)] z-40 flex touch-pan-x gap-1 overflow-x-auto overscroll-x-contain rounded-full border-2 border-accent/20 bg-paper p-1.5 shadow-lg shadow-accent/20 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden">
        {MAIN.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end}
            className={({ isActive }) => `shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-xs transition duration-200 active:scale-95 ${isActive ? 'bg-accent text-paper' : 'text-mute'}`}>{tr(n.label)}</NavLink>
        ))}
      </nav>
    </div>
  );
}
