
export default function ConfirmModal({
  show,
  title = 'Confirmar exclusão',
  message,
  nome,
  confirmLabel = 'Excluir',
  confirmVariant = 'danger',
  confirmDisabled = false,
  onConfirm,
  onCancel,
}) {
  if (!show) return null;

  const body =
    message ??
    (nome ? (
      <>
        Tem certeza que deseja excluir <strong>{nome}</strong>? Esta ação não pode ser desfeita.
      </>
    ) : (
      'Tem certeza que deseja continuar? Esta ação não pode ser desfeita.'
    ));

  return (
    <>
      <div
        className="modal-backdrop fade show"
        onClick={onCancel}
        style={{ zIndex: 1040 }}
        role="presentation"
      />
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        style={{
          zIndex: 1050,
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          width: '100%',
          height: '100%',
          margin: 0,
        }}
      >
        <div
          className="modal-dialog modal-dialog-centered modal-sm"
          style={{ margin: '0 auto', width: 'auto', maxWidth: '420px' }}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button
                type="button"
                className="btn-close"
                onClick={onCancel}
                aria-label="Fechar"
              />
            </div>

            <div className="modal-body">
              {typeof body === 'string' ? <p className="mb-0">{body}</p> : body}
            </div>

            <div
              className="modal-footer"
              style={{ display: 'flex', justifyContent: 'space-between' }}
            >
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onCancel}
              >
                Cancelar
              </button>

              <button
                type="button"
                className={`btn btn-${confirmVariant}`}
                disabled={confirmDisabled}
                onClick={onConfirm}
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
