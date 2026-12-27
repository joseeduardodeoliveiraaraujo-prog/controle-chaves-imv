import { NOVIDADES } from "../data/novidades";

// Chave no localStorage com o `id` da última versão vista NESTE navegador.
// Todos usam a mesma conta, então o "já vi" é por computador, não por usuário.
const STORAGE_KEY = "controle-chaves:novidades-vista";

const ULTIMA_VERSAO = NOVIDADES[0]?.id ?? null;

export function novidadesPendentes() {
  if (!ULTIMA_VERSAO) return false;
  try {
    return localStorage.getItem(STORAGE_KEY) !== ULTIMA_VERSAO;
  } catch {
    // Navegador sem acesso ao localStorage: não insiste em abrir sozinho.
    return false;
  }
}

export function marcarNovidadesVistas() {
  if (!ULTIMA_VERSAO) return;
  try {
    localStorage.setItem(STORAGE_KEY, ULTIMA_VERSAO);
  } catch {
    // Sem localStorage a janela volta a abrir sozinha na próxima visita.
  }
}
