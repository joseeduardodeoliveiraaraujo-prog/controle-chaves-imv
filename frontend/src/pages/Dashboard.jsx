import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getKeys, getActiveMovements, returnKey } from "../services/firestore";
import Modal from "../components/Modal";
import Header from "../components/Header";
import WithdrawalForm from "../components/WithdrawalForm";
import KeyCabinet from "../components/KeyCabinet";
import ConfirmDialog, { ErrorDialog } from "../components/ConfirmDialog";
import { formatDateTime } from "../utils/format";

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    borrowed: 0,
    overdue: 0,
  });
  const [keys, setKeys] = useState([]);
  const [activeMovements, setActiveMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [returnTarget, setReturnTarget] = useState(null);
  const [returnError, setReturnError] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const [keys, movements] = await Promise.all([
        getKeys(),
        getActiveMovements(),
      ]);

      const now = new Date();
      let overdueCount = 0;

      movements.forEach((m) => {
        if (m.expectedReturnAt && m.expectedReturnAt.toDate() < now) {
          overdueCount++;
        }
      });

      setStats({
        total: keys.length,
        available: keys.filter((k) => k.status === "available").length,
        borrowed: movements.length,
        overdue: overdueCount,
      });

      setKeys(keys);
      setActiveMovements(movements);
      setError("");
    } catch {
      setError(
        "Não foi possível carregar o painel. Os dados das chaves não estão disponíveis no momento."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleRetry() {
    setLoading(true);
    loadDashboard();
  }

  function handleWithdrawalSuccess() {
    setShowModal(false);
    loadDashboard();
  }

  async function submitReturn(movement) {
    try {
      await returnKey(movement.id, movement.keyId);
      setReturnTarget(null);
      setReturnError(null);
    } catch (err) {
      setReturnTarget(null);
      setReturnError({
        movement,
        detail: err.message || "Erro ao devolver chave.",
      });
    }
    await loadDashboard();
  }

  return (
    <div className="page-container">
      <Header showUser />

      <main className="page-main">
        <div className="page-title-row">
          <h2>Painel</h2>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            Retirar Chave
          </button>
        </div>

        {loading ? (
          <div className="loading-inline">
            <div className="spinner"></div>
            <span>Carregando...</span>
          </div>
        ) : error ? (
          <div className="error" role="alert">
            <p>{error}</p>
            <button type="button" className="btn-primary error-retry" onClick={handleRetry}>
              Tentar novamente
            </button>
          </div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-number">{stats.total}</span>
                <span className="stat-label">Total</span>
              </div>
              <div className="stat-card available">
                <span className="stat-number">{stats.available}</span>
                <span className="stat-label">Disponíveis</span>
              </div>
              <div className="stat-card borrowed">
                <span className="stat-number">{stats.borrowed}</span>
                <span className="stat-label">Emprestadas</span>
              </div>
              <div className="stat-card overdue">
                <span className="stat-number">{stats.overdue}</span>
                <span className="stat-label">Atrasadas</span>
              </div>
            </div>

            <KeyCabinet keys={keys} movements={activeMovements} />

            <section className="movements-section">
              <h3>Chaves Emprestadas</h3>
              {activeMovements.length === 0 ? (
                <p className="empty-message">Nenhuma chave emprestada no momento.</p>
              ) : (
                <div className="keys-list">
                  {activeMovements.map((m) => {
                    const now = new Date();
                    const isOverdue =
                      m.expectedReturnAt && m.expectedReturnAt.toDate() < now;

                    return (
                      <div
                        key={m.id}
                        className={`key-card ${isOverdue ? "overdue" : ""}`}
                      >
                        <div className="key-info">
                          <strong>{m.keyName}</strong>
                          <span>Responsável: {m.personName}</span>
                          <span>
                            Retirada:{" "}
                            {m.borrowedAt
                              ? m.borrowedAt.toDate().toLocaleString("pt-BR")
                              : "—"}
                          </span>
                          <span>
                            Previsão:{" "}
                            {m.expectedReturnAt
                              ? m.expectedReturnAt.toDate().toLocaleDateString("pt-BR")
                              : "—"}
                            {isOverdue && <span className="overdue-tag"> ATRASADA</span>}
                          </span>
                        </div>
                        <div className="key-actions">
                          <button
                            className="btn-return"
                            onClick={() => setReturnTarget(m)}
                          >
                            Devolver
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <nav className="nav-cards">
              <Link to="/chaves" className="nav-card">
                <h3>Chaves</h3>
                <p>Cadastrar e gerenciar chaves</p>
              </Link>
              <Link to="/pessoas" className="nav-card">
                <h3>Pessoas</h3>
                <p>Cadastrar pessoas autorizadas</p>
              </Link>
              <Link to="/historico" className="nav-card">
                <h3>Histórico</h3>
                <p>Ver todas as movimentações</p>
              </Link>
            </nav>
          </>
        )}
      </main>

      {showModal && (
        <Modal title="Retirar Chave" onClose={() => setShowModal(false)}>
          <WithdrawalForm
            onSuccess={handleWithdrawalSuccess}
            onCancel={() => setShowModal(false)}
          />
        </Modal>
      )}

      {returnTarget && (
        <ConfirmDialog
          tone="success"
          tag="Devolução"
          title={`Devolver a chave ${returnTarget.keyName}?`}
          confirmLabel="Confirmar devolução"
          busyLabel="Devolvendo..."
          onConfirm={() => submitReturn(returnTarget)}
          onCancel={() => setReturnTarget(null)}
        >
          <p>
            Está com <strong>{returnTarget.personName}</strong>
            {returnTarget.borrowedAt &&
              ` desde ${formatDateTime(returnTarget.borrowedAt.toDate())}`}
            . Ela volta a ficar disponível no claviculário.
          </p>
        </ConfirmDialog>
      )}

      {returnError && (
        <ErrorDialog
          title={`Não foi possível devolver a chave ${returnError.movement.keyName}`}
          message="Nada foi alterado. Verifique a conexão com a internet e tente de novo."
          detail={returnError.detail}
          onRetry={() => submitReturn(returnError.movement)}
          onClose={() => setReturnError(null)}
        />
      )}
    </div>
  );
}
