import { apiRequest, buildQuery } from './client.js';

/**
 * Relatório de doações (Administrador/Financeiro).
 * Filtros opcionais: de/ate (yyyy-MM-dd), tipo (dinheiro|produto), campanhaId, formaPagamento.
 */
export function getRelatorioDoacoes({ de, ate, tipo, campanhaId, formaPagamento } = {}) {
  return apiRequest(
    `/api/relatorios/doacoes${buildQuery({
      de,
      ate,
      tipo,
      campanha_id: campanhaId,
      forma_pagamento: formaPagamento,
    })}`
  );
}
