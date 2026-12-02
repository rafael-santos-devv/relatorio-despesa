import type { Categoria } from "./types.ts";

export const CATEGORIAS: Categoria[] = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Lazer",
  "Saúde",
  "Educação",
];

const NOMES_EXIBICAO_CATEGORIAS: Record<Categoria, string> = {
  "Alimentação": "Alimentação",
  Transporte: "Transporte",
  Moradia: "Moradia",
  Lazer: "Lazer",
  "Saúde": "Saúde",
  "Educação": "Educação",
};

export function obterNomeCategoria(categoria: Categoria): string {
  return NOMES_EXIBICAO_CATEGORIAS[categoria];
}

export function ehCategoriaValida(valor: string): valor is Categoria {
  return (CATEGORIAS as string[]).includes(valor);
}

export function criarTotaisZerados(): Record<Categoria, number> {
  return {
    "Alimentação": 0,
    Transporte: 0,
    Moradia: 0,
    Lazer: 0,
    "Saúde": 0,
    "Educação": 0,
  };
}
