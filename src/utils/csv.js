/** CSV para Excel pt-BR: separador ";" e BOM UTF-8 (acentos corretos). */
const SEPARADOR = ';';

function celula(valor) {
  let texto = valor == null ? '' : String(valor);
  // Nomes vêm do formulário público: evita que o Excel execute como fórmula.
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  if (/[";\r\n]/.test(texto)) texto = `"${texto.replace(/"/g, '""')}"`;
  return texto;
}

/**
 * @param {string[]} cabecalho
 * @param {Array<Array<string|number|null>>} linhas
 */
export function gerarCsv(cabecalho, linhas) {
  const todas = [cabecalho, ...linhas];
  return `\uFEFF${todas.map((l) => l.map(celula).join(SEPARADOR)).join('\r\n')}\r\n`;
}

export function baixarCsv(nomeArquivo, conteudo) {
  const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
