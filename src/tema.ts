const CHAVE_TEMA = "painelDespesas.tema";

type Tema = "claro" | "escuro";

export function iniciarControleTema(): void {
  const botaoTema = document.querySelector<HTMLButtonElement>("#botaoTema");
  if (!botaoTema) return;

  const atualizarTextoBotao = (): void => {
    const temaAtual: Tema = document.documentElement.dataset.tema === "claro" ? "claro" : "escuro";
    const proximoTema: Tema = temaAtual === "escuro" ? "claro" : "escuro";

    botaoTema.textContent = proximoTema === "claro" ? "☀️ Modo claro" : "🌙 Modo escuro";
    botaoTema.setAttribute("aria-label", `Ativar modo ${proximoTema}`);
    botaoTema.setAttribute("aria-pressed", String(temaAtual === "claro"));
  };

  botaoTema.addEventListener("click", () => {
    const temaAtual: Tema = document.documentElement.dataset.tema === "claro" ? "claro" : "escuro";
    const novoTema: Tema = temaAtual === "escuro" ? "claro" : "escuro";

    document.documentElement.dataset.tema = novoTema;
    localStorage.setItem(CHAVE_TEMA, novoTema);
    atualizarTextoBotao();
  });

  atualizarTextoBotao();
}
