import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Loader2, ArrowLeft, AlertCircle, X, FileText, Send, AlertTriangle, ShoppingCart } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Sales() {
  const [, setLocation] = useLocation();
  
  // Register order state
  const [orderCode, setOrderCode] = useState("");
  const [loading, setLoading] = useState(false);

  // Cancel order state
  const [showCancelSection, setShowCancelSection] = useState(false);
  const [cancelCode, setCancelCode] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);

  const registerSentMutation = trpc.orders.registerSent.useMutation();
  const updateStatusMutation = trpc.orders.updateStatus.useMutation();
  const recentOrdersQuery = trpc.orders.getByStatus.useQuery({
    status: "ENVIADO",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!orderCode.trim()) {
      toast.error("Digite o código do pedido");
      return;
    }

    setLoading(true);
    try {
      await registerSentMutation.mutateAsync({
        code: orderCode.trim(),
      });

      toast.success("Pedido registrado como ENVIADO!");
      setOrderCode("");

      // Revalidar a lista de pedidos
      recentOrdersQuery.refetch();
    } catch (error: any) {
      toast.error(
        error.message || "Erro ao registrar pedido. Tente novamente."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cancelCode.trim()) {
      toast.error("Digite o código do pedido");
      return;
    }

    if (!cancelReason.trim()) {
      toast.error("Informe o motivo do cancelamento");
      return;
    }

    setCancelLoading(true);
    try {
      await updateStatusMutation.mutateAsync({
        code: cancelCode.trim(),
        status: "CANCELADO",
        reason: cancelReason.trim(),
      });

      toast.success("Pedido cancelado com sucesso!");
      setCancelCode("");
      setCancelReason("");
      setShowCancelSection(false);

      // Revalidar a lista de pedidos
      recentOrdersQuery.refetch();
    } catch (error: any) {
      toast.error(
        error.message || "Erro ao cancelar pedido. Tente novamente."
      );
    } finally {
      setCancelLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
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
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3 mb-2">
            <ShoppingCart className="w-8 h-8 text-orange-600" />
            Área de Vendas
          </h1>
          <p className="text-gray-600">Enviar novos pedidos para produção</p>
        </div>

        {/* Instructions */}
        <Alert className="mb-8 border-l-4 border-l-orange-500 bg-orange-50">
          <AlertCircle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-900">
            <strong>Instruções:</strong>
            <ol className="list-decimal list-inside mt-2 space-y-1">
              <li>Digite o código do pedido (do papel impresso)</li>
              <li>Clique em ENVIAR PEDIDO para registrar como ENVIADO</li>
              <li>O pedido será rastreado no sistema</li>
            </ol>
          </AlertDescription>
        </Alert>

        {/* Register Order Card */}
        <Card className="p-8 mb-6 bg-white border-l-4 border-l-orange-600">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Registrar Novo Pedido</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="code" className="text-gray-700 font-semibold">
                Código do Pedido
              </Label>
              <Input
                id="code"
                type="text"
                placeholder="Ex: 001"
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
                disabled={loading}
                className="mt-2 border-orange-300 focus:border-orange-500 focus:ring-orange-500"
              />
            </div>

            <Button
              type="submit"
              disabled={loading || !orderCode.trim()}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 text-base"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5 mr-2" />
                  ENVIAR PEDIDO
                </>
              )}
            </Button>
          </form>
        </Card>

        {/* Cancel Order Section */}
        <Card className="p-8 mb-8 bg-white border-l-4 border-l-red-600">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Cancelar Pedido</h2>
            {showCancelSection && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCancelSection(false)}
                className="text-gray-600 hover:text-gray-900"
              >
                <X className="w-5 h-5" />
              </Button>
            )}
          </div>

          {!showCancelSection ? (
            <Button
              onClick={() => setShowCancelSection(true)}
              variant="outline"
              className="w-full border-red-300 text-red-600 hover:bg-red-50"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              ABRIR CANCELAMENTO
            </Button>
          ) : (
            <form onSubmit={handleCancel} className="space-y-4">
              <div>
                <Label htmlFor="cancelCode" className="text-gray-700 font-semibold">
                  Código do Pedido
                </Label>
                <Input
                  id="cancelCode"
                  type="text"
                  placeholder="Ex: 001"
                  value={cancelCode}
                  onChange={(e) => setCancelCode(e.target.value)}
                  disabled={cancelLoading}
                  className="mt-2 border-red-300 focus:border-red-500 focus:ring-red-500"
                />
              </div>

              <div>
                <Label htmlFor="reason" className="text-gray-700 font-semibold">
                  Motivo do Cancelamento
                </Label>
                <Textarea
                  id="reason"
                  placeholder="Descreva o motivo do cancelamento..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  disabled={cancelLoading}
                  className="mt-2 border-red-300 focus:border-red-500 focus:ring-red-500"
                  rows={3}
                />
              </div>

              <Button
                type="submit"
                disabled={cancelLoading || !cancelCode.trim() || !cancelReason.trim()}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2"
              >
                {cancelLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Cancelando...
                  </>
                ) : (
                  <>
                    <X className="w-4 h-4 mr-2" />
                    CONFIRMAR CANCELAMENTO
                  </>
                )}
              </Button>
            </form>
          )}
        </Card>

        {/* Recent Orders */}
        {recentOrdersQuery.data && recentOrdersQuery.data.length > 0 && (
          <Card className="p-8 bg-white border-l-4 border-l-orange-600">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Pedidos Recentes ({recentOrdersQuery.data.length})</h3>
            <div className="space-y-3">
              {recentOrdersQuery.data.map((order) => (
                <div
                  key={order.id}
                  className="p-4 border border-orange-200 rounded-lg bg-orange-50 hover:bg-orange-100 transition"
                >
                  <p className="font-semibold text-gray-900">#{order.code}</p>
                  <p className="text-sm text-gray-600">{order.clientName || "Sem cliente"}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(order.createdAt).toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
