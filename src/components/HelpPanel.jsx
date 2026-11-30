import { useId, useState } from 'react';

/**
 * Área de ajuda on-line das telas: bloco recolhível "Como usar esta tela".
 * Uso: <HelpPanel title="..."> ...conteúdo (listas, parágrafos)... </HelpPanel>
 * Não aparece na impressão (classe no-print).
 */
export default function HelpPanel({ title = 'Como usar esta tela', defaultOpen = false, children }) {
  const [aberto, setAberto] = useState(defaultOpen);
  const painelId = useId();

  return (
    <div className="card border-0 shadow-sm mb-4 help-panel no-print">
      <button
        type="button"
        className="btn btn-link text-start text-decoration-none d-flex align-items-center justify-content-between gap-2 px-3 py-3"
        aria-expanded={aberto}
        aria-controls={painelId}
        onClick={() => setAberto((v) => !v)}
      >
        <span className="d-flex align-items-center gap-2 fw-semibold">
          <span
            aria-hidden="true"
            className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success text-white"
            style={{ width: 24, height: 24, fontSize: 13 }}
          >
            ?
          </span>
          Ajuda — {title}
        </span>
        <span aria-hidden="true" className="text-muted">
          {aberto ? 'Ocultar ▲' : 'Mostrar ▼'}
        </span>
      </button>

      {aberto && (
        <div id={painelId} className="card-body border-top small">
          {children}
        </div>
      )}
    </div>
  );
}
