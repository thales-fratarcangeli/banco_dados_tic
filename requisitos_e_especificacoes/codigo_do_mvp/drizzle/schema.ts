import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tabela de pedidos para rastreamento do processo produtivo.
 * Armazena informações básicas do pedido e seu status atual.
 */
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  /** Código único do pedido fornecido pelo sistema de vendas */
  code: varchar("code", { length: 64 }).notNull().unique(),
  /** Nome do cliente */
  clientName: varchar("clientName", { length: 255 }).notNull(),
  /** Status atual do pedido: ENVIADO, CONFIRMADO_PELA_PRODUCAO, FINALIZADO, FATURADO, CANCELADO */
  status: mysqlEnum("status", [
    "ENVIADO",
    "CONFIRMADO_PELA_PRODUCAO",
    "FINALIZADO",
    "FATURADO",
    "CANCELADO",
  ])
    .default("ENVIADO")
    .notNull(),
  /** ID do usuário que criou o pedido */
  createdByUserId: int("createdByUserId").notNull(),
  /** Timestamps */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/**
 * Tabela de ocorrências para registrar eventos importantes ao longo do processo.
 * Inclui cancelamentos, confirmações, finalizações e outras ações.
 */
export const occurrences = mysqlTable("occurrences", {
  id: int("id").autoincrement().primaryKey(),
  /** ID do pedido associado */
  orderId: int("orderId").notNull(),
  /** Tipo de ocorrência: ENVIADO, CONFIRMADO, FINALIZADO, FATURADO, CANCELADO */
  type: mysqlEnum("type", [
    "ENVIADO",
    "CONFIRMADO",
    "FINALIZADO",
    "FATURADO",
    "CANCELADO",
  ])
    .notNull(),
  /** Descrição da ocorrência (motivo do cancelamento, etc) */
  description: text("description"),
  /** ID do usuário responsável pela ocorrência */
  userId: int("userId").notNull(),
  /** Timestamp da ocorrência */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Occurrence = typeof occurrences.$inferSelect;
export type InsertOccurrence = typeof occurrences.$inferInsert;