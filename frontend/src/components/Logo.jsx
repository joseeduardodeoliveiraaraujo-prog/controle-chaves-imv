// Logo do sistema (folha de calendário com uma chave). O mesmo desenho está em public/favicon.svg:
// ao mudar um, mude o outro.
export default function Logo({ size = 28, className = "", title }) {
  const a11y = title
    ? { role: "img", "aria-label": title }
    : { "aria-hidden": "true" };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      focusable="false"
      {...a11y}
    >
      <rect x="3" y="7" width="58" height="54" rx="12" fill="#fff" stroke="#0f172a" strokeWidth="4" />
      <path d="M3 19a12 12 0 0 1 12-12h34a12 12 0 0 1 12 12v5H3z" fill="#2563eb" />
      <path d="M20 3v10M44 3v10" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="22" cy="42" r="6.5" fill="none" stroke="#0f172a" strokeWidth="4.5" />
      <path
        d="M28.5 42H49M43 42v6M48.5 42v5"
        fill="none"
        stroke="#0f172a"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
