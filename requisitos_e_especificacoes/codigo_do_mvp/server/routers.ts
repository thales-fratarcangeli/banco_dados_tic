import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getOrderByCode,
  createOrder,
  registerOrderSent,
  updateOrderStatus,
  getAllOrders,
  getOrdersByStatus,
  createOccurrence,
  getOccurrencesByOrderId,
} from "./db";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  orders: router({
    /**
     * Registrar um pedido existente como ENVIADO (Área de Vendas)
     */
    registerSent: protectedProcedure
      .input(
        z.object({
          code: z.string().min(1, "Código do pedido é obrigatório"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await registerOrderSent(
          input.code.trim(),
          ctx.user.id
        );

        if (!result) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao registrar pedido",
          });
        }

        // Registrar ocorrência
        await createOccurrence(
          result.id,
          "ENVIADO",
          undefined,
          ctx.user.id
        );

        return { success: true, orderId: result.id };
      }),

    /**
     * Criar um novo pedido (Área de Vendas) - DEPRECATED
     */
    create: protectedProcedure
      .input(
        z.object({
          clientName: z.string().min(1, "Nome do cliente é obrigatório"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await createOrder(
          input.clientName,
          ctx.user.id
        );

        // Registrar ocorrência
        if (result?.id) {
          await createOccurrence(
            result.id,
            "ENVIADO",
            undefined,
            ctx.user.id
          );
        }

        return { success: true, orderId: result?.id };
      }),

    /**
     * Obter um pedido pelo código
     */
    getByCode: protectedProcedure
      .input(z.object({ code: z.string() }))
      .query(async ({ input }) => {
        const order = await getOrderByCode(input.code);
        if (!order) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Pedido não encontrado. Verifique o código ou fale com o setor de vendas.",
          });
        }
        return order;
      }),

    /**
     * Obter todos os pedidos
     */
    getAll: protectedProcedure.query(async () => {
      return await getAllOrders();
    }),

    /**
     * Obter pedidos por status
     */
    getByStatus: protectedProcedure
      .input(z.object({ status: z.string() }))
      .query(async ({ input }) => {
        return await getOrdersByStatus(input.status);
      }),

    /**
     * Atualizar status de um pedido (Produção)
     */
    updateStatus: protectedProcedure
      .input(
        z.object({
          code: z.string(),
          status: z.enum([
            "CONFIRMADO_PELA_PRODUCAO",
            "FINALIZADO",
            "CANCELADO",
          ]),
          reason: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Validar motivo obrigatório para cancelamento
        if (input.status === "CANCELADO" && (!input.reason || input.reason.trim().length === 0)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Motivo do cancelamento é obrigatório",
          });
        }
        const order = await getOrderByCode(input.code);
        if (!order) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Pedido não encontrado. Verifique o código ou fale com o setor de vendas.",
          });
        }

        // Validar transições de status
        if (order.status === "FINALIZADO" && input.status === "CANCELADO") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Pedidos finalizados não podem ser cancelados",
          });
        }

        await updateOrderStatus(order.id, input.status);

        // Registrar ocorrência
        const occurrenceType =
          input.status === "CONFIRMADO_PELA_PRODUCAO"
            ? "CONFIRMADO"
            : input.status === "FINALIZADO"
              ? "FINALIZADO"
              : "CANCELADO";

        await createOccurrence(
          order.id,
          occurrenceType,
          input.reason,
          ctx.user.id
        );

        return { success: true };
      }),

    /**
     * Registrar faturamento de um pedido (Faturamento)
     */
    registerBilled: protectedProcedure
      .input(z.object({ code: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const order = await getOrderByCode(input.code);
        if (!order) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Pedido não encontrado. Verifique o código ou fale com o setor de vendas.",
          });
        }

        // Validar que o pedido está finalizado
        if (order.status !== "FINALIZADO") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Apenas pedidos finalizados podem ser faturados",
          });
        }

        await updateOrderStatus(order.id, "FATURADO");

        // Registrar ocorrência
        await createOccurrence(
          order.id,
          "FATURADO",
          undefined,
          ctx.user.id
        );

        return { success: true };
      }),

    /**
     * Obter ocorrências de um pedido
     */
    getOccurrences: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ input }) => {
        return await getOccurrencesByOrderId(input.orderId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
