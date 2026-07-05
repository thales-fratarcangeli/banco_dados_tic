import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BarChart3, ShoppingCart, Factory, DollarSign } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Sistema de Rastreamento de Pedidos
          </h1>
          <p className="text-gray-600">Selecione uma área para começar</p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Visão Geral Card */}
          <Card
            className="p-8 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-blue-600 bg-white"
            onClick={() => setLocation("/visao-geral")}
          >
            <div className="text-center">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Visão Geral
              </h2>
              <p className="text-gray-600">Painel Kanban com todos os pedidos</p>
            </div>
          </Card>

          {/* Vendas Card */}
          <Card
            className="p-8 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-amber-500 bg-white"
            onClick={() => setLocation("/vendas")}
          >
            <div className="text-center">
              <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-amber-500" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Área de Vendas
              </h2>
              <p className="text-gray-600">Enviar novos pedidos</p>
            </div>
          </Card>

          {/* Produção Card */}
          <Card
            className="p-8 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-green-600 bg-white"
            onClick={() => setLocation("/producao")}
          >
            <div className="text-center">
              <Factory className="w-12 h-12 mx-auto mb-4 text-green-600" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Área de Produção
              </h2>
              <p className="text-gray-600">Confirmar e finalizar pedidos</p>
            </div>
          </Card>

          {/* Faturamento Card */}
          <Card
            className="p-8 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-gray-500 bg-white"
            onClick={() => setLocation("/faturamento")}
          >
            <div className="text-center">
              <DollarSign className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Faturamento
              </h2>
              <p className="text-gray-600">Visualizar pedidos finalizados</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
