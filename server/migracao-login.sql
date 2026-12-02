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
