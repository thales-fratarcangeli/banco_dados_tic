-- Delete all occurrences and orders
DELETE FROM occurrences;
DELETE FROM orders;

-- Reset auto_increment
ALTER TABLE orders AUTO_INCREMENT = 1;
ALTER TABLE occurrences AUTO_INCREMENT = 1;

-- Insert 10 ENVIADO orders
INSERT INTO orders (code, clientName, status, createdByUserId, createdAt, updatedAt) VALUES
('008', 'Cliente ENVIADO 1', 'ENVIADO', 1, NOW(), NOW()),
('009', 'Cliente ENVIADO 2', 'ENVIADO', 1, NOW(), NOW()),
('010', 'Cliente ENVIADO 3', 'ENVIADO', 1, NOW(), NOW()),
('011', 'Cliente ENVIADO 4', 'ENVIADO', 1, NOW(), NOW()),
('012', 'Cliente ENVIADO 5', 'ENVIADO', 1, NOW(), NOW()),
('013', 'Cliente ENVIADO 6', 'ENVIADO', 1, NOW(), NOW()),
('014', 'Cliente ENVIADO 7', 'ENVIADO', 1, NOW(), NOW()),
('015', 'Cliente ENVIADO 8', 'ENVIADO', 1, NOW(), NOW()),
('016', 'Cliente ENVIADO 9', 'ENVIADO', 1, NOW(), NOW()),
('017', 'Cliente ENVIADO 10', 'ENVIADO', 1, NOW(), NOW());

-- Insert 4 CONFIRMADO_PELA_PRODUCAO orders
INSERT INTO orders (code, clientName, status, createdByUserId, createdAt, updatedAt) VALUES
('018', 'Cliente CONFIRMADO 1', 'CONFIRMADO_PELA_PRODUCAO', 1, NOW(), NOW()),
('019', 'Cliente CONFIRMADO 2', 'CONFIRMADO_PELA_PRODUCAO', 1, NOW(), NOW()),
('020', 'Cliente CONFIRMADO 3', 'CONFIRMADO_PELA_PRODUCAO', 1, NOW(), NOW()),
('021', 'Cliente CONFIRMADO 4', 'CONFIRMADO_PELA_PRODUCAO', 1, NOW(), NOW());

-- Insert 2 FINALIZADO orders
INSERT INTO orders (code, clientName, status, createdByUserId, createdAt, updatedAt) VALUES
('022', 'Cliente FINALIZADO 1', 'FINALIZADO', 1, NOW(), NOW()),
('023', 'Cliente FINALIZADO 2', 'FINALIZADO', 1, NOW(), NOW());

-- Insert 1 CANCELADO order
INSERT INTO orders (code, clientName, status, createdByUserId, createdAt, updatedAt) VALUES
('024', 'Cliente CANCELADO 1', 'CANCELADO', 1, NOW(), NOW());

-- Insert 7 FATURADO orders (the original ones)
INSERT INTO orders (code, clientName, status, createdByUserId, createdAt, updatedAt) VALUES
('001', 'Empresa Alpha Ltda', 'FATURADO', 1, NOW(), NOW()),
('002', 'Distribuidora Beta', 'FATURADO', 1, NOW(), NOW()),
('003', 'Indústria Gamma SA', 'FATURADO', 1, NOW(), NOW()),
('004', 'Comércio Delta', 'FATURADO', 1, NOW(), NOW()),
('005', 'Fornecedor Epsilon', 'FATURADO', 1, NOW(), NOW()),
('006', 'Produtor Zeta', 'FATURADO', 1, NOW(), NOW()),
('007', 'Distribuidor Eta', 'FATURADO', 1, NOW(), NOW());

-- Insert corresponding occurrences for all orders
INSERT INTO occurrences (orderId, type, userId, createdAt) VALUES
-- ENVIADO
(1, 'ENVIADO', 1, NOW()),
(2, 'ENVIADO', 1, NOW()),
(3, 'ENVIADO', 1, NOW()),
(4, 'ENVIADO', 1, NOW()),
(5, 'ENVIADO', 1, NOW()),
(6, 'ENVIADO', 1, NOW()),
(7, 'ENVIADO', 1, NOW()),
(8, 'ENVIADO', 1, NOW()),
(9, 'ENVIADO', 1, NOW()),
(10, 'ENVIADO', 1, NOW()),
-- CONFIRMADO
(11, 'CONFIRMADO', 1, NOW()),
(12, 'CONFIRMADO', 1, NOW()),
(13, 'CONFIRMADO', 1, NOW()),
(14, 'CONFIRMADO', 1, NOW()),
-- FINALIZADO
(15, 'FINALIZADO', 1, NOW()),
(16, 'FINALIZADO', 1, NOW()),
-- CANCELADO
(17, 'CANCELADO', 1, NOW()),
-- FATURADO
(18, 'FATURADO', 1, NOW()),
(19, 'FATURADO', 1, NOW()),
(20, 'FATURADO', 1, NOW()),
(21, 'FATURADO', 1, NOW()),
(22, 'FATURADO', 1, NOW()),
(23, 'FATURADO', 1, NOW()),
(24, 'FATURADO', 1, NOW());
