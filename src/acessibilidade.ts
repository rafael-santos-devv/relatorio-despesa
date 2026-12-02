const CHAVES = {
  ampliacao: "painelDespesas.ampliacao",
  contraste: "painelDespesas.altoContraste",
  foco: "painelDespesas.focoAmpliado",
  teclado: "painelDespesas.tamanhoTeclado",
} as const;

type TamanhoTeclado = "pequeno" | "medio" | "grande";

function lerPreferencia(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function salvarPreferencia(chave: string, valor: string): void {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    // O recurso continua funcionando nesta sessão mesmo se o navegador bloquear o armazenamento.
  }
}

export function iniciarAcessibilidade(): void {
  const raiz = document.documentElement;
  const widget = document.createElement("div");
  widget.className = "acessibilidade";

  const botaoAbrir = document.createElement("button");
  botaoAbrir.id = "botaoAcessibilidade";
  botaoAbrir.type = "button";
  botaoAbrir.className = "acessibilidade__botao";
  botaoAbrir.setAttribute("aria-expanded", "false");
  botaoAbrir.setAttribute("aria-controls", "painelAcessibilidade");
  botaoAbrir.setAttribute("aria-label", "Abrir opções de acessibilidade");
  botaoAbrir.innerHTML = '<span aria-hidden="true">♿</span><span>Acessibilidade</span>';

  const painel = document.createElement("section");
  painel.id = "painelAcessibilidade";
  painel.className = "acessibilidade__painel";
  painel.setAttribute("role", "region");
  painel.setAttribute("aria-labelledby", "tituloAcessibilidade");
  painel.hidden = true;

  const cabecalho = document.createElement("div");
  cabecalho.className = "acessibilidade__cabecalho";

  const titulo = document.createElement("h2");
  titulo.id = "tituloAcessibilidade";
  titulo.className = "acessibilidade__titulo";
  titulo.tabIndex = -1;
  titulo.textContent = "Acessibilidade";

  const botaoFechar = document.createElement("button");
  botaoFechar.type = "button";
  botaoFechar.className = "botao-secundario";
  botaoFechar.textContent = "Fechar";

  const descricaoLeitor = document.createElement("p");
  descricaoLeitor.className = "acessibilidade__descricao";
  descricaoLeitor.textContent = "A página anuncia mensagens e identifica campos para leitores de tela do dispositivo.";

  const rotuloAmpliacao = document.createElement("label");
  rotuloAmpliacao.className = "acessibilidade__rotulo";
  rotuloAmpliacao.htmlFor = "seletorAmpliacao";
  rotuloAmpliacao.textContent = "Ampliação da tela";

  const seletorAmpliacao = document.createElement("select");
  seletorAmpliacao.id = "seletorAmpliacao";
  seletorAmpliacao.className = "acessibilidade__seletor";
  for (const [valor, rotulo] of [["100", "Normal"], ["110", "Ampliada"], ["125", "Maior"]]) {
    const opcao = document.createElement("option");
    opcao.value = valor;
    opcao.textContent = `${rotulo} (${valor}%)`;
    seletorAmpliacao.append(opcao);
  }

  const botaoContraste = document.createElement("button");
  botaoContraste.type = "button";
  botaoContraste.className = "acessibilidade__acao";
  botaoContraste.setAttribute("aria-pressed", "false");

  const botaoFoco = document.createElement("button");
  botaoFoco.type = "button";
  botaoFoco.className = "acessibilidade__acao";
  botaoFoco.setAttribute("aria-pressed", "false");

  const rotuloTamanhoTeclado = document.createElement("label");
  rotuloTamanhoTeclado.className = "acessibilidade__rotulo";
  rotuloTamanhoTeclado.htmlFor = "seletorTamanhoTeclado";
  rotuloTamanhoTeclado.textContent = "Tamanho do teclado na tela";

  const seletorTamanhoTeclado = document.createElement("select");
  seletorTamanhoTeclado.id = "seletorTamanhoTeclado";
  seletorTamanhoTeclado.className = "acessibilidade__seletor";
  const opcoesTeclado: [TamanhoTeclado, string][] = [
    ["pequeno", "Pequeno"],
    ["medio", "Médio"],
    ["grande", "Grande"],
  ];
  for (const [valor, rotulo] of opcoesTeclado) {
    const opcao = document.createElement("option");
    opcao.value = valor;
    opcao.textContent = rotulo;
    seletorTamanhoTeclado.append(opcao);
  }

  const botaoTecladoVirtual = document.createElement("button");
  botaoTecladoVirtual.id = "botaoTecladoVirtual";
  botaoTecladoVirtual.type = "button";
  botaoTecladoVirtual.className = "acessibilidade__acao";
  botaoTecladoVirtual.textContent = "Abrir teclado na tela";
  botaoTecladoVirtual.setAttribute("aria-controls", "painelTecladoVirtual");
  botaoTecladoVirtual.setAttribute("aria-expanded", "false");
  botaoTecladoVirtual.setAttribute("aria-keyshortcuts", "Alt+K");
  botaoTecladoVirtual.disabled = true;

  const notaTeclado = document.createElement("p");
  notaTeclado.className = "acessibilidade__descricao";
  notaTeclado.textContent = "Para usar, selecione um campo de texto. Atalho: Alt + K.";

  function atualizarTextoContraste(): void {
    const ativo: boolean = raiz.dataset.altoContraste === "sim";
    botaoContraste.textContent = `Alto contraste: ${ativo ? "ativado" : "desativado"}`;
    botaoContraste.setAttribute("aria-pressed", String(ativo));
  }

  function atualizarTextoFoco(): void {
    const ativo: boolean = raiz.dataset.focoAmpliado === "sim";
    botaoFoco.textContent = `Destaque de foco: ${ativo ? "ativado" : "desativado"}`;
    botaoFoco.setAttribute("aria-pressed", String(ativo));
  }

  function fecharPainel(devolverFoco = true): void {
    painel.hidden = true;
    botaoAbrir.setAttribute("aria-expanded", "false");
    if (devolverFoco) botaoAbrir.focus();
  }

  const ampliacaoSalva = lerPreferencia(CHAVES.ampliacao);
  seletorAmpliacao.value = ampliacaoSalva === "110" || ampliacaoSalva === "125" ? ampliacaoSalva : "100";
  raiz.dataset.ampliacao = seletorAmpliacao.value;

  const contrasteSalvo: boolean = lerPreferencia(CHAVES.contraste) === "sim";
  raiz.dataset.altoContraste = contrasteSalvo ? "sim" : "nao";
  atualizarTextoContraste();

  const focoSalvo: boolean = lerPreferencia(CHAVES.foco) === "sim";
  raiz.dataset.focoAmpliado = focoSalvo ? "sim" : "nao";
  atualizarTextoFoco();

  const tamanhoSalvo = lerPreferencia(CHAVES.teclado);
  const tamanhoInicial: TamanhoTeclado = opcoesTeclado.some(([valor]) => valor === tamanhoSalvo)
    ? tamanhoSalvo as TamanhoTeclado
    : "pequeno";
  seletorTamanhoTeclado.value = tamanhoInicial;
  raiz.dataset.tecladoTamanho = tamanhoInicial;

  botaoAbrir.addEventListener("click", () => {
    painel.hidden = !painel.hidden;
    botaoAbrir.setAttribute("aria-expanded", String(!painel.hidden));
    if (!painel.hidden) titulo.focus();
  });
  botaoFechar.addEventListener("click", () => fecharPainel());
  botaoContraste.addEventListener("click", () => {
    const ativo: boolean = raiz.dataset.altoContraste !== "sim";
    raiz.dataset.altoContraste = ativo ? "sim" : "nao";
    salvarPreferencia(CHAVES.contraste, ativo ? "sim" : "nao");
    atualizarTextoContraste();
  });
  botaoFoco.addEventListener("click", () => {
    const ativo: boolean = raiz.dataset.focoAmpliado !== "sim";
    raiz.dataset.focoAmpliado = ativo ? "sim" : "nao";
    salvarPreferencia(CHAVES.foco, ativo ? "sim" : "nao");
    atualizarTextoFoco();
  });
  seletorAmpliacao.addEventListener("change", () => {
    raiz.dataset.ampliacao = seletorAmpliacao.value;
    salvarPreferencia(CHAVES.ampliacao, seletorAmpliacao.value);
  });
  seletorTamanhoTeclado.addEventListener("change", () => {
    const tamanho: TamanhoTeclado = seletorTamanhoTeclado.value as TamanhoTeclado;
    raiz.dataset.tecladoTamanho = tamanho;
    salvarPreferencia(CHAVES.teclado, tamanho);
  });

  document.addEventListener("keydown", (evento: KeyboardEvent) => {
    if (evento.key === "Escape" && !painel.hidden) {
      evento.preventDefault();
      fecharPainel();
    }
  });
  document.addEventListener("fecharMenuAcessibilidade", () => fecharPainel(false));

  cabecalho.append(titulo, botaoFechar);
  painel.append(
    cabecalho,
    descricaoLeitor,
    rotuloAmpliacao,
    seletorAmpliacao,
    botaoContraste,
    botaoFoco,
    rotuloTamanhoTeclado,
    seletorTamanhoTeclado,
    botaoTecladoVirtual,
    notaTeclado,
  );
  widget.append(botaoAbrir, painel);
  document.body.append(widget);
}
