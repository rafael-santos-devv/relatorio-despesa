CREATE DATABASE controle_financeiro;

USE controle_financeiro;

CREATE TABLE categorias (
 id INT AUTO_INCREMENT PRIMARY KEY,
 nome VARCHAR(100) NOT NULL,
 tipo ENUM('RECEITA', 'DESPESA') NOT NULL
);

CREATE TABLE lancamentos (
 id INT AUTO_INCREMENT PRIMARY KEY,
 descricao VARCHAR(150) NOT NULL,
 valor DECIMAL(10, 2) NOT NULL,
 tipo ENUM('RECEITA', 'DESPESA') NOT NULL,
 data_lancamento DATE NOT NULL,
 categoria_id INT NOT NULL,
 CONSTRAINT fk_categoria
 FOREIGN KEY (categoria_id)
 REFERENCES categorias(id)
);

INSERT INTO categorias (nome, tipo) VALUES
('Salário', 'RECEITA'),
('Freelance', 'RECEITA'),
('Investimentos', 'RECEITA');

INSERT INTO categorias (nome, tipo) VALUES
('Alimentação', 'DESPESA'), 
('Transporte', 'DESPESA'),
('Moradia', 'DESPESA'),
('Lazer', 'DESPESA'),
('Saúde', 'DESPESA'),
('Educacao', 'DESPESA');

INSERT INTO lancamentos
(descricao, valor, tipo, data_lancamento, categoria_id)
VALUES
('Salário mensal', 3500.00, 'RECEITA', '2026-11-05', 1),
('Projeto freelance', 800.00, 'RECEITA', '2026-11-08', 2),
('Supermercado', 450.75, 'DESPESA', '2026-11-06', 4),
('Combustível', 250.00, 'DESPESA', '2026-11-07', 5);

SELECT * FROM categorias;

delete FROM lancamentos;

insert into lancamentos 
(descricao, valor, tipo, data_lancamento, categoria_id)
values
('Tigrinho', 2000.00, 'RECEITA', '2026-11-30', 1),
('Picanha', 200.00, 'DESPESA', '2026-11-06', 1),
('Lanche', 20.00, 'DESPESA', '2026-11-07', 1),
('gta vi', 500.00, 'DESPESA', '2026-11-06', 1),
('dlc do euro truck', 20.00, 'DESPESA', '2026-11-07', 1);

USE controle_financeiro;

SELECT id, descricao, tipo, categoria_id FROM lancamentos;
SELECT id, nome, tipo FROM categorias;

UPDATE categorias
SET nome = 'Educação'
WHERE id = 9;

UPDATE lancamentos SET categoria_id = 4 WHERE id = 6;
UPDATE lancamentos SET categoria_id = 4 WHERE id = 7;
UPDATE lancamentos SET categoria_id = 7 WHERE id = 8;
UPDATE lancamentos SET categoria_id = 7 WHERE id = 9;

SELECT
    l.id,
    l.descricao,
    l.valor,
    l.data_lancamento
FROM lancamentos l
WHERE l.tipo = 'RECEITA'
  AND l.valor > 1000;

SELECT
    c.nome AS categoria,
    SUM(l.valor) AS total_despesas
FROM lancamentos l
INNER JOIN categorias c
    ON l.categoria_id = c.id
WHERE l.tipo = 'DESPESA'
GROUP BY c.nome
ORDER BY total_despesas DESC;

SELECT
    c.nome AS categoria,
    SUM(l.valor) AS total_gasto
FROM lancamentos l
INNER JOIN categorias c
    ON l.categoria_id = c.id
WHERE c.nome = 'Alimentação'
  AND l.tipo = 'DESPESA'
GROUP BY c.nome;

SELECT *
FROM lancamentos
ORDER BY data_lancamento DESC;

UPDATE lancamentos
SET descricao = 'Churrasco (picanha)'
WHERE id = 6;

SELECT * FROM lancamentos WHERE id = 6;

INSERT INTO lancamentos
(descricao, valor, tipo, data_lancamento, categoria_id)
VALUES
('Lançamento de teste', 1.00, 'DESPESA', '2026-11-16', 7);

SELECT * FROM lancamentos WHERE descricao = 'Lançamento de teste';

DELETE FROM lancamentos
WHERE id = 10;

SELECT
    SUM(CASE WHEN tipo = 'RECEITA' THEN valor ELSE 0 END) AS total_receitas,
    SUM(CASE WHEN tipo = 'DESPESA' THEN valor ELSE 0 END) AS total_despesas,
    SUM(CASE WHEN tipo = 'RECEITA' THEN valor ELSE -valor END) AS saldo
FROM lancamentos;

SELECT * FROM categorias;

USE controle_financeiro;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome_completo VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  telefone VARCHAR(20) NOT NULL,
  cpf CHAR(11) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE lancamentos
  ADD COLUMN usuario_id INT NULL,
  ADD INDEX idx_lancamentos_usuario_data (usuario_id, data_lancamento),
  ADD CONSTRAINT fk_lancamento_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE SET NULL;

delete  FROM usuarios WHERE id = 1;

select *
FROM lancamentos 
ORDER BY id DESC;


