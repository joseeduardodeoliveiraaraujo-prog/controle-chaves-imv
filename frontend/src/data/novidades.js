// Novidades exibidas para quem usa o sistema, da mais recente para a mais antiga.
// A cada atualização publicada, acrescente uma versão NO TOPO com um `id` novo:
// é a troca do `id` da primeira versão que faz a janela abrir sozinha de novo
// em cada computador.
export const NOVIDADES = [
  {
    id: "2026-12",
    titulo: "Atualização de dezembro de 2026",
    secoes: [
      {
        nome: "Salas",
        tom: "salas",
        itens: [
          {
            destaque: "Liberar turno com um clique.",
            texto: "O × na Visão da sala libera o horário na hora, e dá para desfazer.",
          },
          {
            destaque: "Liberar a semana inteira",
            texto: "de uma vez, pelo × da linha.",
          },
          {
            destaque: "Mês inteiro da sala.",
            texto: "No agendamento e no painel de salas: clique no nome da sala.",
          },
          {
            destaque: "Aviso antes de sobrescrever.",
            texto:
              "Se o horário já tem agendamento, o sistema pergunta, e permite agendar só nos horários livres.",
          },
          {
            destaque: "Lado a lado.",
            texto: "Em telas largas, o agendamento fica ao lado da Visão da sala.",
          },
        ],
      },
      {
        nome: "Chaves",
        tom: "chaves",
        itens: [
          {
            destaque: "Confirmações mais claras",
            texto: "ao devolver ou excluir, no lugar das caixas do navegador.",
          },
          {
            destaque: "Chave já devolvida:",
            texto: "o sistema avisa quando a devolução já foi feita em outro computador.",
          },
          {
            destaque: "Tentar novamente:",
            texto: "se o painel não carregar, aparece esse botão.",
          },
        ],
      },
      {
        nome: "Histórico",
        tom: "historico",
        itens: [
          {
            destaque: "Últimos 90 dias:",
            texto: "a busca sem datas procura nesse período. Para buscar antes disso, informe as datas.",
          },
        ],
      },
    ],
  },
];
