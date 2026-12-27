import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import NovidadesDialog, { SparkIcon } from "./NovidadesDialog";
import Logo from "./Logo";
import { novidadesPendentes, marcarNovidadesVistas } from "../utils/novidades";

const KEY_ENV_LINKS = [
  { to: "/dashboard", label: "Painel" },
  { to: "/chaves", label: "Chaves" },
  { to: "/pessoas", label: "Pessoas" },
  { to: "/historico", label: "Histórico" },
];

const SALAS_ENV_LINKS = [
  { to: "/salas", label: "Painel" },
  { to: "/salas/admin", label: "Salas" },
  { to: "/salas/agendamento", label: "Agendamento" },
];

export default function Header({ showUser = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const titleWrapRef = useRef(null);

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Abre sozinha na primeira visita deste computador depois de uma atualização.
  const [newsPending, setNewsPending] = useState(() => novidadesPendentes());
  const [newsOpen, setNewsOpen] = useState(() => novidadesPendentes());

  const closeNews = useCallback(() => {
    marcarNovidadesVistas();
    setNewsPending(false);
    setNewsOpen(false);
  }, []);

  const isSalasEnv = pathname.startsWith("/salas");
  const currentTitle = isSalasEnv ? "Controle de Salas" : "Controle de Chaves";

  useEffect(() => {
    function handleClickOutside(e) {
      if (
        titleWrapRef.current &&
        !titleWrapRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function goTo(path) {
    setMenuOpen(false);
    navigate(path);
  }

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="page-header">
      <div className="header-left">
        <div className="header-title-wrap" ref={titleWrapRef}>
          <Logo size={28} className="header-logo" />
          <button
            type="button"
            className={`header-selector ${menuOpen ? "open" : ""}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="header-selector-label">{currentTitle}</span>
            <span className="header-selector-caret" aria-hidden="true">&#9662;</span>
          </button>

          {menuOpen && (
            <div className="header-menu" role="menu">
              <button
                type="button"
                role="menuitem"
                className={`header-menu-item ${isSalasEnv ? "" : "active"}`}
                onClick={() => goTo("/dashboard")}
              >
                Controle de Chaves
              </button>
              <button
                type="button"
                role="menuitem"
                className={`header-menu-item ${isSalasEnv ? "active" : ""}`}
                onClick={() => goTo("/salas")}
              >
                Controle de Salas
              </button>
            </div>
          )}
        </div>

        <nav className="header-nav">
          {isSalasEnv ? (
            SALAS_ENV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-link ${pathname === link.to ? "active" : ""}`}
              >
                {link.label}
              </Link>
            ))
          ) : (
            KEY_ENV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-link ${pathname === link.to ? "active" : ""}`}
              >
                {link.label}
              </Link>
            ))
          )}
        </nav>
      </div>

      {(showUser || isSalasEnv) && (
        <div className="header-right">
          {user && (
            <button
              type="button"
              className="header-news-btn"
              aria-label={
                newsPending ? "Novidades (há uma atualização nova)" : "Novidades"
              }
              onClick={() => setNewsOpen(true)}
            >
              <SparkIcon />
              Novidades
              {newsPending && <span className="header-news-dot" aria-hidden="true" />}
            </button>
          )}
          {user && (
            <Link
              to="/ajuda"
              className={`header-help-link ${pathname === "/ajuda" ? "active" : ""}`}
              aria-current={pathname === "/ajuda" ? "page" : undefined}
            >
              Ajuda
            </Link>
          )}
          <span className="header-email">{user?.email}</span>
          <button onClick={handleLogout}>Sair</button>
        </div>
      )}

      {user && newsOpen && (
        <NovidadesDialog nova={newsPending} onClose={closeNews} />
      )}
    </header>
  );
}