import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { DadosDespesa, Despesa, Usuario } from "../src/types.ts";
import { conexaoBanco } from "./conexao.ts";

type LinhaUsuario = RowDataPacket & {
  id: number;
  nomeCompleto: string;
  email: string;
  telefone: string;
  cpf: string;
  senhaHash: string;
  criadoEm: string;
};

type LinhaLancamento = RowDataPacket & {
  id: number;
  usuarioId: number;
  descricao: string;
  valor: number;
  categoria: string;
  data: string;
};

const COLUNAS_USUARIO = `
  id,
  nome_completo AS nomeCompleto,
  email,
  telefone,
  cpf,
  senha_hash AS senhaHash,
  criado_em AS criadoEm
`;

const COLUNAS_LANCAMENTO = `
  l.id,
  l.usuario_id AS usuarioId,
  l.descricao,
  l.valor,
  c.nome AS categoria,
  DATE_FORMAT(l.data_lancamento, '%Y-%m-%d') AS data
`;

function converterUsuario(linha: LinhaUsuario): Usuario {
  return {
    ...linha,
    id: String(linha.id),
    criadoEm: `${linha.criadoEm.replace(" ", "T")}Z`,
  };
}

function converterLancamento(linha: LinhaLancamento): Despesa {
  const categoriasPorNome: Record<string, Despesa["categoria"]> = {
    "Alimentação": "Alimentação",
    Transporte: "Transporte",
    Moradia: "Moradia",
    Lazer: "Lazer",
    "Saúde": "Saúde",
    Educação: "Educação",
    Educacao: "Educação",
  };
  const categoria: Despesa["categoria"] | undefined = categoriasPorNome[linha.categoria];

  if (!categoria) {
    throw new Error(`A categoria '${linha.categoria}' não é compatível com a tela de despesas.`);
  }

  return {
    id: String(linha.id),
    usuarioId: String(linha.usuarioId),
    titulo: linha.descricao,
    valor: linha.valor,
    categoria,
    data: linha.data,
  };
}

async function buscarUsuario(campo: "email" | "cpf" | "id", valor: string): Promise<Usuario | undefined> {
  const colunaBanco = { email: "email", cpf: "cpf", id: "id" }[campo];
  const [linhas] = await conexaoBanco.execute<LinhaUsuario[]>(
    `SELECT ${COLUNAS_USUARIO} FROM usuarios WHERE ${colunaBanco} = ? LIMIT 1`,
    [valor],
  );

  return linhas[0] ? converterUsuario(linhas[0]) : undefined;
}

function formatarDataHoraMySql(dataIso: string): string {
  return dataIso.slice(0, 19).replace("T", " ");
}

export function buscarUsuarioPorEmail(email: string): Promise<Usuario | undefined> {
  return buscarUsuario("email", email.trim().toLowerCase());
}

export function buscarUsuarioPorCpf(cpf: string): Promise<Usuario | undefined> {
  return buscarUsuario("cpf", cpf);
}

export function buscarUsuarioPorId(idUsuario: string): Promise<Usuario | undefined> {
  return buscarUsuario("id", idUsuario);
}

export async function inserirUsuario(dadosUsuario: Omit<Usuario, "id" | "criadoEm">): Promise<Usuario> {
  const criadoEm: string = new Date().toISOString();
  const [resultado] = await conexaoBanco.execute<ResultSetHeader>(
    `INSERT INTO usuarios (nome_completo, email, telefone, cpf, senha_hash, criado_em)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      dadosUsuario.nomeCompleto,
      dadosUsuario.email,
      dadosUsuario.telefone,
      dadosUsuario.cpf,
      dadosUsuario.senhaHash,
      formatarDataHoraMySql(criadoEm),
    ],
  );

  return {
    ...dadosUsuario,
    id: String(resultado.insertId),
    criadoEm,
  };
}

async function buscarIdCategoriaDespesa(nomeCategoria: string): Promise<number> {
  const [linhas] = await conexaoBanco.execute<(RowDataPacket & { id: number })[]>(
    `SELECT id FROM categorias
     WHERE (nome = ? OR (? = 'Educação' AND nome = 'Educacao'))
       AND tipo = 'DESPESA'
     LIMIT 1`,
    [nomeCategoria, nomeCategoria],
  );

  if (!linhas[0]) {
    throw new Error(`A categoria de despesa '${nomeCategoria}' não existe na tabela categorias.`);
  }

  return linhas[0].id;
}

async function buscarLancamento(idUsuario: string, idLancamento: string): Promise<Despesa | null> {
  const [linhas] = await conexaoBanco.execute<LinhaLancamento[]>(
    `SELECT ${COLUNAS_LANCAMENTO}
     FROM lancamentos l
     INNER JOIN categorias c ON c.id = l.categoria_id
     WHERE l.id = ? AND l.usuario_id = ? AND l.tipo = 'DESPESA'
     LIMIT 1`,
    [idLancamento, idUsuario],
  );

  return linhas[0] ? converterLancamento(linhas[0]) : null;
}

export async function listarDespesasDoUsuario(idUsuario: string): Promise<Despesa[]> {
  const [linhas] = await conexaoBanco.execute<LinhaLancamento[]>(
    `SELECT ${COLUNAS_LANCAMENTO}
     FROM lancamentos l
     INNER JOIN categorias c ON c.id = l.categoria_id
     WHERE l.usuario_id = ? AND l.tipo = 'DESPESA'
     ORDER BY l.data_lancamento DESC, l.id DESC`,
    [idUsuario],
  );

  return linhas.map(converterLancamento);
}

export async function inserirDespesa(idUsuario: string, dadosDespesa: DadosDespesa): Promise<Despesa> {
  const idCategoria: number = await buscarIdCategoriaDespesa(dadosDespesa.categoria);
  const [resultado] = await conexaoBanco.execute<ResultSetHeader>(
    `INSERT INTO lancamentos (descricao, valor, tipo, data_lancamento, categoria_id, usuario_id)
     VALUES (?, ?, 'DESPESA', ?, ?, ?)`,
    [dadosDespesa.titulo.trim(), dadosDespesa.valor, dadosDespesa.data, idCategoria, idUsuario],
  );

  return {
    id: String(resultado.insertId),
    usuarioId: idUsuario,
    titulo: dadosDespesa.titulo.trim(),
    valor: dadosDespesa.valor,
    categoria: dadosDespesa.categoria,
    data: dadosDespesa.data,
  };
}

export async function atualizarDespesa(
  idUsuario: string,
  idDespesa: string,
  dadosDespesa: DadosDespesa,
): Promise<Despesa | null> {
  const despesaExistente: Despesa | null = await buscarLancamento(idUsuario, idDespesa);
  if (!despesaExistente) return null;

  const idCategoria: number = await buscarIdCategoriaDespesa(dadosDespesa.categoria);
  await conexaoBanco.execute(
    `UPDATE lancamentos
     SET descricao = ?, valor = ?, categoria_id = ?, data_lancamento = ?
     WHERE id = ? AND usuario_id = ? AND tipo = 'DESPESA'`,
    [dadosDespesa.titulo.trim(), dadosDespesa.valor, idCategoria, dadosDespesa.data, idDespesa, idUsuario],
  );

  return buscarLancamento(idUsuario, idDespesa);
}

export async function removerDespesa(idUsuario: string, idDespesa: string): Promise<boolean> {
  const [resultado] = await conexaoBanco.execute<ResultSetHeader>(
    "DELETE FROM lancamentos WHERE id = ? AND usuario_id = ? AND tipo = 'DESPESA'",
    [idDespesa, idUsuario],
  );

  return resultado.affectedRows > 0;
}
