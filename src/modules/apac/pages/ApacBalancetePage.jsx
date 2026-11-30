import { useEffect, useMemo, useState } from 'react';
import { ApiError } from '../../../api/client';
import * as financeiroApi from '../../../api/financeiroApi';
import * as despesasApi from '../../../api/despesasApi';
import PageShell from '../../../components/PageShell';
import StatRow from '../components/StatRow';
import FeedbackAlert from '../../../components/FeedbackAlert';
import RelatorioExportModal from '../components/RelatorioExportModal';
import { formatBRL } from '../storage/apacStorage';
import {
  carimboGeracao,
  exportarRelatorio,
  hojeArquivo,
} from '../utils/relatorioExport';

function agruparPorCampo(lista, campo) {
  return lista.reduce((acc, item) => {
    const chave = item[campo] || 'Outros';
    acc[chave] = (acc[chave] || 0) + item.valor;
    return acc;
  }, {});
}

export default function ApacBalancetePage() {
  const [financeiro, setFinanceiro] = useState({ entradas: [], saidas: [] });
  const [despesas, setDespesas] = useState({ despesas: [] });
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalRelatorio, setModalRelatorio] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErro('');
      try {
        const [finRaw, despRaw] = await Promise.all([
          financeiroApi.loadFinanceiro(),
          despesasApi.loadDespesas(),
        ]);
        setFinanceiro(financeiroApi.mapFinanceiroUi(finRaw));
        setDespesas(despesasApi.mapDespesasUi(despRaw));
      } catch (err) {
        setErro(
          err instanceof ApiError
            ? err.message
            : 'Não foi possível carregar dados do balancete. Verifique a API.'
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const resumo = useMemo(() => {
    const entradasAtivas = (financeiro.entradas || []).filter((e) => !e.anulado);
    const saidasFin = (financeiro.saidas || []).filter((s) => !s.anulado);
    const listaDespesas = despesas.despesas || [];

    const entradas = entradasAtivas.reduce((s, e) => s + e.valor, 0);
    const totalSaidasFin = saidasFin.reduce((s, e) => s + e.valor, 0);
    const totalSaidasDesp = listaDespesas.reduce((s, e) => s + e.valor, 0);
    const totalSaidas = totalSaidasFin + totalSaidasDesp;
    const saldo = entradas - totalSaidas;
    const taxa = entradas > 0 ? ((totalSaidas / entradas) * 100).toFixed(1) : '0';

    const porOrigem = agruparPorCampo(entradasAtivas, 'origem');
    const porTipoFin = agruparPorCampo(saidasFin, 'tipo');
    const porTipoDesp = agruparPorCampo(listaDespesas, 'categoria');
    const porTipo = { ...porTipoFin };
    for (const [k, v] of Object.entries(porTipoDesp)) {
      porTipo[k] = (porTipo[k] || 0) + v;
    }

    return {
      entradas,
      totalSaidas,
      totalSaidasFin,
      totalSaidasDesp,
      saldo,
      taxa,
      porOrigem,
      porTipo,
      entradasAtivas,
      saidasFin,
      listaDespesas,
    };
  }, [financeiro, despesas]);

  function montarAbasRelatorio() {
    const origemRows = Object.entries(resumo.porOrigem)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => [k, v]);
    const tipoRows = Object.entries(resumo.porTipo)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => [k, v]);

    return [
      {
        nome: 'Resumo',
        linhas: [
          ['Balancete consolidado — APAC'],
          ['Gerado em', carimboGeracao()],
          [],
          ['Indicador', 'Valor'],
          ['Total entradas', resumo.entradas],
          ['Total saídas', resumo.totalSaidas],
          ['Saídas (Financeiro)', resumo.totalSaidasFin],
          ['Saídas (Despesas)', resumo.totalSaidasDesp],
          ['Saldo', resumo.saldo],
          ['Taxa de gastos (%)', Number(resumo.taxa)],
        ],
      },
      {
        nome: 'Entradas por origem',
        linhas: [['Origem', 'Valor'], ...origemRows],
      },
      {
        nome: 'Saídas por tipo',
        linhas: [['Tipo / categoria', 'Valor'], ...tipoRows],
      },
      {
        nome: 'Entradas',
        linhas: [
          ['Data', 'Origem', 'Responsável', 'Campanha', 'Observações', 'Valor'],
          ...resumo.entradasAtivas.map((e) => [
            e.data || '',
            e.origem || '',
            e.responsavel || '',
            e.campanha || '',
            e.observacoes || '',
            e.valor,
          ]),
          [],
          ['', '', '', '', 'Total', resumo.entradas],
        ],
      },
      {
        nome: 'Saídas Financeiro',
        linhas: [
          ['Data', 'Tipo', 'Fornecedor', 'Animal', 'Observações', 'Valor'],
          ...resumo.saidasFin.map((s) => [
            s.data || '',
            s.tipo || '',
            s.fornecedor || '',
            s.animal || '',
            s.observacoes || '',
            s.valor,
          ]),
          [],
          ['', '', '', '', 'Total', resumo.totalSaidasFin],
        ],
      },
      {
        nome: 'Despesas',
        linhas: [
          ['Data', 'Categoria', 'Fornecedor', 'Animal', 'Descrição', 'Valor'],
          ...resumo.listaDespesas.map((d) => [
            d.data || '',
            d.categoria || '',
            d.fornecedor || '',
            d.animal || '',
            d.descricao || '',
            d.valor,
          ]),
          [],
          ['', '', '', '', 'Total', resumo.totalSaidasDesp],
        ],
      },
    ];
  }

  function gerarRelatorio(formato) {
    try {
      exportarRelatorio({
        formato,
        titulo: 'Balancete consolidado',
        nomeArquivo: `balancete-${hojeArquivo()}`,
        abas: montarAbasRelatorio(),
      });
      setModalRelatorio(false);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível gerar o relatório.');
    }
  }

  return (
    <PageShell
      title="Balancete"
      subtitle="Relatório financeiro consolidado (Financeiro + Despesas no banco)"
      action={
        <button
          type="button"
          className="btn btn-outline-secondary btn-no-hover"
          onClick={() => setModalRelatorio(true)}
          disabled={loading}
        >
          Gerar relatório
        </button>
      }
    >
      <FeedbackAlert message={erro} variant="danger" />

      {loading ? (
        <p className="text-muted">Carregando dados...</p>
      ) : (
        <>
          <StatRow
            items={[
              { label: 'Total entradas', value: formatBRL(resumo.entradas), valueClass: 'text-success' },
              { label: 'Total saídas', value: formatBRL(resumo.totalSaidas), valueClass: 'text-danger' },
              {
                label: 'Saldo',
                value: formatBRL(resumo.saldo),
                valueClass: resumo.saldo >= 0 ? 'text-success' : 'text-danger',
              },
              {
                label: 'Taxa de gastos',
                value: `${resumo.taxa}%`,
                sub: 'Saídas / entradas',
              },
            ]}
          />

          <div className="row g-4">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-success bg-opacity-10 fw-semibold text-success">
                  Entradas por origem
                </div>
                <ul className="list-group list-group-flush">
                  {Object.entries(resumo.porOrigem).map(([cat, val]) => (
                    <li key={cat} className="list-group-item d-flex justify-content-between">
                      <span>{cat}</span>
                      <span className="text-success fw-semibold">{formatBRL(val)}</span>
                    </li>
                  ))}
                  {Object.keys(resumo.porOrigem).length === 0 && (
                    <li className="list-group-item text-muted">Sem entradas</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-danger bg-opacity-10 fw-semibold text-danger">
                  Saídas por tipo (Financeiro + Despesas)
                </div>
                <ul className="list-group list-group-flush">
                  {Object.entries(resumo.porTipo)
                    .sort((a, b) => b[1] - a[1])
                    .map(([cat, val]) => (
                      <li key={cat} className="list-group-item d-flex justify-content-between">
                        <span>{cat}</span>
                        <span className="text-danger fw-semibold">{formatBRL(val)}</span>
                      </li>
                    ))}
                  {Object.keys(resumo.porTipo).length === 0 && (
                    <li className="list-group-item text-muted">Sem saídas</li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <p className="text-muted small mt-4 mb-0">
            Total de saídas inclui lançamentos do Financeiro e do módulo Despesas. Anulados ficam de fora.
          </p>
        </>
      )}

      <RelatorioExportModal
        show={modalRelatorio}
        onClose={() => setModalRelatorio(false)}
        onEscolher={gerarRelatorio}
      />
    </PageShell>
  );
}
