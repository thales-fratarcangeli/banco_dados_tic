import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function OrderOccurrences() {
  const [, setLocation] = useLocation();
  const [code, setCode] = useState("");

  const getOrderQuery = trpc.orders.getByCode.useQuery(
    { code: code.trim() },
    { enabled: code.trim().length > 0 }
  );

  const occurrencesQuery = trpc.orders.getOccurrences.useQuery(
    { orderId: getOrderQuery.data?.id || 0 },
    { enabled: !!getOrderQuery.data?.id }
  );

  const order = getOrderQuery.data;
  const occurrences = occurrencesQuery.data || [];
  const orderError = getOrderQuery.error;

  const getTypeColor = (type: string) => {
    switch (type) {
      case "ENVIADO":
        return "bg-amber-100 text-amber-800 border-l-amber-500";
      case "CONFIRMADO":
        return "bg-blue-100 text-blue-800 border-l-blue-500";
      case "FINALIZADO":
        return "bg-green-100 text-green-800 border-l-green-500";
      case "CANCELADO":
        return "bg-red-100 text-red-800 border-l-red-500";
      default:
        return "bg-gray-100 text-gray-800 border-l-gray-500";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "ENVIADO":
        return "📤";
      case "CONFIRMADO":
        return "✅";
      case "FINALIZADO":
        return "🎉";
      case "CANCELADO":
        return "❌";
      default:
        return "📋";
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
            <span className="text-4xl">📋</span>
            Histórico de Ocorrências
          </h1>
          <p className="text-gray-600">Consulte o histórico de um pedido</p>
        </div>

        {/* Search Card */}
        <Card className="p-6 mb-8 bg-white border-l-4 border-l-blue-600">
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
              className="mt-2 border-blue-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </Card>

        {/* Order Info */}
        {order && (
          <Card className="p-6 mb-8 bg-blue-50 border-l-4 border-l-blue-600">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Código:</p>
                <p className="font-bold text-gray-900">#{order.code}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Cliente:</p>
                <p className="font-bold text-gray-900">{order.clientName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status Atual:</p>
                <p className="font-bold text-blue-700">{order.status}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Criado em:</p>
                <p className="font-bold text-gray-900">
                  {new Date(order.createdAt).toLocaleDateString("pt-BR", {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          </Card>
        )}

        {orderError && (
          <Alert className="mb-8 border-l-4 border-l-red-500 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-900">
              Pedido não encontrado. Verifique o código ou fale com o setor de vendas.
            </AlertDescription>
          </Alert>
        )}

        {/* Loading State */}
        {getOrderQuery.isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        )}

        {/* Occurrences Timeline */}
        {order && !getOrderQuery.isLoading && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Timeline de Eventos ({occurrences.length})
            </h2>

            {occurrences.length > 0 ? (
              <div className="space-y-4">
                {occurrences.map((occurrence, index) => (
                  <Card
                    key={occurrence.id}
                    className={`p-6 border-l-4 ${getTypeColor(occurrence.type)}`}
                  >
                    <div className="flex gap-4">
                      <div className="text-3xl flex-shrink-0">
                        {getTypeIcon(occurrence.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-bold text-lg">
                            {occurrence.type}
                          </h3>
                          <span className="text-xs text-gray-600">
                            {new Date(occurrence.createdAt).toLocaleDateString(
                              "pt-BR",
                              {
                                year: "numeric",
                                month: "2-digit",
                                day: "2-digit",
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                              }
                            )}
                          </span>
                        </div>
                        {occurrence.description && (
                          <p className="text-sm text-gray-700 mb-2">
                            <strong>Motivo:</strong> {occurrence.description}
                          </p>
                        )}
                        <p className="text-xs text-gray-600">
                          Usuário: ID {occurrence.userId}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 bg-white text-center">
                <p className="text-gray-500 text-lg">
                  Nenhuma ocorrência registrada
                </p>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
