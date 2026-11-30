import { formatDateBr } from './dates.js';

const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

/** yyyy-MM-dd na data LOCAL (toISOString usa UTC e erra o dia à noite no Brasil). */
export function isoLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Atalhos de período: 'mes' (este mês), 'mes-passado' e 'ano' (este ano).
 * @returns {{ de: string, ate: string }}
 */
export function periodoAtalho(atalho, hoje = new Date()) {
  const y = hoje.getFullYear();
  const m = hoje.getMonth();

  if (atalho === 'mes') {
    return { de: isoLocal(new Date(y, m, 1)), ate: isoLocal(new Date(y, m + 1, 0)) };
  }
  if (atalho === 'mes-passado') {
    return { de: isoLocal(new Date(y, m - 1, 1)), ate: isoLocal(new Date(y, m, 0)) };
  }
  if (atalho === 'ano') {
    return { de: isoLocal(new Date(y, 0, 1)), ate: isoLocal(new Date(y, 11, 31)) };
  }
  return { de: '', ate: '' };
}

/** '2026-11' → 'Novembro/2026' */
export function rotuloMes(anoMes) {
  const [ano, mes] = String(anoMes).split('-');
  const nome = MESES[Number(mes) - 1];
  return nome ? `${nome}/${ano}` : String(anoMes);
}

export function textoPeriodo(de, ate) {
  if (de && ate) return `${formatDateBr(de)} a ${formatDateBr(ate)}`;
  if (de) return `a partir de ${formatDateBr(de)}`;
  if (ate) return `até ${formatDateBr(ate)}`;
  return 'Todo o período';
}
