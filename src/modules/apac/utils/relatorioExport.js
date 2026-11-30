import * as XLSX from 'xlsx';

export function carimboGeracao() {
  return new Date().toLocaleString('pt-BR');
}

export function hojeArquivo() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${yyyy}${mm}${dd}`;
}

function nomeSeguro(nomeArquivo) {
  return String(nomeArquivo || 'relatorio')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .trim();
}

/**
 * @param {string} nomeArquivo sem extensão
 * @param {{ nome: string, linhas: (string|number|null|undefined)[][] }[]} abas
 */
export function baixarRelatorioExcel(nomeArquivo, abas) {
  const wb = XLSX.utils.book_new();

  for (const aba of abas) {
    const nome = String(aba.nome || 'Planilha').slice(0, 31);
    const linhas = Array.isArray(aba.linhas) ? aba.linhas : [];
    const ws = XLSX.utils.aoa_to_sheet(linhas.length ? linhas : [['Sem dados']]);

    const colWidths = [];
    for (const row of linhas) {
      row.forEach((cell, i) => {
        const len = String(cell ?? '').length;
        colWidths[i] = Math.max(colWidths[i] || 10, Math.min(len + 2, 40));
      });
    }
    if (colWidths.length) ws['!cols'] = colWidths.map((wch) => ({ wch }));

    XLSX.utils.book_append_sheet(wb, ws, nome);
  }

  XLSX.writeFile(wb, `${nomeSeguro(nomeArquivo)}.xlsx`);
}

function csvEscape(cell) {
  const s = cell == null ? '' : String(cell);
  if (/[;"\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/**
 * Um CSV com seções (separador ; para Excel BR).
 */
export function baixarRelatorioCsv(nomeArquivo, abas) {
  const partes = [];
  for (const aba of abas) {
    partes.push(`# ${aba.nome || 'Planilha'}`);
    for (const row of aba.linhas || []) {
      partes.push(row.map(csvEscape).join(';'));
    }
    partes.push('');
  }
  const blob = new Blob(['\uFEFF' + partes.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${nomeSeguro(nomeArquivo)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Abre janela de impressão a partir das mesmas abas do Excel/CSV.
 */
export function imprimirRelatorio(titulo, abas) {
  const secoes = (abas || [])
    .map((aba) => {
      const linhas = aba.linhas || [];
      if (!linhas.length) {
        return `<h2>${escapeHtml(aba.nome)}</h2><p>Sem dados.</p>`;
      }
      const maxCols = Math.max(...linhas.map((r) => r.length), 1);
      const body = linhas
        .map((row) => {
          const cells = [...row];
          while (cells.length < maxCols) cells.push('');
          return `<tr>${cells
            .map((c) => `<td>${escapeHtml(c == null ? '' : c)}</td>`)
            .join('')}</tr>`;
        })
        .join('');
      return `<h2>${escapeHtml(aba.nome)}</h2><table>${body}</table>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(titulo)}</title>
  <style>
    body { font-family: Georgia, "Times New Roman", serif; color: #1a1a1a; margin: 28px; font-size: 12px; }
    h1 { font-size: 20px; margin: 0 0 4px; }
    .meta { color: #666; font-size: 11px; margin-bottom: 18px; }
    h2 { font-size: 14px; margin: 20px 0 8px; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
    td { border-bottom: 1px solid #eee; padding: 5px 6px; vertical-align: top; }
    @media print { body { margin: 10mm; } }
  </style>
</head>
<body>
  <h1>${escapeHtml(titulo)}</h1>
  <p class="meta">APAC · gerado em ${escapeHtml(carimboGeracao())}</p>
  ${secoes}
  <script>window.onload = function () { window.focus(); window.print(); };</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'noopener,noreferrer,width=900,height=700');
  if (!win) {
    throw new Error('Permita pop-ups para imprimir o relatório.');
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}

/**
 * @param {'excel'|'csv'|'imprimir'} formato
 */
export function exportarRelatorio({ formato, titulo, nomeArquivo, abas }) {
  if (formato === 'excel') {
    baixarRelatorioExcel(nomeArquivo, abas);
    return;
  }
  if (formato === 'csv') {
    baixarRelatorioCsv(nomeArquivo, abas);
    return;
  }
  if (formato === 'imprimir') {
    imprimirRelatorio(titulo, abas);
    return;
  }
  throw new Error('Formato de relatório inválido.');
}
