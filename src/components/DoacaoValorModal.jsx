import { useEffect, useRef, useState } from 'react';
import DateInputBr from './DateInputBr';
import { getDataAtualIso } from '../utils/dates';
import { maskMoneyBr } from '../utils/masks';

export default function DoacaoValorModal({
  show,
  campanhaNome,
  doadorPadrao = '',
  onConfirm,
  onCancel,
}) {
  const [valor, setValor] = useState('');
  const [doador, setDoador] = useState('');
  const [data, setData] = useState(getDataAtualIso());
  const [erroLocal, setErroLocal] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (show) {
      setValor('');
      setDoador(doadorPadrao || '');
      setData(getDataAtualIso());
      setErroLocal('');
      const t = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [show, doadorPadrao]);

  if (!show) return null;

  function handleSubmit(e) {
    e.preventDefault();
    if (!doador.trim()) {
      setErroLocal('Informe o nome do doador.');
      return;
    }
    if (!valor.trim()) {
      setErroLocal('Informe o valor da doação.');
      return;
    }
    setErroLocal('');
    onConfirm({ valor, doador: doador.trim(), data });
  }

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
          className="modal-dialog modal-dialog-centered"
          style={{ margin: '0 auto', width: '100%', maxWidth: '420px' }}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="modal-content border-0 shadow">
            <div
              className="modal-header text-white"
              style={{ backgroundColor: '#16744a' }}
            >
              <h5 className="modal-title fw-semibold mb-0">Registrar doação</h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={onCancel}
                aria-label="Fechar"
              />
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {campanhaNome ? (
                  <p className="text-muted small mb-3">
                    Campanha: <strong className="text-body">{campanhaNome}</strong>
                  </p>
                ) : null}
                <p className="small text-muted mb-3">
                  A doação também será lançada como entrada no Financeiro.
                </p>
                {erroLocal ? <div className="alert alert-danger py-2 small">{erroLocal}</div> : null}

                <div className="mb-3">
                  <label htmlFor="doacao-doador" className="form-label fw-semibold">
                    Nome do doador <span className="text-danger">*</span>
                  </label>
                  <input
                    id="doacao-doador"
                    type="text"
                    className="form-control"
                    placeholder="Quem está doando"
                    value={doador}
                    onChange={(e) => setDoador(e.target.value)}
                    autoComplete="name"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="doacao-valor" className="form-label fw-semibold">
                    Valor da doação (R$) <span className="text-danger">*</span>
                  </label>
                  <input
                    ref={inputRef}
                    id="doacao-valor"
                    type="text"
                    inputMode="numeric"
                    className="form-control"
                    placeholder="0,00"
                    value={valor}
                    onChange={(e) => setValor(maskMoneyBr(e.target.value))}
                    autoComplete="off"
                  />
                </div>

                <div className="mb-0">
                  <label htmlFor="doacao-data" className="form-label fw-semibold">
                    Data <span className="text-danger">*</span>
                  </label>
                  <DateInputBr
                    id="doacao-data"
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={onCancel}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-success">
                  Confirmar doação
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
