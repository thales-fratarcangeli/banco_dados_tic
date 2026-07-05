# Sistema de Rastreamento de Pedidos - TODO

## Funcionalidades Principais

- [x] Estrutura de banco de dados (pedidos, ocorrências, usuários)
- [x] Tela inicial com 4 cards de navegação (Visão Geral, Vendas, Produção, Faturamento)
- [x] Área de Vendas - formulário e registro de ENVIADO
- [x] Área de Produção - CONFIRMAR RECEBIMENTO e FINALIZAR PEDIDO
- [x] Validação: mensagem de pedido não encontrado
- [x] Sistema de cancelamento de pedidos
- [x] Registro de ocorrências (tipo, descrição, usuário, data/hora)
- [x] Visão Geral - Painel Kanban por status
- [x] Área de Faturamento - visualização de finalizados
- [x] Persistência de dados em banco de dados

## Design e Interface

- [x] Replicar design com cores azul e laranja
- [x] Cards com ícones emoji
- [x] Layout responsivo
- [x] Navegação entre telas
- [x] Estados de sucesso/erro

## Testes

- [x] Testes unitários para operações de pedidos
- [x] Testes de validação

## Alterações Solicitadas

- [x] Remover "Cancelar Pedido" e "Ver Ocorrências" da tela inicial
- [x] Adicionar "Cancelar Pedido" apenas na Área de Vendas (seção interna com toggle)
- [x] Reorganizar Área de Produção com botões bem separados (2 etapas visuais)
- [x] Melhorar UX para evitar cliques acidentais em "FINALIZAR PEDIDO"
- [x] Remover rota global de cancelamento (/cancelar)
- [x] Todos os testes passando (12/12)

## Alterações Adicionais Solicitadas

- [x] Remover valores estimados do Faturamento
- [x] Substituir emojis por ícones profissionais (lucide-react)
- [x] Atualizar Visão Geral com novos ícones

## Alterações Finais

- [x] Remover exibição de valores (R$ e valores) da lista de pedidos no Faturamento

## Alterações de Formatação dos Cards

- [x] Reformatar cards de pedidos na Visão Geral (código, cliente, horário apenas)
- [x] Reformatar cards de pedidos na Área de Vendas (código, cliente, horário apenas)
- [x] Remover informações de "Criado por" e data completa dos cards

## Alterações de Códigos de Pedidos

- [x] Simplificar geração de códigos: usar apenas números sequenciais (#001, #002, #003, etc)
- [x] Remover prefixos de teste (TEST, UPDATE, DUPLICATE, RETRIEVE, etc)
- [x] Atualizar testes para usar novos códigos simplificados

## Implementação de Geração Automática de Códigos

- [x] Criar função para gerar próximo código sequencial no backend
- [x] Atualizar procedure orders.create para gerar código automaticamente
- [x] Remover campo de código da Área de Vendas (frontend)
- [x] Atualizar testes para não passar código manualmente

## Simplificação dos Cards

- [x] Remover informações extras dos cards (status, criado por, etc)
- [x] Manter apenas: #número, nome do cliente, horário
- [x] Aplicar em todos os cards (Visão Geral, Vendas, Produção, Faturamento)

## Limitação de Cards no Kanban

- [x] ENVIADO: máximo 5 cards
- [x] CONFIRMADO: máximo 3 cards
- [x] FINALIZADO: máximo 1 card
- [x] CANCELADO: máximo 3 cards

## Limpeza de Dados

- [x] Remover pedidos com códigos antigos (TEST, DUPLICATE, etc)
- [x] Garantir que todos os novos pedidos usem apenas números sequenciais

## Alteração do Fluxo - Sistema de Rastreamento (NÃO cria pedidos)

- [x] Remover criação automática de pedidos (orders.create)
- [x] Criar novo endpoint: `registerOrderSent` - apenas registra código como ENVIADO
- [x] Validar se código do pedido já existe na base antes de registrar
- [x] Atualizar Vendas: digita código, clica ENVIADO (sem criar novo pedido)
- [x] Manter fluxo de Produção: CONFIRMADO e FINALIZADO
- [x] Manter fluxo de Cancelamento com motivo obrigatório

## Novas Alterações Solicitadas

- [x] Seção "Novos Pedidos Prontos para Faturar" na página de Faturamento
- [x] Busca Rápida por Código no Kanban (Visão Geral)

## Alterações de Layout

- [x] Mover cancelamento para logo abaixo de "Registrar Novo Pedido" na Área de Vendas
- [x] Remover "Todos os Pedidos Finalizados" do Faturamento (manter apenas "Novos Pedidos Prontos para Faturar")

## Validação Melhorada na Área de Produção

- [x] Adicionar mensagem de erro quando pedido não é encontrado
- [x] Contar tentativas de erro
- [x] Se persistir erro: mostrar mensagem pedindo contato com Área de Vendas

## Bugs Reportados

- [x] Botão "CONFIRMAR RECEBIMENTO" fica desabilitado quando código não é encontrado (deve ficar habilitado para mostrar erro progressivo)

- [x] Mensagem de erro não aparece quando código do pedido não é encontrado na Produção

## Nova Funcionalidade: Faturamento com Registro

- [x] Dividir tela de Faturamento em 2 seções (lado a lado)
- [x] Seção esquerda (Verde): "Novos Pedidos Prontos para Faturar" com campo para registrar faturamento
- [x] Seção direita (Azul): "Pedidos Faturados" mostrando histórico
- [x] Adicionar novo status: FATURADO
- [x] Criar endpoint para registrar faturamento de um pedido
- [x] Ao registrar, pedido move de verde para azul automaticamente
