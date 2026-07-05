import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Loader2, ArrowLeft, AlertCircle, CheckCircle, Trophy, Factory } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Production() {
  const [, setLocation] = useLocation();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorAttempts, setErrorAttempts] = useState(0);
  const [lastFailedCode, setLastFailedCode] = useState("");

  const updateStatusMutation = trpc.orders.updateStatus.useMutation();
  const getOrderQuery = trpc.orders.getByCode.useQuery(
    { code: code.trim() },
    { enabled: code.trim().length > 0 }
  );

  const handleConfirm = async () => {
    if (!code.trim()) {
      toast.error("Digite o código do pedido");
      return;
    }

    // Verificar se o pedido existe antes de tentar confirmar
    if (!getOrderQuery.data) {
      // Incrementar tentativas se for o mesmo código
      if (code.trim() === lastFailedCode) {
        setErrorAttempts((prev) => prev + 1);
      } else {
        setErrorAttempts(1);
        setLastFailedCode(code.trim());
      }
      return;
    }

    setLoading(true);
    try {
      await updateStatusMutation.mutateAsync({
        code: code.trim(),
        status: "CONFIRMADO_PELA_PRODUCAO",
      });

      toast.success("Recebimento confirmado!");
      setCode("");
      setErrorAttempts(0);
      setLastFailedCode("");
    } catch (error: any) {
      toast.error(
        error.message || "Erro ao confirmar recebimento. Tente novamente."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFinalize = async () => {
    if (!code.trim()) {
      toast.error("Digite o código do pedido");
      return;
    }

    // Verificar se o pedido existe antes de tentar finalizar
    if (!getOrderQuery.data) {
      // Incrementar tentativas se for o mesmo código
      if (code.trim() === lastFailedCode) {
        setErrorAttempts((prev) => prev + 1);
      } else {
        setErrorAttempts(1);
        setLastFailedCode(code.trim());
      }
      return;
    }

    setLoading(true);
    try {
      await updateStatusMutation.mutateAsync({
        code: code.trim(),
        status: "FINALIZADO",
      });

      toast.success("Pedido finalizado com sucesso!");
      setCode("");
      setErrorAttempts(0);
      setLastFailedCode("");
    } catch (error: any) {
      toast.error(
        error.message || "Erro ao finalizar pedido. Tente novamente."
      );
    } finally {
      setLoading(false);
    }
  };

  const order = getOrderQuery.data;
  const orderError = getOrderQuery.error;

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
            <Factory className="w-8 h-8 text-green-600" />
            Área de Produção
          </h1>
          <p className="text-gray-600">Confirmar recebimento e finalizar pedidos</p>
        </div>

        {/* Instructions */}
        <Alert className="mb-8 border-l-4 border-l-blue-500 bg-blue-50">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-900">
            <strong>Instruções:</strong>
            <ol className="list-decimal list-inside mt-2 space-y-1">
              <li>Digite o código do pedido físico</li>
              <li>Clique em CONFIRMAR RECEBIMENTO quando receber o pedido</li>
              <li>Após produzir o pedido, clique em FINALIZAR PEDIDO</li>
            </ol>
          </AlertDescription>
        </Alert>

        {/* Search Card */}
        <Card className="p-8 mb-8 bg-white border-l-4 border-l-green-600">
          <div>
            <Label htmlFor="code" className="text-gray-700 font-semibold">
              Código do Pedido
            </Label>
            <Input
              id="code"
              type="text"
              placeholder="Ex: 12345"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                // Resetar contagem de erros quando o usuário digita um novo código
                if (e.target.value !== code) {
                  setErrorAttempts(0);
                  setLastFailedCode("");
                }
              }}
              disabled={loading}
              className="mt-2 border-green-300 focus:border-green-500 focus:ring-green-500"
            />
          </div>
        </Card>

        {/* Order Status Display */}
        {order && (
          <Card className="p-6 mb-8 bg-green-50 border-l-4 border-l-green-600">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Código:</p>
                <p className="font-bold text-gray-900">#{order.code}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Cliente:</p>
                <p className="font-bold text-gray-900">{order.clientName}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-gray-600 mb-1">Status Atual:</p>
                <p className="font-bold text-lg text-green-700">{order.status}</p>
              </div>
            </div>
          </Card>
        )}

        {errorAttempts > 0 && !order && (
          <Alert className="mb-8 border-l-4 border-l-red-500 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-900">
              {errorAttempts === 1 ? (
                <>
                  <strong>Pedido com código "{code}" não foi encontrado no sistema.</strong> Verifique o código digitado e tente novamente.
                </>
              ) : (
                <>
                  <strong>Pedido não encontrado.</strong> Se o erro persistir, por favor entre em contato com a Área de Vendas.
                </>
              )}
            </AlertDescription>
          </Alert>
        )}

        {/* Step 1: Confirm Receipt */}
        <Card className="p-8 mb-8 bg-white border-l-4 border-l-blue-600">
          <div className="flex items-start gap-4 mb-6">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-700 font-bold">1</span>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Etapa 1: Confirmar Recebimento
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Clique aqui quando receber o pedido impresso da vendas
              </p>
              <Button
                onClick={handleConfirm}
                disabled={loading || !code.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 text-base"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Confirmando...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    CONFIRMAR RECEBIMENTO
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Step 2: Finalize */}
        <Card className="p-8 bg-white border-l-4 border-l-green-600">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-700 font-bold">2</span>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Etapa 2: Finalizar Pedido
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Clique aqui após concluir a produção do pedido
              </p>
              <Button
                onClick={handleFinalize}
                disabled={loading || !code.trim()}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 text-base"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Finalizando...
                  </>
                ) : (
                  <>
                    <Trophy className="w-5 h-5 mr-2" />
                    FINALIZAR PEDIDO
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
