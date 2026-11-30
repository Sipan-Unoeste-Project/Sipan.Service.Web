import '@sjmc11/tourguidejs/src/scss/tour.scss';
import { TourGuideClient } from '@sjmc11/tourguidejs/src/Tour';

export const TOUR_PUBLICO = 'publico';
export const TOUR_INTERNO = 'interno';

/** @type {TourGuideClient | null} */
let client = null;

function stepsPublico() {
  return [
    {
      group: TOUR_PUBLICO,
      order: 1,
      title: 'Bem-vindo à APAC',
      content:
        'Este tour rápido mostra como navegar no site público: adoção, doações, campanhas e contato.',
      fixed: true,
    },
    {
      group: TOUR_PUBLICO,
      order: 2,
      title: 'Início',
      content: 'Toque no logo para voltar à página Quem Somos.',
      target: '#tour-publico-logo',
    },
    {
      group: TOUR_PUBLICO,
      order: 3,
      title: 'Menu do site',
      content:
        'Aqui você encontra animais, pedido de adoção, assinatura do termo, doações, campanhas e contato.',
      target: '#tour-publico-menu',
    },
    {
      group: TOUR_PUBLICO,
      order: 4,
      title: 'Busca',
      content: 'Use a busca para filtrar opções quando disponível na página.',
      target: '#tour-publico-busca',
    },
    {
      group: TOUR_PUBLICO,
      order: 5,
      title: 'Entrar ou sair',
      content:
        'Use Entrar para acessar o SIPAN com sua conta. Se já estiver logado, o botão vira Sair.',
      target: '#tour-publico-entrar',
    },
    {
      group: TOUR_PUBLICO,
      order: 6,
      title: 'Redes sociais',
      content: 'Acompanhe a APAC no Facebook, Instagram e WhatsApp pelos ícones do rodapé.',
      target: '#tour-publico-social',
    },
  ];
}

function stepsInterno() {
  return [
    {
      group: TOUR_INTERNO,
      order: 1,
      title: 'Área interna do SIPAN',
      content:
        'Você está no painel da equipe. Vamos destacar busca, menu e as principais áreas do sistema.',
      fixed: true,
    },
    {
      group: TOUR_INTERNO,
      order: 2,
      title: 'Logo e início',
      content: 'Clique no logo para voltar ao painel Início com os atalhos.',
      target: '#tour-interno-logo',
    },
    {
      group: TOUR_INTERNO,
      order: 3,
      title: 'Busca rápida',
      content:
        'Digite aqui para achar telas (animais, adoções, financeiro, saúde…) sem percorrer o menu.',
      target: '#tour-interno-busca',
    },
    {
      group: TOUR_INTERNO,
      order: 4,
      title: 'Menu lateral',
      content:
        'Navegue pelas seções Público e Administrativo conforme sua permissão de acesso.',
      target: '#tour-interno-menu',
    },
    {
      group: TOUR_INTERNO,
      order: 5,
      title: 'Sua conta',
      content: 'Veja seu nome e perfil, troque a senha ou saia com segurança.',
      target: '#tour-interno-conta',
    },
    {
      group: TOUR_INTERNO,
      order: 6,
      title: 'Atalhos do início',
      content:
        'No Início, os cards abrem cada módulo. Você pode repetir este tour pelo botão “Tour” na barra.',
      // Passo final centralizado: o alvo dos cards é largo e o diálogo cortava na borda.
      fixed: true,
    },
  ];
}

export function getTourClient() {
  if (client) return client;

  client = new TourGuideClient({
    nextLabel: 'Próximo',
    prevLabel: 'Voltar',
    finishLabel: 'Concluir',
    completeOnFinish: true,
    keyboardControls: true,
    exitOnEscape: true,
    exitOnClickOutside: true,
    showStepDots: true,
    showStepProgress: true,
    showButtons: true,
    closeButton: true,
    autoScroll: true,
    autoScrollSmooth: true,
    dialogMaxWidth: 360,
    dialogClass: 'sipan-tour',
    progressBar: '#16744a',
    backdropColor: 'rgba(12, 40, 28, 0.72)',
    targetPadding: 12,
    debug: false,
    steps: [...stepsPublico(), ...stepsInterno()],
  });

  return client;
}

/**
 * @param {string} group
 * @param {{ force?: boolean }} [opts]
 */
export async function startSipanTour(group, opts = {}) {
  const tg = getTourClient();
  if (opts.force) {
    tg.deleteFinishedTour(group);
  }

  // Garante que os alvos do DOM já existam (layout montado).
  await new Promise((r) => setTimeout(r, 150));

  const all = [...stepsPublico(), ...stepsInterno()];
  const usable = all.filter((s) => {
    if (s.group !== group) return true; // mantém o outro grupo intacto
    if (s.fixed || !s.target) return true;
    if (typeof s.target === 'string') return Boolean(document.querySelector(s.target));
    return true;
  });
  await tg.setOptions({ steps: usable });

  return tg.start(group);
}

export function tourJaConcluido(group) {
  return getTourClient().isFinished(group);
}

/** Encerra o tour e remove resíduos do DOM (evita “caixa” fantasma ao trocar de tela). */
export async function exitSipanTour() {
  if (client) {
    try {
      if (client.isVisible) {
        await client.exit();
      }
    } catch {
      // ignora
    }
  }
  document.querySelectorAll('.tg-dialog, .tg-backdrop, .tg-overlay, [class*="tg-"]').forEach((el) => {
    try {
      el.remove();
    } catch {
      // ignora
    }
  });
  // Recria o client na próxima abertura (evita estado interno quebrado).
  client = null;
}
