import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { NOVIDADES } from "../data/novidades";

export function SparkIcon({ size = 15 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
      <path d="M19 17l.7 1.8 1.8.7-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7z" />
    </svg>
  );
}

export default function NovidadesDialog({ nova, onClose }) {
  const okRef = useRef(null);
  const versao = NOVIDADES[0];

  useEffect(() => {
    okRef.current?.focus();
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  if (!versao) return null;

  return createPortal(
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="news-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="news-title"
      >
        <div className="news-header">
          <span className="news-icon">
            <SparkIcon size={22} />
          </span>
          <div className="news-heading">
            {nova && <span className="news-tag">Nova atualização</span>}
            <h2 id="news-title">O que mudou no sistema</h2>
            <p>{versao.titulo}</p>
          </div>
          <button
            type="button"
            className="news-close"
            aria-label="Fechar"
            onClick={onClose}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="news-body">
          {versao.secoes.map((secao) => (
            <div key={secao.nome} className="news-section">
              <h3 className={`news-section-title news-tone-${secao.tom}`}>
                {secao.nome}
              </h3>
              <ul className="news-list">
                {secao.itens.map((item) => (
                  <li key={item.destaque}>
                    <b>{item.destaque}</b> {item.texto}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="news-footer">
          <div className="news-footer-text">
            <Link to="/ajuda" className="news-guide-link" onClick={onClose}>
              Ver guia de uso completo →
            </Link>
            <p>
              Para rever depois, use o botão <b>Novidades</b> no topo.
            </p>
          </div>
          <button
            ref={okRef}
            type="button"
            className="news-ok"
            onClick={onClose}
          >
            Entendi
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
}
