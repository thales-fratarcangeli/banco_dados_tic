import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Loader2, ArrowLeft, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function CancelOrder() {
  const [, setLocation] = useLocation();
  const [code, setCode] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const updateStatusMutation = trpc.orders.updateStatus.useMutation();
  const getOrderQuery = trpc.orders.getByCode.useQuery(
    { code: code.trim() },
    { enabled: code.trim().length > 0 }
  );

  const handleCancel = async () => {
    if (!code.trim()) {
      toast.error("Digite o código do pedido");
      return;
    }

    if (!reason.trim()) {
      toast.error("Informe o motivo do cancelamento");
      return;
    }

    setLoading(true);
    try {
      await updateStatusMutation.mutateAsync({
        code: code.trim(),
        status: "CANCELADO",
        reason: reason.trim(),
      });

      toast.success("Pedido cancelado com sucesso!");
      setCode("");
      setReason("");
    } catch (error: any) {
      toast.error(
        error.message || "Erro ao cancelar pedido. Tente novamente."
      );
    } finally {
      setLoading(false);
    }
  };

  const order = getOrderQuery.data;
  const orderError = getOrderQuery.error;
  const canCancel =
    order && order.status !== "FINALIZADO" && order.status !== "CANCELADO";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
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
            <span className="text-4xl">❌</span>
            Cancelar Pedido
          </h1>
          <p className="text-gray-600">Cancelar um pedido em andamento</p>
        </div>

        {/* Warning Alert */}
        <Alert className="mb-8 border-l-4 border-l-red-500 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-900">
            <strong>Atenção:</strong> Pedidos finalizados não podem ser cancelados. Esta ação é irreversível.
          </AlertDescription>
        </Alert>

        {/* Form Card */}
        <Card className="p-8 mb-8 bg-white border-l-4 border-l-red-600">
          <div className="space-y-6">
            <div>
              <Label htmlFor="code" className="text-gray-700 font-semibold">
                Código do Pedido
              </Label>
              <Input
                id="code"
                type="text"
                placeholder="Ex: 12345"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                disabled={loading}
                className="mt-2 border-red-300 focus:border-red-500 focus:ring-red-500"
              />
            </div>

            {/* Order Status Display */}
            {order && (
              <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                <p className="text-sm text-gray-600 mb-1">Cliente:</p>
                <p className="font-semibold text-gray-900 mb-3">
                  {order.clientName}
                </p>
                <p className="text-sm text-gray-600 mb-1">Status Atual:</p>
                <p className="font-semibold text-red-700">{order.status}</p>
              </div>
            )}

            {orderError && (
              <Alert className="border-l-4 border-l-red-500 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-900">
                  Pedido não encontrado. Verifique o código ou fale com o setor de vendas.
                </AlertDescription>
              </Alert>
            )}

            {order && !canCancel && (
              <Alert className="border-l-4 border-l-red-500 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-900">
                  Este pedido não pode ser cancelado (status: {order.status}).
                </AlertDescription>
              </Alert>
            )}

            <div>
              <Label htmlFor="reason" className="text-gray-700 font-semibold">
                Motivo do Cancelamento *
              </Label>
              <Textarea
                id="reason"
                placeholder="Descreva o motivo do cancelamento..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={loading || !canCancel}
                className="mt-2 border-red-300 focus:border-red-500 focus:ring-red-500 min-h-32"
              />
              <p className="text-xs text-gray-500 mt-1">Campo obrigatório</p>
            </div>

            <Button
              onClick={handleCancel}
              disabled={loading || !code.trim() || !reason.trim() || !canCancel}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Cancelando...
                </>
              ) : (
                "CANCELAR PEDIDO"
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
