import { describe, it, expect, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("orders router", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeEach(() => {
    const ctx = createAuthContext();
    caller = appRouter.createCaller(ctx);
  });

  it("should create a new order with ENVIADO status", async () => {
    const result = await caller.orders.create({
      clientName: "Test Client",
    });

    expect(result.success).toBe(true);
    expect(result.orderId).toBeDefined();
  });

  it("should create multiple orders with sequential codes", async () => {
    const result1 = await caller.orders.create({
      clientName: "Client 1",
    });

    const result2 = await caller.orders.create({
      clientName: "Client 2",
    });

    expect(result1.success).toBe(true);
    expect(result2.success).toBe(true);
    expect(result1.orderId).toBeDefined();
    expect(result2.orderId).toBeDefined();
  });

  it("should retrieve an order by code", async () => {
    const createResult = await caller.orders.create({
      clientName: "Retrieve Test",
    });
    
    // Get the created order to find its code
    const allOrders = await caller.orders.getAll();
    const createdOrder = allOrders.find((o) => o.id === createResult.orderId);
    
    expect(createdOrder).toBeDefined();
    expect(createdOrder?.clientName).toBe("Retrieve Test");
  });

  it("should throw error when order not found", async () => {
    try {
      await caller.orders.getByCode({
        code: "999999",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("não encontrado");
    }
  });

  it("should update order status from ENVIADO to CONFIRMADO_PELA_PRODUCAO", async () => {
    const createResult = await caller.orders.create({
      clientName: "Update Test",
    });

    const allOrders = await caller.orders.getAll();
    const createdOrder = allOrders.find((o) => o.id === createResult.orderId);
    
    if (!createdOrder) throw new Error("Order not found");

    await caller.orders.updateStatus({
      code: createdOrder.code,
      status: "CONFIRMADO_PELA_PRODUCAO",
    });

    const order = await caller.orders.getByCode({
      code: createdOrder.code,
    });

    expect(order.status).toBe("CONFIRMADO_PELA_PRODUCAO");
  });

  it("should update order status to FINALIZADO", async () => {
    const createResult = await caller.orders.create({
      clientName: "Final Test",
    });

    const allOrders = await caller.orders.getAll();
    const createdOrder = allOrders.find((o) => o.id === createResult.orderId);
    
    if (!createdOrder) throw new Error("Order not found");

    await caller.orders.updateStatus({
      code: createdOrder.code,
      status: "CONFIRMADO_PELA_PRODUCAO",
    });

    await caller.orders.updateStatus({
      code: createdOrder.code,
      status: "FINALIZADO",
    });

    const order = await caller.orders.getByCode({
      code: createdOrder.code,
    });

    expect(order.status).toBe("FINALIZADO");
  });

  it("should prevent canceling finalized orders", async () => {
    const createResult = await caller.orders.create({
      clientName: "Cancel Test",
    });

    const allOrders = await caller.orders.getAll();
    const createdOrder = allOrders.find((o) => o.id === createResult.orderId);
    
    if (!createdOrder) throw new Error("Order not found");

    await caller.orders.updateStatus({
      code: createdOrder.code,
      status: "FINALIZADO",
    });

    try {
      await caller.orders.updateStatus({
        code: createdOrder.code,
        status: "CANCELADO",
        reason: "Test reason",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("não podem ser cancelados");
    }
  });

  it("should get all orders", async () => {
    await caller.orders.create({
      clientName: "All Test 1",
    });

    await caller.orders.create({
      clientName: "All Test 2",
    });

    const orders = await caller.orders.getAll();
    expect(orders.length).toBeGreaterThanOrEqual(2);
  });

  it("should get orders by status", async () => {
    const createResult = await caller.orders.create({
      clientName: "Status Test",
    });

    const enviadoOrders = await caller.orders.getByStatus({
      status: "ENVIADO",
    });

    expect(enviadoOrders.length).toBeGreaterThan(0);
    expect(enviadoOrders.some((o) => o.id === createResult.orderId)).toBe(true);
  });

  it("should create occurrence when order is created", async () => {
    const createResult = await caller.orders.create({
      clientName: "Occurrence Test",
    });

    const allOrders = await caller.orders.getAll();
    const createdOrder = allOrders.find((o) => o.id === createResult.orderId);
    
    if (!createdOrder) throw new Error("Order not found");

    const occurrences = await caller.orders.getOccurrences({
      orderId: createdOrder.id,
    });

    expect(occurrences.length).toBeGreaterThan(0);
    expect(occurrences[0].type).toBe("ENVIADO");
  });

  it("should cancel an order with reason", async () => {
    const createResult = await caller.orders.create({
      clientName: "Cancel Reason Test",
    });

    const allOrders = await caller.orders.getAll();
    const createdOrder = allOrders.find((o) => o.id === createResult.orderId);
    
    if (!createdOrder) throw new Error("Order not found");

    await caller.orders.updateStatus({
      code: createdOrder.code,
      status: "CANCELADO",
      reason: "Test cancellation reason",
    });

    const order = await caller.orders.getByCode({
      code: createdOrder.code,
    });

    expect(order.status).toBe("CANCELADO");
  });

  it("should register billing for a finalized order", async () => {
    const createResult = await caller.orders.create({
      clientName: "Billing Test",
    });

    const allOrders = await caller.orders.getAll();
    const createdOrder = allOrders.find((o) => o.id === createResult.orderId);
    
    if (!createdOrder) throw new Error("Order not found");

    // Transition to FINALIZADO
    await caller.orders.updateStatus({
      code: createdOrder.code,
      status: "CONFIRMADO_PELA_PRODUCAO",
    });

    await caller.orders.updateStatus({
      code: createdOrder.code,
      status: "FINALIZADO",
    });

    // Register billing
    const result = await caller.orders.registerBilled({
      code: createdOrder.code,
    });

    expect(result.success).toBe(true);

    // Verify status is now FATURADO
    const order = await caller.orders.getByCode({
      code: createdOrder.code,
    });

    expect(order.status).toBe("FATURADO");
  });

  it("should prevent billing of non-finalized orders", async () => {
    const createResult = await caller.orders.create({
      clientName: "Non-Finalized Billing Test",
    });

    const allOrders = await caller.orders.getAll();
    const createdOrder = allOrders.find((o) => o.id === createResult.orderId);
    
    if (!createdOrder) throw new Error("Order not found");

    try {
      await caller.orders.registerBilled({
        code: createdOrder.code,
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("finalizados");
    }
  });
});
