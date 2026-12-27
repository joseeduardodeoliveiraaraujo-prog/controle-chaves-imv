import Header from "../components/Header";

// Guia de uso para quem opera o sistema. Os nomes entre <Ui> são os textos
// exatos dos botões e opções das telas: ao renomear um botão, atualize aqui.

const TEMAS = [
  {
    grupo: "Chaves",
    tom: "chaves",
    itens: [
      { id: "retirar", titulo: "Retirar uma chave" },
      { id: "devolver", titulo: "Devolver uma chave" },
      { id: "chaves", titulo: "Cadastrar chaves" },
      { id: "pessoas", titulo: "Cadastrar pessoas" },
      { id: "historico", titulo: "Consultar o histórico" },
    ],
  },
  {
    grupo: "Salas",
    tom: "salas",
    itens: [
      { id: "trocar", titulo: "Ir para o Controle de Salas" },
      { id: "salas", titulo: "Cadastrar salas" },
      { id: "agendar", titulo: "Agendar uma sala" },
      { id: "liberar", titulo: "Liberar turnos" },
      { id: "painel", titulo: "Painel público de salas" },
    ],
  },
];

function Ui({ children }) {
  return <span className="guide-ui">{children}</span>;
}

function Dica({ children }) {
  return <p className="guide-note guide-tip">{children}</p>;
}

function Cuidado({ children }) {
  return <p className="guide-note guide-warn">{children}</p>;
}

function Tema({ id, titulo, children }) {
  return (
    <section className="guide-card" id={id} aria-labelledby={`${id}-titulo`}>
      <h4 id={`${id}-titulo`}>{titulo}</h4>
      {children}
    </section>
  );
}

function PrintIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9V3h12v6" />
      <rect x="6" y="14" width="12" height="7" rx="1" />
      <path d="M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2" />
    </svg>
  );
}

export default function Ajuda() {
  return (
    <div className="page-container">
      <Header showUser />

      <main className="page-main guide-main">
        <div className="guide-top">
          <div>
            <h2>Guia de uso</h2>
            <p className="guide-sub">
              Passo a passo das tarefas do dia a dia. Clique num tema para ir
              direto a ele.
            </p>
          </div>
          <button
            type="button"
            className="guide-print"
            onClick={() => window.print()}
          >
            <PrintIcon />
            Imprimir guia
          </button>
        </div>

        <div className="guide-layout">
          <nav className="guide-index" aria-label="Temas do guia">
            {TEMAS.map((grupo) => (
              <div key={grupo.grupo} className="guide-index-group">
                <p className={`guide-index-title guide-tone-${grupo.tom}`}>
                  {grupo.grupo}
                </p>
                {grupo.itens.map((item) => (
                  <a key={item.id} href={`#${item.id}`}>
                    {item.titulo}
                  </a>
                ))}
              </div>
            ))}
          </nav>

          <div className="guide-content">
            <h3 className="guide-group guide-tone-chaves">Controle de Chaves</h3>

            <Tema id="retirar" titulo="Retirar uma chave">
              <ol className="guide-steps">
                <li>
                  No <b>Painel</b>, clique em <Ui>Retirar Chave</Ui>.
                </li>
                <li>
                  Em <b>Chave</b>, pesquise e escolha a chave. Só aparecem as
                  que estão disponíveis.
                </li>
                <li>
                  Em <b>Responsável</b>, escolha <Ui>Servidor / Professor</Ui> e
                  selecione a pessoa cadastrada, ou <Ui>Aluno</Ui> e informe
                  nome e telefone.
                </li>
                <li>
                  Informe a <b>Previsão de devolução</b>.
                </li>
                <li>
                  Clique em <Ui>Confirmar Retirada</Ui>.
                </li>
              </ol>
              <Dica>
                O aluno não precisa de cadastro: os dados dele ficam salvos só
                nessa retirada.
              </Dica>
            </Tema>

            <Tema id="devolver" titulo="Devolver uma chave">
              <ol className="guide-steps">
                <li>
                  No <b>Painel</b>, encontre a chave na lista{" "}
                  <b>Chaves Emprestadas</b>.
                </li>
                <li>
                  Clique em <Ui>Devolver</Ui> na linha dela.
                </li>
                <li>
                  Confira o nome da chave e clique em{" "}
                  <Ui>Confirmar devolução</Ui>.
                </li>
              </ol>
              <Dica>
                Chaves com a devolução vencida aparecem com a etiqueta{" "}
                <b>ATRASADA</b>. Se o sistema avisar que a devolução já foi
                feita, outro computador registrou antes: basta atualizar a
                página.
              </Dica>
            </Tema>

            <Tema id="chaves" titulo="Cadastrar, editar e excluir chaves">
              <ol className="guide-steps">
                <li>
                  Abra <b>Chaves</b> no topo.
                </li>
                <li>
                  Preencha <b>Nome</b> e <b>Local</b>. A descrição é opcional.
                </li>
                <li>
                  Clique em <Ui>Cadastrar</Ui>.
                </li>
                <li>
                  Para mudar uma chave, use <Ui>Editar</Ui> ou{" "}
                  <Ui>Excluir</Ui> na lista.
                </li>
                <li>
                  Para mudar a ordem, clique em <Ui>Organizar ordem</Ui>,
                  arraste as chaves e clique em <Ui>Salvar alterações</Ui>.
                </li>
              </ol>
              <Cuidado>
                Uma chave emprestada não pode ser excluída. Registre a
                devolução antes.
              </Cuidado>
            </Tema>

            <Tema id="pessoas" titulo="Cadastrar pessoas">
              <ol className="guide-steps">
                <li>
                  Abra <b>Pessoas</b> no topo.
                </li>
                <li>
                  Preencha <b>Nome</b>, <b>Telefone</b> e <b>Setor</b>. O
                  e-mail é opcional.
                </li>
                <li>
                  Clique em <Ui>Cadastrar</Ui>. Para mudar, use{" "}
                  <Ui>Editar</Ui> ou <Ui>Excluir</Ui> na lista.
                </li>
              </ol>
              <Cuidado>
                Quem está com uma chave emprestada não pode ser excluído até
                devolvê-la.
              </Cuidado>
            </Tema>

            <Tema id="historico" titulo="Consultar o histórico">
              <ol className="guide-steps">
                <li>
                  Abra <b>Histórico</b> no topo.
                </li>
                <li>
                  Em <b>Pesquisar</b>, digite o nome da chave ou da pessoa.
                </li>
                <li>
                  Para um período, preencha <b>De</b> e <b>Até</b>.
                </li>
              </ol>
              <Dica>
                Sem datas, a pesquisa procura nos últimos 90 dias. Para buscar
                algo mais antigo, informe o período.
              </Dica>
            </Tema>

            <h3 className="guide-group guide-tone-salas">Controle de Salas</h3>

            <Tema id="trocar" titulo="Ir para o Controle de Salas">
              <ol className="guide-steps">
                <li>
                  Clique no título <Ui>Controle de Chaves ▾</Ui> no canto
                  superior esquerdo.
                </li>
                <li>
                  Escolha <b>Controle de Salas</b>. Para voltar, faça o mesmo e
                  escolha <b>Controle de Chaves</b>.
                </li>
              </ol>
            </Tema>

            <Tema id="salas" titulo="Cadastrar salas">
              <ol className="guide-steps">
                <li>
                  Abra <b>Salas</b> no topo.
                </li>
                <li>
                  Preencha <b>Nome/Identidade</b> e <b>Local</b>. A descrição é
                  opcional.
                </li>
                <li>
                  Clique em <Ui>Cadastrar</Ui>. A ordem muda em{" "}
                  <Ui>Organizar ordem</Ui>, como nas chaves.
                </li>
              </ol>
              <Cuidado>
                Uma sala com agendamentos não pode ser excluída. Use{" "}
                <b>Resetar agendamentos</b> no agendamento da sala antes.
              </Cuidado>
            </Tema>

            <Tema id="agendar" titulo="Agendar uma sala">
              <ol className="guide-steps">
                <li>
                  Abra <b>Agendamento</b> e, em <b>Selecionar sala</b>, escolha
                  a sala.
                </li>
                <li>
                  Escolha <Ui>Datas específicas</Ui> e clique nos dias no
                  calendário, ou <Ui>Período</Ui> e informe data inicial e
                  final. No período, só entram os dias úteis.
                </li>
                <li>
                  Em <b>Turno</b>, escolha Manhã, Tarde ou Manhã e Tarde.
                </li>
                <li>
                  Em <b>Situação</b>, escolha Ocupado, Manutenção ou Livre.
                </li>
                <li>
                  Em <b>Responsável / Motivo</b>, escreva quem vai usar ou o
                  motivo (até 50 letras).
                </li>
                <li>
                  Clique em <Ui>Aplicar</Ui>.
                </li>
              </ol>
              <Dica>
                Se algum horário já tiver agendamento, o sistema mostra quais
                são. Escolha <b>Substituir e aplicar</b> para trocar, ou{" "}
                <b>Agendar só nos horários livres</b> para manter os que já
                existem.
              </Dica>
              <Cuidado>
                O Responsável / Motivo aparece no painel público de salas. Não
                escreva telefone nem outros dados pessoais.
              </Cuidado>
            </Tema>

            <Tema id="liberar" titulo="Liberar turnos">
              <ol className="guide-steps">
                <li>
                  No <b>Agendamento</b>, com a sala escolhida, veja o quadro{" "}
                  <b>Visão da sala</b>.
                </li>
                <li>
                  Clique no <b>×</b> de um turno para deixá-lo livre na hora.
                </li>
                <li>
                  Para liberar a semana inteira, use o <b>×</b> no fim da linha
                  da semana, no modo <Ui>Mês</Ui>.
                </li>
              </ol>
              <Dica>
                Liberou por engano? Clique em <b>Desfazer</b> no aviso que
                aparece embaixo da tela, por alguns segundos.
              </Dica>
            </Tema>

            <Tema id="painel" titulo="Painel público de salas">
              <ol className="guide-steps">
                <li>
                  O <b>Painel</b> do Controle de Salas mostra a semana de todas
                  as salas, e qualquer pessoa pode abrir, sem login.
                </li>
                <li>
                  Use <Ui>‹ Semana anterior</Ui> e <Ui>Próxima semana ›</Ui>{" "}
                  para navegar.
                </li>
                <li>Clique no nome de uma sala para ver o mês inteiro dela.</li>
              </ol>
            </Tema>
          </div>
        </div>
      </main>
    </div>
  );
}
