import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Loader2, ArrowLeft, DollarSign, Check } from "lucide-react";

export default function Billing() {
  const [, setLocation] = useLocation();
  const [manualCode, setManualCode] = useState("");
  const [loading, setLoading] = useState(false);

  const utils = trpc.useUtils();
  const registerBilledMutation = trpc.orders.registerBilled.useMutation();
  const finalizedOrders = trpc.orders.getByStatus.useQuery({ status: "FINALIZADO" });
  const billedOrders = trpc.orders.getByStatus.useQuery({ status: "FATURADO" });

  const handleRegisterBilled = async (code: string) => {
    setLoading(true);
    try {
      await registerBilledMutation.mutateAsync({ code });
      toast.success("Pedido faturado com sucesso!");
      
      // Invalidate queries to refresh data
      await utils.orders.getByStatus.invalidate({ status: "FINALIZADO" });
      await utils.orders.getByStatus.invalidate({ status: "FATURADO" });
      
      setManualCode("");
    } catch (error: any) {
      toast.error(error.message || "Erro ao faturar pedido");
    } finally {
      setLoading(false);
    }
  };

  const handleManualRegister = async () => {
    if (!manualCode.trim()) {
      toast.error("Digite o código do pedido");
      return;
    }
    await handleRegisterBilled(manualCode.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleManualRegister();
    }
  };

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
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3 mb-2">
            <DollarSign className="w-8 h-8 text-gray-600" />
            Faturamento
          </h1>
          <p className="text-gray-600">Registrar pedidos faturados</p>
        </div>

        {/* Manual Input Section */}
        <Card className="p-8 mb-8 bg-white border-l-4 border-l-gray-600">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Registrar Faturamento Manualmente</h2>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="code" className="text-gray-700 font-semibold mb-2 block">
                Código do Pedido
              </Label>
              <Input
                id="code"
                placeholder="Ex: 001"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="border-gray-300"
              />
            </div>

            <Button
              onClick={handleManualRegister}
              disabled={loading || !manualCode.trim()}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white gap-2 py-6 text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Registrando...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  REGISTRAR FATURAMENTO
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Ready for Billing (Green) */}
          <div className="space-y-4">
            <div className="bg-green-50 border-l-4 border-l-green-600 p-6 rounded-lg">
              <h2 className="text-2xl font-bold text-green-900 flex items-center gap-2 mb-4">
                <Check className="w-6 h-6" />
                Novos Pedidos Prontos para Faturar
              </h2>
              <p className="text-green-700 text-sm mb-4">
                {finalizedOrders.data?.length || 0} pedido(s) pronto(s)
              </p>

              <div className="space-y-3">
                {finalizedOrders.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-green-600" />
                  </div>
                ) : finalizedOrders.data && finalizedOrders.data.length > 0 ? (
                  finalizedOrders.data.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white border border-green-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex-1">
                          <p className="font-bold text-lg text-gray-900">#{order.code}</p>
                          <p className="text-gray-600 text-sm">{order.clientName}</p>
                          <p className="text-gray-500 text-xs mt-1">
                            {new Date(order.createdAt).toLocaleTimeString("pt-BR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                          <span className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold mt-2">
                            {order.status}
                          </span>
                        </div>
                        <Button
                          onClick={() => handleRegisterBilled(order.code)}
                          disabled={loading}
                          className="bg-green-600 hover:bg-green-700 text-white gap-1 text-sm py-2 px-3 whitespace-nowrap"
                        >
                          {loading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Check className="w-4 h-4" />
                          )}
                          Faturar
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Nenhum pedido pronto para faturar</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Billed (Blue) */}
          <div className="space-y-4">
            <div className="bg-blue-50 border-l-4 border-l-blue-600 p-6 rounded-lg">
              <h2 className="text-2xl font-bold text-blue-900 flex items-center gap-2 mb-4">
                <DollarSign className="w-6 h-6" />
                Pedidos Faturados
              </h2>
              <p className="text-blue-700 text-sm mb-4">
                {billedOrders.data?.length || 0} pedido(s) faturado(s)
              </p>

              <div className="space-y-3">
                {billedOrders.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                  </div>
                ) : billedOrders.data && billedOrders.data.length > 0 ? (
                  billedOrders.data.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white border border-blue-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-lg text-gray-900">#{order.code}</p>
                          <p className="text-gray-600 text-sm">{order.clientName}</p>
                          <p className="text-gray-500 text-xs mt-1">
                            {new Date(order.createdAt).toLocaleTimeString("pt-BR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                          <span className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-semibold mt-2">
                            {order.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Nenhum pedido faturado ainda</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
