import { useEffect, useId, useRef, useState } from "react";

// Modal de confirmação (proposta B): etiqueta do tipo de ação, título com o
// nome do item, uma frase com a consequência e botões em largura total.
// Com `requireText`, o botão de confirmar só é liberado depois que o usuário
// digitar exatamente esse texto. `secondaryLabel` + `onSecondary` adicionam
// uma terceira opção entre confirmar e cancelar.
export default function ConfirmDialog({
  tone = "danger",
  tag,
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancelar",
  busyLabel = "Aguarde...",
  requireText,
  secondaryLabel,
  onSecondary,
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const descId = useId();
  const inputId = useId();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const cancelRef = useRef(null);
  const inputRef = useRef(null);

  const locked = Boolean(requireText) && typed.trim() !== requireText.trim();

  useEffect(() => {
    (requireText ? inputRef : cancelRef).current?.focus();
  }, [requireText]);

  useDialogEscape(onCancel, busy);

  async function run(action) {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  }

  function handleConfirm() {
    if (locked) return;
    run(onConfirm);
  }

  return (
    <div className="modal-overlay" onClick={busy ? undefined : onCancel}>
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(e) => e.stopPropagation()}
      >
        {tag && <span className={`confirm-tag confirm-tag-${tone}`}>{tag}</span>}
        <h2 id={titleId} className="confirm-title">
          {title}
        </h2>
        <div id={descId} className="confirm-text">
          {children}
        </div>

        {requireText && (
          <>
            <label htmlFor={inputId} className="confirm-label">
              Para confirmar, digite <strong>{requireText}</strong>
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              className="confirm-input"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleConfirm();
              }}
              placeholder={requireText}
              autoComplete="off"
              disabled={busy}
            />
          </>
        )}

        <div className="confirm-actions">
          <button
            type="button"
            className={`confirm-btn confirm-btn-${tone}`}
            onClick={handleConfirm}
            disabled={locked || busy}
          >
            {busy ? busyLabel : confirmLabel}
          </button>
          {secondaryLabel && onSecondary && (
            <button
              type="button"
              className="confirm-btn confirm-btn-secondary"
              onClick={() => run(onSecondary)}
              disabled={busy}
            >
              {secondaryLabel}
            </button>
          )}
          <button
            ref={cancelRef}
            type="button"
            className="confirm-btn confirm-btn-cancel"
            onClick={onCancel}
            disabled={busy}
          >
            {cancelLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

// Aviso de erro (visual da proposta A dentro da estrutura da proposta B):
// ícone vermelho, título, orientação e a mensagem técnica como detalhe.
export function ErrorDialog({
  title,
  message,
  detail,
  retryLabel = "Tentar novamente",
  closeLabel = "Fechar",
  onRetry,
  onClose,
}) {
  const titleId = useId();
  const descId = useId();
  const [busy, setBusy] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useDialogEscape(onClose, busy);

  async function handleRetry() {
    if (busy) return;
    setBusy(true);
    try {
      await onRetry();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={busy ? undefined : onClose}>
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="confirm-icon-error" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v6M12 16.5v.5" />
          </svg>
        </div>
        <h2 id={titleId} className="confirm-title">
          {title}
        </h2>
        <div id={descId}>
          <p className="confirm-text">{message}</p>
          {detail && <p className="confirm-detail">Detalhe: {detail}</p>}
        </div>

        <div className="confirm-actions">
          {onRetry && (
            <button
              type="button"
              className="confirm-btn confirm-btn-primary"
              onClick={handleRetry}
              disabled={busy}
            >
              {busy ? "Aguarde..." : retryLabel}
            </button>
          )}
          <button
            ref={closeRef}
            type="button"
            className="confirm-btn confirm-btn-cancel"
            onClick={onClose}
            disabled={busy}
          >
            {closeLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

function useDialogEscape(onClose, busy) {
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape" && !busy) onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose, busy]);
}
