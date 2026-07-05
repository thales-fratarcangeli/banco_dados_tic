import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Loader2, Send, CheckCircle2, Trophy, XCircle, Search, DollarSign } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Overview() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const ordersQuery = trpc.orders.getAll.useQuery();

  const orders = ordersQuery.data || [];

  // Filtrar por termo de busca
  const filteredOrders = orders.filter((o) =>
    o.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const enviadoOrders = filteredOrders.filter((o) => o.status === "ENVIADO").slice(0, 5);
  const confirmadoOrders = filteredOrders.filter(
    (o) => o.status === "CONFIRMADO_PELA_PRODUCAO"
  ).slice(0, 3);
  const finalizadoOrders = filteredOrders.filter((o) => o.status === "FINALIZADO").slice(0, 1);
  const canceladoOrders = filteredOrders.filter((o) => o.status === "CANCELADO").slice(0, 3);
  const faturadoOrders = filteredOrders.filter((o) => o.status === "FATURADO");

  const OrderCard = ({ order }: { order: (typeof orders)[0] }) => (
    <Card className="p-3 bg-white border-l-4 hover:shadow-md transition-shadow">
      <p className="font-bold text-gray-900">#{order.code}</p>
      <p className="text-sm text-gray-600">{order.clientName || "Sem cliente"}</p>
      <p className="text-xs text-gray-500 mt-1">
        {new Date(order.createdAt).toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </p>
    </Card>
  );

  const KanbanColumn = ({
    title,
    orders,
    borderColor,
    bgColor,
    icon: Icon,
  }: {
    title: string;
    orders: (typeof enviadoOrders)[0][];
    borderColor: string;
    bgColor: string;
    icon: any;
  }) => (
    <div className="flex-1 min-w-80">
      <div
        className={`${bgColor} rounded-lg p-4 mb-4 border-l-4 ${borderColor}`}
      >
        <div className="flex items-center gap-2 mb-2">
          <Icon className="w-5 h-5" />
          <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
        </div>
        <p className="text-sm text-gray-600">{orders.length} pedido(s)</p>
      </div>
      <div className="space-y-3 min-h-96">
        {orders.length > 0 ? (
          orders.map((order) => <OrderCard key={order.id} order={order} />)
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p className="text-sm">Nenhum pedido</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao Menu
          </Button>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Visão Geral
          </h1>
          <p className="text-gray-600">Painel Kanban com todos os pedidos</p>
        </div>

        {/* Search Bar */}
        <Card className="p-4 mb-8 bg-white border-l-4 border-l-blue-600">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Buscar pedido por código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-blue-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </Card>

        {/* Loading State */}
        {ordersQuery.isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        )}

        {/* Kanban Board */}
        {!ordersQuery.isLoading && (
          <div className="flex gap-4 overflow-x-auto pb-4">
            <KanbanColumn
              title="ENVIADO"
              orders={enviadoOrders}
              borderColor="border-l-orange-600"
              bgColor="bg-orange-50"
              icon={Send}
            />
            <KanbanColumn
              title="CONFIRMADO"
              orders={confirmadoOrders}
              borderColor="border-l-blue-600"
              bgColor="bg-blue-50"
              icon={CheckCircle2}
            />
            <KanbanColumn
              title="FINALIZADO"
              orders={finalizadoOrders}
              borderColor="border-l-green-600"
              bgColor="bg-green-50"
              icon={Trophy}
            />
            <KanbanColumn
              title="CANCELADO"
              orders={canceladoOrders}
              borderColor="border-l-red-600"
              bgColor="bg-red-50"
              icon={XCircle}
            />
            <KanbanColumn
              title="FATURADO"
              orders={faturadoOrders}
              borderColor="border-l-purple-600"
              bgColor="bg-purple-50"
              icon={DollarSign}
            />
          </div>
        )}

        {/* No Results */}
        {!ordersQuery.isLoading && filteredOrders.length === 0 && (
          <Card className="p-12 bg-white text-center">
            <p className="text-gray-500 text-lg">
              {searchTerm
                ? "Nenhum pedido encontrado com esse código"
                : "Nenhum pedido registrado"}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
