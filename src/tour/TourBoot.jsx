import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  TOUR_INTERNO,
  TOUR_PUBLICO,
  exitSipanTour,
  startSipanTour,
} from './sipanTour';

function isPublicPath(pathname) {
  return (
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/esqueci-senha' ||
    pathname.startsWith('/publico')
  );
}

/**
 * Só inicia tour pelo botão. Ao mudar de rota, limpa qualquer resíduo do TourGuide.
 */
export default function TourBoot() {
  const { autenticado } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const pathRef = useRef(location.pathname);

  useEffect(() => {
    async function onStart(event) {
      const force = Boolean(event?.detail?.force);
      const requested = event?.detail?.group;
      const publico =
        isPublicPath(location.pathname) && (!autenticado || requested === TOUR_PUBLICO);

      if (requested === TOUR_INTERNO || (!requested && autenticado && !publico)) {
        if (!autenticado) {
          navigate('/login');
          return;
        }
        if (isPublicPath(location.pathname)) {
          navigate('/inicio');
          setTimeout(() => startSipanTour(TOUR_INTERNO, { force }), 350);
          return;
        }
        await startSipanTour(TOUR_INTERNO, { force });
        return;
      }

      await startSipanTour(TOUR_PUBLICO, { force });
    }

    window.addEventListener('sipan:start-tour', onStart);
    return () => window.removeEventListener('sipan:start-tour', onStart);
  }, [autenticado, location.pathname, navigate]);

  useEffect(() => {
    if (pathRef.current === location.pathname) return undefined;
    pathRef.current = location.pathname;
    exitSipanTour();
    return undefined;
  }, [location.pathname]);

  // Limpeza ao montar (resíduo de sessão anterior).
  useEffect(() => {
    exitSipanTour();
  }, []);

  return null;
}

export function dispararTour({ group, force = true } = {}) {
  window.dispatchEvent(
    new CustomEvent('sipan:start-tour', {
      detail: { group, force },
    })
  );
}
