-- Modelo fisico — MVP Usuario / Pedido / Ocorrencia (banco_dados_tic)
-- SGBD: PostgreSQL  |  IDE: pgAdmin 4
-- DDL didatica (CREATE TYPE, CREATE TABLE, CONSTRAINT pk_/fk_/uk_)

CREATE TYPE enum_role AS ENUM ('user', 'admin');

CREATE TYPE enum_status_pedido AS ENUM (
    'ENVIADO',
    'CONFIRMADO_PELA_PRODUCAO',
    'FINALIZADO',
    'FATURADO',
    'CANCELADO'
);

CREATE TYPE enum_tipo_ocorrencia AS ENUM (
    'ENVIADO',
    'CONFIRMADO',
    'FINALIZADO',
    'FATURADO',
    'CANCELADO'
);

CREATE TABLE tb_usuario (
    id_usuario SERIAL NOT NULL,
    open_id VARCHAR(64) NOT NULL,
    nome TEXT,
    email VARCHAR(320),
    login_method VARCHAR(64),
    role enum_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_signed_in TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_tb_usuario_id_usuario PRIMARY KEY (id_usuario),
    CONSTRAINT uk_tb_usuario_open_id UNIQUE (open_id)
);

CREATE TABLE tb_pedido (
    id_pedido SERIAL NOT NULL,
    codigo VARCHAR(64) NOT NULL,
    nome_cliente VARCHAR(255) NOT NULL,
    status enum_status_pedido NOT NULL DEFAULT 'ENVIADO',
    id_usuario_criador INTEGER NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_tb_pedido_id_pedido PRIMARY KEY (id_pedido),
    CONSTRAINT uk_tb_pedido_codigo UNIQUE (codigo),
    CONSTRAINT fk_tb_pedido_id_usuario_criador FOREIGN KEY (id_usuario_criador)
        REFERENCES tb_usuario (id_usuario)
);

CREATE TABLE tb_ocorrencia (
    id_ocorrencia SERIAL NOT NULL,
    id_pedido INTEGER NOT NULL,
    tipo enum_tipo_ocorrencia NOT NULL,
    descricao TEXT,
    id_usuario_registro INTEGER NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_tb_ocorrencia_id_ocorrencia PRIMARY KEY (id_ocorrencia),
    CONSTRAINT fk_tb_ocorrencia_id_pedido FOREIGN KEY (id_pedido)
        REFERENCES tb_pedido (id_pedido),
    CONSTRAINT fk_tb_ocorrencia_id_usuario_registro FOREIGN KEY (id_usuario_registro)
        REFERENCES tb_usuario (id_usuario)
);
