/**
 * Modal para escolher o formato do relatório.
 */
export default function RelatorioExportModal({ show, onClose, onEscolher, disabled }) {
  if (!show) return null;

  const opcoes = [
    {
      id: 'excel',
      titulo: 'Excel (.xlsx)',
      desc: 'Planilha com abas, ideal para análise',
    },
    {
      id: 'csv',
      titulo: 'CSV',
      desc: 'Arquivo de texto separado por ponto e vírgula',
    },
    {
      id: 'imprimir',
      titulo: 'Imprimir / PDF',
      desc: 'Abre a impressão do navegador (pode salvar em PDF)',
    },
  ];

  return (
    <>
      <div
        className="modal-backdrop fade show"
        onClick={disabled ? undefined : onClose}
        style={{ zIndex: 1040 }}
        role="presentation"
      />
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="relatorio-export-title"
        style={{ zIndex: 1050 }}
      >
        <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '420px' }}>
          <div className="modal-content border-0 shadow">
            <div className="modal-header border-0 pb-0">
              <h5 className="modal-title" id="relatorio-export-title">
                Gerar relatório
              </h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Fechar"
                onClick={onClose}
                disabled={disabled}
              />
            </div>
            <div className="modal-body pt-2">
              <p className="text-muted small mb-3">Escolha o formato de saída:</p>
              <div className="d-grid gap-2">
                {opcoes.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    className="btn btn-outline-secondary text-start py-2"
                    disabled={disabled}
                    onClick={() => onEscolher(op.id)}
                  >
                    <span className="fw-semibold d-block">{op.titulo}</span>
                    <span className="small text-muted">{op.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
