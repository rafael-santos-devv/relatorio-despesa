import "dotenv/config";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import type { RespostaErro } from "../src/types.ts";
import { avisarSeSegredoPadrao } from "./autenticacao.ts";
import { conexaoBanco } from "./conexao.ts";
import { rotasAutenticacao } from "./rotasAutenticacao.ts";
import { rotasDespesas } from "./rotasDespesas.ts";

const PORTA_API: number = Number(process.env.PORTA_API ?? 3333);

const aplicacao = express();

aplicacao.use(express.json());

aplicacao.use("/api/auth", rotasAutenticacao);
aplicacao.use("/api/despesas", rotasDespesas);

aplicacao.use("/api", (_requisicao: Request, resposta: Response<RespostaErro>) => {
  resposta.status(404).json({ mensagem: "Rota não encontrada." });
});

// Tratamento centralizado de erros (JSON inválido, falhas de leitura do banco, etc.).
aplicacao.use((erro: Error, _requisicao: Request, resposta: Response<RespostaErro>, _proximo: NextFunction) => {
  if (erro instanceof SyntaxError) {
    resposta.status(400).json({ mensagem: "Corpo da requisição inválido." });
    return;
  }

  console.error(erro);
  resposta.status(500).json({ mensagem: "Erro interno no servidor." });
});

async function iniciarServidor(): Promise<void> {
  try {
    await conexaoBanco.query("SELECT 1");
  } catch (erro) {
    console.error("Não foi possível conectar ao MySQL. Confira o servidor e as variáveis do .env.", erro);
    await conexaoBanco.end();
    process.exitCode = 1;
    return;
  }

  aplicacao.listen(PORTA_API, () => {
    avisarSeSegredoPadrao();
    console.log(`API do Painel de Despesas conectada ao MySQL em http://localhost:${PORTA_API}`);
  });
}

void iniciarServidor();
