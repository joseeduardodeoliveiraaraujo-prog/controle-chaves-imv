export const REQUIRED_ENV_VARS = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_MESSAGING_SENDER_ID",
  "VITE_FIREBASE_APP_ID",
];

// Identificador público do projeto de teste (aparece no auth domain e no bundle),
// não é credencial. Existe aqui para bloquear esse projeto em builds de produção.
export const TEST_PROJECT_ID = "controle-chaves-teste";

export const FIREBASE_ENV_VARS = [
  ...REQUIRED_ENV_VARS,
  "VITE_FIREBASE_EXPECTED_PROJECT_ID",
];

const isFilled = (value) => typeof value === "string" && value.trim() !== "";

export function findEnvLeaks({ env, scopedEnv, mode, scopeSource, otherSource }) {
  if (!scopedEnv) return [];

  const leaked = FIREBASE_ENV_VARS.filter(
    (name) => isFilled(env[name]) && !isFilled(scopedEnv[name])
  );

  if (leaked.length === 0) return [];

  const label = mode === "production" ? "produção" : "desenvolvimento";

  return [
    `Ambiente de ${label}: ${leaked.join(", ")} não está definida no escopo ` +
      `deste ambiente (${scopeSource}), mas está sendo usada pelo build. ` +
      `Esses valores vêm de ${otherSource}. Defina-as em ${scopeSource} ou ` +
      "remova-as de lá para impedir a mistura de ambientes.",
  ];
}

export function validateFirebaseEnv({ mode, env, scopedEnv, scopeSource, otherSource }) {
  const errors = [];
  const isProduction = mode === "production";
  const label = isProduction ? "produção" : "desenvolvimento";

  const missing = REQUIRED_ENV_VARS.filter((name) => !isFilled(env[name]));

  if (missing.length > 0) {
    errors.push(
      `Variáveis obrigatórias ausentes ou vazias: ${missing.join(", ")}. ` +
        `Preencha-as no arquivo do ambiente (${scopeSource ?? ".env.<modo>"}) ` +
        "ou no painel da plataforma de deploy."
    );
    errors.push(
      ...findEnvLeaks({ env, scopedEnv, mode, scopeSource, otherSource })
    );
    return errors;
  }

  const projectId = env.VITE_FIREBASE_PROJECT_ID.trim();
  const declaredExpected = env.VITE_FIREBASE_EXPECTED_PROJECT_ID;
  const expectedProjectId = isFilled(declaredExpected)
    ? declaredExpected.trim()
    : isProduction
      ? ""
      : TEST_PROJECT_ID;

  if (isProduction) {
    if (!isFilled(declaredExpected)) {
      errors.push(
        "Ambiente de produção: defina VITE_FIREBASE_EXPECTED_PROJECT_ID com o " +
          "ID do projeto Firebase de produção. O build não pode assumir nenhum " +
          "projeto por padrão."
      );
    }

    if (projectId === TEST_PROJECT_ID) {
      errors.push(
        `Ambiente de produção: VITE_FIREBASE_PROJECT_ID aponta para o projeto de teste "${TEST_PROJECT_ID}". ` +
          "O build foi interrompido para impedir que a produção use o Firebase de teste."
      );
    }
  }

  if (isFilled(expectedProjectId) && projectId !== expectedProjectId) {
    errors.push(
      `Ambiente de ${label}: VITE_FIREBASE_PROJECT_ID ("${projectId}") não ` +
        `corresponde ao projeto esperado ("${expectedProjectId}").`
    );
  }

  if (isProduction) {
    const authDomain = env.VITE_FIREBASE_AUTH_DOMAIN.trim();
    if (!authDomain.startsWith(`${projectId}.`)) {
      errors.push(
        `Ambiente de produção: VITE_FIREBASE_AUTH_DOMAIN ("${authDomain}") não ` +
          `corresponde a VITE_FIREBASE_PROJECT_ID ("${projectId}").`
      );
    }
  }

  errors.push(
    ...findEnvLeaks({ env, scopedEnv, mode, scopeSource, otherSource })
  );

  return errors;
}

export function formatFirebaseEnvErrors(errors) {
  return [
    "Configuração do Firebase inválida:",
    ...errors.map((error) => `  - ${error}`),
  ].join("\n");
}
