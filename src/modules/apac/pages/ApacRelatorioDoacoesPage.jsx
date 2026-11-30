import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../api/client';
import { listCampanhas } from '../../../api/campanhasApi';
import { getRelatorioDoacoes } from '../../../api/relatoriosApi';
import PageShell from '../../../components/PageShell';
import FormSelect from '../../../components/FormSelect';
import FeedbackAlert from '../../../components/FeedbackAlert';
import HelpPanel from '../../../components/HelpPanel';
import StatRow from '../components/StatRow';
import { usePermissao } from '../../../hooks/usePermissao';
import { formatDateBr } from '../../../utils/dates';
import { baixarCsv, gerarCsv } from '../../../utils/csv';
import { periodoAtalho, rotuloMes, textoPeriodo } from '../../../utils/periodos';
import { formatBRL } from '../storage/apacStorage';

const ATALHOS = [
  { id: 'mes', label: 'Este mês' },
  { id: 'mes-passado', label: 'Mês passado' },
  { id: 'ano', label: 'Este ano' },
];

const FILTROS_VAZIOS = { de: '', ate: '', tipo: '', campanhaId: '', formaPagamento: '' };

const rotuloTipo = (tipo) => (tipo === 'dinheiro' ? 'Dinheiro' : 'Produto');

function textoDoacoes(qtd) {
  return `${qtd} ${qtd === 1 ? 'doação' : 'doações'}`;
}

function QuebraCard({ titulo, linhas, chave, rotulo }) {
  return (
    <div className="col-md-4">
      <div className="card border-0 shadow-sm h-100">
        <div className="card-header bg-success bg-opacity-10 fw-semibold text-success">
          {titulo}
        </div>
        <ul className="list-group list-group-flush">
          {linhas.map((linha) => (
            <li
              key={String(linha[chave])}
              className="list-group-item d-flex justify-content-between align-items-start gap-2"
            >
              <span>
                {rotulo(linha)}
                <span className="d-block text-muted small">{textoDoacoes(linha.quantidade)}</span>
              </span>
              <span className="text-success fw-semibold text-nowrap">{formatBRL(linha.total)}</span>
            </li>
          ))}
          {linhas.length === 0 && <li className="list-group-item text-muted">Sem dados</li>}
        </ul>
      </div>
    </div>
  );
}

export default function ApacRelatorioDoacoesPage() {
  const { podeRecurso } = usePermissao();
  const permitido = podeRecurso('relatorios');

  const [filtros, setFiltros] = useState(() => ({ ...FILTROS_VAZIOS, ...periodoAtalho('mes') }));
  const [atalho, setAtalho] = useState('mes');
  const [campanhas, setCampanhas] = useState([]);
  const [relatorio, setRelatorio] = useState(null);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const requisicao = useRef(0);

  const consultar = useCallback(async (f) => {
    if (f.de && f.ate && f.de > f.ate) {
      setErro('A data inicial não pode ser maior que a data final.');
      return;
    }

    // Ignora respostas antigas se o usuário consultar de novo antes da anterior terminar.
    const id = ++requisicao.current;
    setLoading(true);
    setErro('');
    try {
      const dados = await getRelatorioDoacoes(f);
      if (id === requisicao.current) setRelatorio(dados);
    } catch (err) {
      if (id !== requisicao.current) return;
      setRelatorio(null);
      setErro(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível carregar o relatório. Verifique a API.'
      );
    } finally {
      if (id === requisicao.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!permitido) return;
    consultar(filtros);
    listCampanhas()
      .then((lista) => setCampanhas(Array.isArray(lista) ? lista : []))
      .catch(() => {
        /* sem a lista, o filtro de campanha fica só com "Todas" */
      });
    // Consulta inicial (este mês) apenas ao abrir a tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permitido]);

  function alterar(campo, valor) {
    setFiltros((f) => ({ ...f, [campo]: valor }));
    if (campo === 'de' || campo === 'ate') setAtalho('');
  }

  function aplicarAtalho(id) {
    const novos = { ...filtros, ...periodoAtalho(id) };
    setFiltros(novos);
    setAtalho(id);
    consultar(novos);
  }

  function limpar() {
    setFiltros({ ...FILTROS_VAZIOS });
    setAtalho('');
    consultar({ ...FILTROS_VAZIOS });
  }

  function enviar(e) {
    e.preventDefault();
    consultar(filtros);
  }

  function exportarCsv() {
    if (!relatorio) return;
    const cabecalho = [
      'Data',
      'Doador',
      'Tipo',
      'Valor (R$)',
      'Forma de pagamento',
      'Itens',
      'Campanha',
    ];
    const linhas = relatorio.doacoes.map((d) => [
      formatDateBr(d.data),
      d.doador,
      rotuloTipo(d.tipo),
      d.valor != null ? d.valor.toFixed(2).replace('.', ',') : '',
      d.forma_pagamento || '',
      d.itens_resumo || '',
      d.campanha || '',
    ]);
    const { de, ate } = relatorio.filtros;
    baixarCsv(`relatorio-doacoes_${de || 'inicio'}_${ate || 'hoje'}.csv`, gerarCsv(cabecalho, linhas));
  }

  if (!permitido) {
    return (
      <PageShell title="Relatório de doações">
        <FeedbackAlert
          message="Você não tem permissão para acessar este relatório."
          variant="warning"
        />
      </PageShell>
    );
  }

  const cards = relatorio?.cards;
  const aplicados = relatorio?.filtros;
  const semDoacoes = relatorio && relatorio.doacoes.length === 0;
  const nomeCampanhaAplicada = aplicados?.campanha_id
    ? (campanhas.find((c) => Number(c.id) === aplicados.campanha_id)?.nome ??
      `#${aplicados.campanha_id}`)
    : 'Todas';

  return (
    <PageShell
      title="Relatório de doações"
      subtitle="Total arrecadado por período, campanha e forma de pagamento"
      action={
        <div className="d-flex gap-2 no-print">
          <button
            type="button"
            className="btn btn-outline-success"
            onClick={exportarCsv}
            disabled={loading || !relatorio || semDoacoes}
          >
            Exportar CSV
          </button>
          <button
            type="button"
            className="btn btn-success"
            onClick={() => window.print()}
            disabled={loading || !relatorio}
          >
            Imprimir / PDF
          </button>
        </div>
      }
    >
      <div className="relatorio-doacoes">
        <HelpPanel title="Relatório de doações">
          <p className="mb-2">
            Esta tela mostra quanto foi arrecadado e quais doações foram recebidas em um período.
          </p>
          <p className="fw-semibold mb-1">Como gerar o relatório</p>
          <ol className="mb-3">
            <li>
              Escolha o período: use os atalhos <strong>Este mês</strong>, <strong>Mês passado</strong> ou{' '}
              <strong>Este ano</strong>, ou informe as datas em <strong>De</strong> e <strong>Até</strong>.
            </li>
            <li>
              (Opcional) Filtre por <strong>Tipo</strong> (dinheiro ou produto), <strong>Campanha</strong> e{' '}
              <strong>Forma de pagamento</strong>.
            </li>
            <li>
              Clique em <strong>Gerar relatório</strong>. Os atalhos de período já geram o relatório na hora.
            </li>
            <li>
              Para recomeçar, clique em <strong>Limpar filtros</strong>: o relatório passa a mostrar todas as doações.
            </li>
          </ol>
          <p className="fw-semibold mb-1">Como ler o resultado</p>
          <ul className="mb-3">
            <li>
              <strong>Total arrecadado</strong> e <strong>Ticket médio</strong> consideram apenas doações em dinheiro,
              pois produtos não têm valor.
            </li>
            <li>
              Os quadros <strong>Por mês</strong>, <strong>Por campanha</strong> e{' '}
              <strong>Por forma de pagamento</strong> mostram como o total se divide.
            </li>
            <li>
              A tabela <strong>Doações detalhadas</strong> lista cada doação. Doações anônimas aparecem como
              “Anônimo”.
            </li>
          </ul>
          <p className="fw-semibold mb-1">Como guardar ou entregar o relatório</p>
          <ul className="mb-3">
            <li>
              <strong>Exportar CSV</strong>: baixa uma planilha (abre no Excel) com as doações listadas.
            </li>
            <li>
              <strong>Imprimir / PDF</strong>: abre a impressão com os dados e os filtros aplicados. Para gerar um
              arquivo, escolha “Salvar como PDF” como impressora.
            </li>
          </ul>
          <p className="mb-0 text-muted">
            Este relatório só está disponível para os perfis Administrador e Financeiro.
          </p>
        </HelpPanel>

        <div className="card border-0 shadow-sm mb-4 no-print">
          <div className="card-body">
            <form onSubmit={enviar}>
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span className="text-muted small me-1">Atalhos:</span>
                {ATALHOS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className={`btn btn-sm ${atalho === a.id ? 'btn-success' : 'btn-outline-success'}`}
                    onClick={() => aplicarAtalho(a.id)}
                    disabled={loading}
                  >
                    {a.label}
                  </button>
                ))}
              </div>

              <div className="row g-3 align-items-end">
                <div className="col-md-3">
                  <label className="form-label" htmlFor="rel-de">
                    De
                  </label>
                  <input
                    id="rel-de"
                    type="date"
                    className="form-control"
                    value={filtros.de}
                    max={filtros.ate || undefined}
                    onChange={(e) => alterar('de', e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label" htmlFor="rel-ate">
                    Até
                  </label>
                  <input
                    id="rel-ate"
                    type="date"
                    className="form-control"
                    value={filtros.ate}
                    min={filtros.de || undefined}
                    onChange={(e) => alterar('ate', e.target.value)}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="rel-tipo">
                    Tipo
                  </label>
                  <FormSelect
                    id="rel-tipo"
                    value={filtros.tipo}
                    onChange={(e) => alterar('tipo', e.target.value)}
                  >
                    <option value="">Todos</option>
                    <option value="dinheiro">Dinheiro</option>
                    <option value="produto">Produto</option>
                  </FormSelect>
                </div>
                <div className="col-md-4">
                  <label className="form-label" htmlFor="rel-campanha">
                    Campanha
                  </label>
                  <FormSelect
                    id="rel-campanha"
                    value={filtros.campanhaId}
                    onChange={(e) => alterar('campanhaId', e.target.value)}
                  >
                    <option value="">Todas</option>
                    {campanhas.map((c) => (
                      <option key={c.id} value={String(c.id)}>
                        {c.nome}
                      </option>
                    ))}
                  </FormSelect>
                </div>
                <div className="col-md-3">
                  <label className="form-label" htmlFor="rel-pagamento">
                    Forma de pagamento
                  </label>
                  <FormSelect
                    id="rel-pagamento"
                    value={filtros.formaPagamento}
                    onChange={(e) => alterar('formaPagamento', e.target.value)}
                  >
                    <option value="">Todas</option>
                    <option value="PIX">PIX</option>
                    <option value="Transferência">Transferência</option>
                    <option value="Dinheiro">Dinheiro</option>
                  </FormSelect>
                </div>
                <div className="col-md-9 d-flex gap-2 justify-content-md-end">
                  <button type="button" className="btn btn-outline-secondary" onClick={limpar} disabled={loading}>
                    Limpar filtros
                  </button>
                  <button type="submit" className="btn btn-success" disabled={loading}>
                    {loading ? 'Gerando...' : 'Gerar relatório'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        <FeedbackAlert message={erro} variant="danger" />

        {loading && !relatorio && <p className="text-muted">Carregando dados...</p>}

        {relatorio && (
          <div style={{ opacity: loading ? 0.6 : 1 }}>
            <div className="print-only mb-3">
              <h2 className="h4 mb-1">SIPAN — Relatório de doações</h2>
              <p className="mb-0">
                Período: {textoPeriodo(aplicados.de, aplicados.ate)} · Tipo:{' '}
                {aplicados.tipo ? rotuloTipo(aplicados.tipo) : 'Todos'} · Campanha:{' '}
                {nomeCampanhaAplicada} · Pagamento: {aplicados.forma_pagamento || 'Todas'}
              </p>
              <p className="mb-0 small">
                Gerado em {new Date(relatorio.gerado_em).toLocaleString('pt-BR')}
              </p>
            </div>

            <StatRow
              items={[
                {
                  label: 'Total arrecadado',
                  value: formatBRL(cards.total),
                  valueClass: 'text-success',
                  sub: 'Doações em dinheiro',
                },
                {
                  label: 'Número de doações',
                  value: cards.quantidade,
                  sub: `${cards.quantidade_dinheiro} em dinheiro · ${cards.quantidade_produto} em produtos`,
                },
                {
                  label: 'Ticket médio',
                  value: formatBRL(cards.ticket_medio),
                  sub: 'Média por doação em dinheiro',
                },
              ]}
            />

            {semDoacoes ? (
              <div className="alert alert-light border text-muted">
                Nenhuma doação encontrada para os filtros selecionados.
              </div>
            ) : (
              <>
                <div className="row g-4 mb-4">
                  <QuebraCard
                    titulo="Por mês"
                    linhas={relatorio.por_mes}
                    chave="mes"
                    rotulo={(l) => rotuloMes(l.mes)}
                  />
                  <QuebraCard
                    titulo="Por campanha"
                    linhas={relatorio.por_campanha}
                    chave="campanha_id"
                    rotulo={(l) => l.campanha}
                  />
                  <QuebraCard
                    titulo="Por forma de pagamento"
                    linhas={relatorio.por_forma_pagamento}
                    chave="forma_pagamento"
                    rotulo={(l) => l.forma_pagamento}
                  />
                </div>

                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white fw-semibold d-flex justify-content-between">
                    <span>Doações detalhadas</span>
                    <span className="text-muted small fw-normal">
                      {textoDoacoes(relatorio.doacoes.length)}
                    </span>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-sm table-hover align-middle mb-0 relatorio-tabela">
                      <thead className="table-light">
                        <tr>
                          <th>Data</th>
                          <th>Doador</th>
                          <th>Tipo</th>
                          <th>Valor / Itens</th>
                          <th>Pagamento</th>
                          <th>Campanha</th>
                        </tr>
                      </thead>
                      <tbody>
                        {relatorio.doacoes.map((d) => (
                          <tr key={d.id}>
                            <td className="text-nowrap">{formatDateBr(d.data)}</td>
                            <td>{d.doador}</td>
                            <td>{rotuloTipo(d.tipo)}</td>
                            <td>
                              {d.tipo === 'dinheiro' ? (
                                <span className="fw-semibold text-success">{formatBRL(d.valor)}</span>
                              ) : (
                                d.itens_resumo || '—'
                              )}
                            </td>
                            <td>{d.forma_pagamento || '—'}</td>
                            <td>{d.campanha || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </PageShell>
  );
}
