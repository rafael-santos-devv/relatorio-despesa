type AcaoTecla = "letra" | "espaco" | "apagar" | "maiusculas";
type CampoTexto = HTMLInputElement | HTMLTextAreaElement;

const tiposDeTexto = new Set(["text", "email", "password", "tel", "number", "search", "url"]);
const tiposComSelecao = new Set(["password", "search", "tel", "text", "url"]);

function campoAceitaTeclado(campo: EventTarget | null): campo is CampoTexto {
  if (campo instanceof HTMLTextAreaElement) return !campo.disabled && !campo.readOnly;
  return campo instanceof HTMLInputElement && tiposDeTexto.has(campo.type) && !campo.disabled && !campo.readOnly;
}

export function iniciarTecladoVirtual(): void {
  const botaoEncontrado = document.querySelector<HTMLButtonElement>("#botaoTecladoVirtual");
  if (!botaoEncontrado) return;
  const botao: HTMLButtonElement = botaoEncontrado;

  botao.setAttribute("aria-keyshortcuts", "Alt+K");

  const painel = document.createElement("section");
  painel.id = "painelTecladoVirtual";
  painel.className = "teclado-virtual";
  painel.setAttribute("role", "region");
  painel.setAttribute("aria-labelledby", "tituloTecladoVirtual");
  painel.hidden = true;

  const cabecalho = document.createElement("div");
  cabecalho.className = "teclado-virtual__cabecalho";

  const titulo = document.createElement("h2");
  titulo.id = "tituloTecladoVirtual";
  titulo.className = "teclado-virtual__titulo";
  titulo.tabIndex = -1;
  titulo.textContent = "Teclado na tela";

  const botaoMover = document.createElement("button");
  botaoMover.type = "button";
  botaoMover.className = "botao-secundario teclado-virtual__mover";
  botaoMover.textContent = "Mover";
  botaoMover.setAttribute("aria-label", "Ativar movimentação do teclado pelas setas");
  botaoMover.setAttribute("aria-pressed", "false");

  const botaoFechar = document.createElement("button");
  botaoFechar.type = "button";
  botaoFechar.className = "botao-secundario";
  botaoFechar.textContent = "Fechar";
  botaoFechar.setAttribute("aria-label", "Fechar teclado na tela");

  const anuncio = document.createElement("p");
  anuncio.className = "sr-only";
  anuncio.setAttribute("role", "status");
  anuncio.setAttribute("aria-live", "polite");
  anuncio.setAttribute("aria-atomic", "true");

  const teclas = document.createElement("div");
  teclas.className = "teclado-virtual__teclas";

  cabecalho.append(titulo, botaoMover, botaoFechar);
  painel.append(cabecalho, teclas);
  document.body.append(painel, anuncio);

  let campoAtivo: CampoTexto | null = null;
  let focoAoAbrir: HTMLElement | null = null;
  let maiusculasAtivas = false;
  let inputModeAnterior = "";
  let tipoCampoAnterior = "";
  let inicioSelecao = 0;
  let fimSelecao = 0;
  let modoMoverAtivo = false;
  let arraste: { idPonteiro: number; xInicial: number; yInicial: number; esquerdaInicial: number; topoInicial: number } | null = null;

  function anunciar(mensagem: string): void {
    anuncio.textContent = "";
    window.setTimeout(() => {
      anuncio.textContent = mensagem;
    }, 20);
  }

  function criarTecla(rotulo: string, acao: AcaoTecla, valor = "", larga = false): HTMLButtonElement {
    const tecla = document.createElement("button");
    tecla.type = "button";
    tecla.className = `teclado-virtual__tecla${larga ? " teclado-virtual__tecla--larga" : ""}`;
    tecla.dataset.acao = acao;
    tecla.dataset.valor = valor;
    tecla.textContent = rotulo;

    const nomesAcessiveis: Record<AcaoTecla, string> = {
      letra: `Tecla ${valor || rotulo}`,
      espaco: "Inserir espaço",
      apagar: "Apagar caractere",
      maiusculas: "Alternar letras maiúsculas",
    };
    tecla.setAttribute("aria-label", nomesAcessiveis[acao]);
    if (acao === "maiusculas") tecla.setAttribute("aria-pressed", String(maiusculasAtivas));

    return tecla;
  }

  function criarLinha(): HTMLDivElement {
    const linha = document.createElement("div");
    linha.className = "teclado-virtual__linha";
    return linha;
  }

  function guardarSelecao(campo: CampoTexto): void {
    const suportaSelecao = campo instanceof HTMLTextAreaElement ||
      (campo instanceof HTMLInputElement && tiposComSelecao.has(campo.type));
    inicioSelecao = suportaSelecao ? campo.selectionStart ?? campo.value.length : campo.value.length;
    fimSelecao = suportaSelecao ? campo.selectionEnd ?? inicioSelecao : inicioSelecao;
  }

  function desenharTeclado(): void {
    teclas.textContent = "";
    if (!campoAtivo) return;

    const modoNumerico = campoAtivo instanceof HTMLInputElement && (
      tipoCampoAnterior === "number" || campoAtivo.type === "number" || campoAtivo.type === "tel" ||
      inputModeAnterior === "numeric" || inputModeAnterior === "decimal" ||
      campoAtivo.inputMode === "numeric" || campoAtivo.inputMode === "decimal"
    );

    if (modoNumerico) {
      const grupos = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["⌫", "0"]];
      if (tipoCampoAnterior === "number" || campoAtivo.type === "number" ||
          inputModeAnterior === "decimal" || campoAtivo.inputMode === "decimal") {
        grupos[3].push(tipoCampoAnterior === "number" || campoAtivo.type === "number" ? "." : ",");
      }
      for (const grupo of grupos) {
        const linha = criarLinha();
        for (const valor of grupo) {
          linha.append(valor === "⌫" ? criarTecla(valor, "apagar") : criarTecla(valor, "letra", valor));
        }
        teclas.append(linha);
      }
      return;
    }

    const linhaNumeros = criarLinha();
    for (const digito of "1234567890") {
      const valor: string = maiusculasAtivas ? "!@#$%^&*()"["1234567890".indexOf(digito)] : digito;
      linhaNumeros.append(criarTecla(valor, "letra", valor));
    }
    teclas.append(linhaNumeros);

    const linhasDeLetras = [
      ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      ["z", "x", "c", "v", "b", "n", "m"],
      ["á", "é", "í", "ó", "ú", "ã", "õ", "ç"],
      ["@", ".", ",", "-", "_", "+", "=", "/", "?"],
      ["!", "#", "$", "%", "&", "*", "(", ")", "'", "\"", ":", ";"]
    ];

    linhasDeLetras.forEach((grupo, indice) => {
      const linha = criarLinha();
      if (indice === 2) linha.append(criarTecla("⇧", "maiusculas", "", true));

      for (const letra of grupo) {
        const valor: string = maiusculasAtivas ? letra.toLocaleUpperCase("pt-BR") : letra;
        linha.append(criarTecla(valor, "letra", valor));
      }

      if (indice === 2) linha.append(criarTecla("⌫", "apagar", "", true));
      teclas.append(linha);
    });

    const linhaFinal = criarLinha();
    linhaFinal.append(criarTecla("Espaço", "espaco", " ", true));
    teclas.append(linhaFinal);
  }

  function posicionarPainel(esquerda: number, topo: number): void {
    const maxEsquerda: number = Math.max(0, window.innerWidth - painel.offsetWidth);
    const maxTopo: number = Math.max(0, window.innerHeight - painel.offsetHeight);
    painel.style.left = `${Math.min(Math.max(0, esquerda), maxEsquerda)}px`;
    painel.style.top = `${Math.min(Math.max(0, topo), maxTopo)}px`;
    painel.style.right = "auto";
    painel.style.bottom = "auto";
    painel.style.transform = "none";
  }

  function sairDoModoMover(): void {
    modoMoverAtivo = false;
    botaoMover.setAttribute("aria-pressed", "false");
    botaoMover.textContent = "Mover";
    botaoMover.setAttribute("aria-label", "Ativar movimentação do teclado pelas setas");
    anunciar("Modo de movimentação do teclado encerrado.");
  }

  function restaurarCampoAtivo(): void {
    if (!campoAtivo) return;
    if (campoAtivo instanceof HTMLInputElement && tipoCampoAnterior) {
      if (campoAtivo.value.endsWith(".")) campoAtivo.value = campoAtivo.value.slice(0, -1);
      campoAtivo.setAttribute("type", tipoCampoAnterior);
    }
    campoAtivo.inputMode = inputModeAnterior;
    tipoCampoAnterior = "";
  }

  function fecharTeclado(devolverFoco = true): void {
    if (painel.hidden) return;

    restaurarCampoAtivo();
    painel.hidden = true;
    if (modoMoverAtivo) sairDoModoMover();
    botao.setAttribute("aria-expanded", "false");
    botao.textContent = "Abrir teclado na tela";
    anunciar("Teclado na tela fechado.");
    const destinoFoco: HTMLElement | null = focoAoAbrir;
    focoAoAbrir = null;
    if (devolverFoco && destinoFoco?.isConnected) destinoFoco.focus();
  }

  function abrirTeclado(): void {
    if (!campoAtivo) return;

    focoAoAbrir = campoAtivo;
    inputModeAnterior = campoAtivo.inputMode;
    tipoCampoAnterior = campoAtivo instanceof HTMLInputElement &&
      (campoAtivo.type === "number" || campoAtivo.type === "email") ? campoAtivo.type : "";
    if (tipoCampoAnterior) campoAtivo.setAttribute("type", "text");
    campoAtivo.inputMode = "none";
    if (tipoCampoAnterior) {
      campoAtivo.setSelectionRange(campoAtivo.value.length, campoAtivo.value.length);
      guardarSelecao(campoAtivo);
    }
    painel.hidden = false;
    botao.setAttribute("aria-expanded", "true");
    botao.textContent = "Fechar teclado na tela";
    desenharTeclado();
    if (painel.style.left && painel.style.top) {
      posicionarPainel(Number.parseFloat(painel.style.left), Number.parseFloat(painel.style.top));
    }

    const identificadorCampo: string = campoAtivo.labels?.[0]?.textContent?.trim() ?? "campo selecionado";
    anunciar(`Teclado na tela aberto para ${identificadorCampo}. Use Tab para percorrer as teclas.`);
    document.dispatchEvent(new Event("fecharMenuAcessibilidade"));
    titulo.focus();
  }

  document.addEventListener("focusin", (evento: FocusEvent) => {
    const alvo = evento.target;
    if (alvo === botao || painel.contains(alvo as Node)) return;

    if (campoAceitaTeclado(alvo)) {
      if (!painel.hidden && campoAtivo !== alvo) {
        restaurarCampoAtivo();
        focoAoAbrir = alvo;
        inputModeAnterior = alvo.inputMode;
        tipoCampoAnterior = alvo instanceof HTMLInputElement &&
          (alvo.type === "number" || alvo.type === "email") ? alvo.type : "";
        if (tipoCampoAnterior) alvo.setAttribute("type", "text");
        alvo.inputMode = "none";
        campoAtivo = alvo;
        if (tipoCampoAnterior) alvo.setSelectionRange(alvo.value.length, alvo.value.length);
        guardarSelecao(alvo);
        desenharTeclado();
        const identificadorCampo: string = alvo.labels?.[0]?.textContent?.trim() ?? "campo selecionado";
        anunciar(`O teclado na tela agora digita em ${identificadorCampo}.`);
        return;
      }

      campoAtivo = alvo;
      guardarSelecao(alvo);
      botao.disabled = false;
      return;
    }

    if (painel.hidden && (
      alvo instanceof HTMLInputElement || alvo instanceof HTMLSelectElement || alvo instanceof HTMLTextAreaElement
    )) {
      campoAtivo = null;
      botao.disabled = true;
    } else if (!painel.hidden && (
      alvo instanceof HTMLInputElement || alvo instanceof HTMLSelectElement || alvo instanceof HTMLTextAreaElement
    )) {
      fecharTeclado(false);
      campoAtivo = null;
      botao.disabled = true;
    }
  });

  document.addEventListener("focusout", (evento: FocusEvent) => {
    if (evento.target === campoAtivo && campoAtivo) guardarSelecao(campoAtivo);
  });

  document.addEventListener("selectionchange", () => {
    if (campoAtivo && document.activeElement === campoAtivo) guardarSelecao(campoAtivo);
  });

  botao.addEventListener("click", () => {
    if (painel.hidden) abrirTeclado();
    else fecharTeclado();
  });
  botaoFechar.addEventListener("click", () => fecharTeclado());
  botaoMover.addEventListener("click", () => {
    modoMoverAtivo = !modoMoverAtivo;
    botaoMover.setAttribute("aria-pressed", String(modoMoverAtivo));
    botaoMover.textContent = modoMoverAtivo ? "Setas para mover" : "Mover";
    botaoMover.setAttribute(
      "aria-label",
      modoMoverAtivo ? "Movimentação ativada; use as setas ou Escape" : "Ativar movimentação do teclado pelas setas",
    );
    anunciar(modoMoverAtivo
      ? "Movimentação ativada. Use as setas do teclado para reposicionar o teclado na tela. Pressione Escape para encerrar."
      : "Movimentação do teclado encerrada.");
  });

  cabecalho.addEventListener("pointerdown", (evento: PointerEvent) => {
    if (evento.button !== 0 || (evento.target as HTMLElement).closest("button")) return;

    const limites = painel.getBoundingClientRect();
    posicionarPainel(limites.left, limites.top);
    arraste = {
      idPonteiro: evento.pointerId,
      xInicial: evento.clientX,
      yInicial: evento.clientY,
      esquerdaInicial: limites.left,
      topoInicial: limites.top,
    };
    cabecalho.classList.add("teclado-virtual__cabecalho--arrastando");
    cabecalho.setPointerCapture(evento.pointerId);
    evento.preventDefault();
  });

  cabecalho.addEventListener("pointermove", (evento: PointerEvent) => {
    if (!arraste || evento.pointerId !== arraste.idPonteiro) return;
    posicionarPainel(
      arraste.esquerdaInicial + evento.clientX - arraste.xInicial,
      arraste.topoInicial + evento.clientY - arraste.yInicial,
    );
  });

  function finalizarArraste(evento: PointerEvent): void {
    if (!arraste || evento.pointerId !== arraste.idPonteiro) return;
    arraste = null;
    cabecalho.classList.remove("teclado-virtual__cabecalho--arrastando");
    if (cabecalho.hasPointerCapture(evento.pointerId)) cabecalho.releasePointerCapture(evento.pointerId);
    anunciar("Teclado reposicionado.");
  }

  cabecalho.addEventListener("pointerup", finalizarArraste);
  cabecalho.addEventListener("pointercancel", finalizarArraste);

  teclas.addEventListener("click", (evento: MouseEvent) => {
    const tecla = (evento.target as HTMLElement).closest<HTMLButtonElement>("button[data-acao]");
    if (!tecla || !campoAtivo) return;

    const acao = tecla.dataset.acao as AcaoTecla;
    const valor: string = tecla.dataset.valor ?? "";

    if (acao === "maiusculas") {
      maiusculasAtivas = !maiusculasAtivas;
      desenharTeclado();
      teclas.querySelector<HTMLButtonElement>('[data-acao="maiusculas"]')?.focus();
      return;
    }

    const texto = acao === "apagar" ? "" : acao === "espaco" ? " " : valor;
    const suportaSelecao = campoAtivo instanceof HTMLTextAreaElement ||
      (campoAtivo instanceof HTMLInputElement && tiposComSelecao.has(campoAtivo.type));
    const campoTemFoco = document.activeElement === campoAtivo;
    const inicio = suportaSelecao
      ? campoTemFoco ? campoAtivo.selectionStart ?? inicioSelecao : inicioSelecao
      : campoAtivo.value.length;
    const fim = suportaSelecao
      ? campoTemFoco ? campoAtivo.selectionEnd ?? fimSelecao : fimSelecao
      : inicio;
    const inicioRemocao = acao === "apagar" && inicio === fim ? Math.max(0, inicio - 1) : inicio;
    const novoValor = campoAtivo.value.slice(0, inicioRemocao) + texto + campoAtivo.value.slice(fim);

    const campoDecimal = tipoCampoAnterior === "number" || inputModeAnterior === "decimal";
    if (campoDecimal && (valor === "." || valor === ",") && /[.,]/.test(campoAtivo.value)) return;

    if (campoAtivo.maxLength < 0 || novoValor.length <= campoAtivo.maxLength) {
      if (suportaSelecao) campoAtivo.setRangeText(texto, inicioRemocao, fim, "end");
      else campoAtivo.value = novoValor;
    } else {
      anunciar(`Limite de ${campoAtivo.maxLength} caracteres atingido.`);
      return;
    }

    campoAtivo.dispatchEvent(new Event("input", { bubbles: true }));

    const possuiSelecao = campoAtivo instanceof HTMLTextAreaElement ||
      (campoAtivo instanceof HTMLInputElement && tiposComSelecao.has(campoAtivo.type));
    if (possuiSelecao) {
      const posicaoCursor = inputModeAnterior === "numeric" || inputModeAnterior === "decimal"
        ? campoAtivo.value.length
        : Math.min(inicioRemocao + texto.length, campoAtivo.value.length);
      campoAtivo.setSelectionRange(posicaoCursor, posicaoCursor);
      inicioSelecao = posicaoCursor;
      fimSelecao = posicaoCursor;
    } else {
      inicioSelecao = campoAtivo.value.length;
      fimSelecao = inicioSelecao;
    }

  });

  document.addEventListener("keydown", (evento: KeyboardEvent) => {
    if (modoMoverAtivo && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(evento.key)) {
      evento.preventDefault();
      const limites = painel.getBoundingClientRect();
      const passo: number = evento.shiftKey ? 40 : 16;
      const deslocamentos: Record<string, [number, number, string]> = {
        ArrowUp: [0, -passo, "para cima"],
        ArrowDown: [0, passo, "para baixo"],
        ArrowLeft: [-passo, 0, "para a esquerda"],
        ArrowRight: [passo, 0, "para a direita"],
      };
      const [x, y, direcao] = deslocamentos[evento.key];
      posicionarPainel(limites.left + x, limites.top + y);
      anunciar(`Teclado movido ${direcao}.`);
      return;
    }

    if (modoMoverAtivo && evento.key === "Escape") {
      evento.preventDefault();
      sairDoModoMover();
      return;
    }

    if (evento.altKey && evento.key.toLowerCase() === "k" && (
      !painel.hidden || campoAceitaTeclado(document.activeElement)
    )) {
      evento.preventDefault();
      if (painel.hidden) {
        const ativo = document.activeElement;
        if (campoAceitaTeclado(ativo)) {
          campoAtivo = ativo;
          botao.disabled = false;
          abrirTeclado();
        }
      } else {
        fecharTeclado();
      }
      return;
    }

    if (!painel.hidden && evento.key === "Escape") {
      evento.preventDefault();
      fecharTeclado();
    }
  });
}
