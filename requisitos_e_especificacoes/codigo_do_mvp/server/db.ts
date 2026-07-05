import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, orders, occurrences } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Obter um pedido pelo código
 */
export async function getOrderByCode(code: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get order: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(orders)
    .where(eq(orders.code, code))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Gerar próximo código sequencial
 */
export async function generateNextOrderCode() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot generate code: database not available");
    return undefined;
  }

  const allOrders = await db.select().from(orders);
  let maxNumber = 0;

  for (const order of allOrders) {
    const num = parseInt(order.code, 10);
    if (!isNaN(num) && num > maxNumber) {
      maxNumber = num;
    }
  }

  const nextNumber = maxNumber + 1;
  return String(nextNumber).padStart(3, '0');
}

/**
 * Registrar um pedido existente com status ENVIADO (apenas rastreamento)
 */
export async function registerOrderSent(
  code: string,
  createdByUserId: number
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot register order: database not available");
    return undefined;
  }

  // Verificar se o pedido já existe
  const existingOrder = await db
    .select()
    .from(orders)
    .where(eq(orders.code, code))
    .limit(1);

  if (existingOrder.length > 0) {
    // Pedido já existe, apenas retorna
    return existingOrder[0];
  }

  // Criar novo registro apenas para rastreamento (sem clientName)
  const result = await db.insert(orders).values({
    code,
    clientName: "",
    createdByUserId,
    status: "ENVIADO",
  });

  // Buscar o pedido criado para retornar seu ID
  const newOrder = await db
    .select()
    .from(orders)
    .where(eq(orders.code, code))
    .limit(1);

  return newOrder.length > 0 ? newOrder[0] : undefined;
}

/**
 * Criar um novo pedido com código gerado automaticamente (DEPRECATED - use registerOrderSent)
 */
export async function createOrder(
  clientName: string,
  createdByUserId: number
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create order: database not available");
    return undefined;
  }

  // Gerar código automaticamente
  const code = await generateNextOrderCode();
  if (!code) {
    console.warn("[Database] Failed to generate order code");
    return undefined;
  }

  const result = await db.insert(orders).values({
    code,
    clientName,
    createdByUserId,
    status: "ENVIADO",
  });

  // Buscar o pedido criado para retornar seu ID
  const newOrder = await db
    .select()
    .from(orders)
    .where(eq(orders.code, code))
    .limit(1);

  return newOrder.length > 0 ? newOrder[0] : undefined;
}

/**
 * Atualizar status de um pedido
 */
export async function updateOrderStatus(
  orderId: number,
  status: string
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update order: database not available");
    return undefined;
  }

  const result = await db
    .update(orders)
    .set({ status: status as any })
    .where(eq(orders.id, orderId));

  return result;
}

/**
 * Obter todos os pedidos
 */
export async function getAllOrders() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get orders: database not available");
    return [];
  }

  return await db.select().from(orders);
}

/**
 * Obter pedidos por status
 */
export async function getOrdersByStatus(status: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get orders: database not available");
    return [];
  }

  return await db
    .select()
    .from(orders)
    .where(eq(orders.status, status as any));
}

/**
 * Criar uma ocorrência
 */
export async function createOccurrence(
  orderId: number,
  type: string,
  description: string | undefined,
  userId: number
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create occurrence: database not available");
    return undefined;
  }

  return await db.insert(occurrences).values({
    orderId,
    type: type as any,
    description,
    userId,
  });
}

/**
 * Obter ocorrências de um pedido
 */
export async function getOccurrencesByOrderId(orderId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get occurrences: database not available");
    return [];
  }

  return await db
    .select()
    .from(occurrences)
    .where(eq(occurrences.orderId, orderId));
}
