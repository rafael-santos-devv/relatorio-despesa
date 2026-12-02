import "dotenv/config";
import mysql from "mysql2/promise";

function obterVariavelObrigatoria(nome: string): string {
  const valor: string | undefined = process.env[nome];

  if (!valor) {
    throw new Error(`A variável ${nome} não está definida no arquivo .env.`);
  }

  return valor;
}

export const conexaoBanco = mysql.createPool({
  host: obterVariavelObrigatoria("DB_HOST"),
  port: Number(process.env.DB_PORT ?? 3306),
  user: obterVariavelObrigatoria("DB_USER"),
  password: obterVariavelObrigatoria("DB_PASSWORD"),
  database: obterVariavelObrigatoria("DB_NAME"),
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  decimalNumbers: true,
});
