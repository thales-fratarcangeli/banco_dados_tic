-- Delete all occurrences and orders
DELETE FROM occurrences;
DELETE FROM orders;

-- Reset auto_increment
ALTER TABLE orders AUTO_INCREMENT = 1;
ALTER TABLE occurrences AUTO_INCREMENT = 1;

-- Insert 7 test orders in FINALIZADO status
INSERT INTO orders (code, clientName, status, createdByUserId, createdAt, updatedAt) VALUES
('001', 'Empresa Alpha Ltda', 'FINALIZADO', 1, NOW(), NOW()),
('002', 'Distribuidora Beta', 'FINALIZADO', 1, NOW(), NOW()),
('003', 'Indústria Gamma SA', 'FINALIZADO', 1, NOW(), NOW()),
('004', 'Comércio Delta', 'FINALIZADO', 1, NOW(), NOW()),
('005', 'Fornecedor Epsilon', 'FINALIZADO', 1, NOW(), NOW()),
('006', 'Produtor Zeta', 'FINALIZADO', 1, NOW(), NOW()),
('007', 'Distribuidor Eta', 'FINALIZADO', 1, NOW(), NOW());

-- Insert corresponding occurrences
INSERT INTO occurrences (orderId, type, userId, createdAt) VALUES
(1, 'FINALIZADO', 1, NOW()),
(2, 'FINALIZADO', 1, NOW()),
(3, 'FINALIZADO', 1, NOW()),
(4, 'FINALIZADO', 1, NOW()),
(5, 'FINALIZADO', 1, NOW()),
(6, 'FINALIZADO', 1, NOW()),
(7, 'FINALIZADO', 1, NOW());
