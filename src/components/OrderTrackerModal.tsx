import {
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Receipt,
  RefreshCw,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { PIZZA_SIZES } from '../data/menuData';
import { ActiveOrder } from '../types/menu';
import { formatBRL, ORDER_STAGES } from '../utils/orderLogic';

interface OrderTrackerModalProps {
  isOpen: boolean;
  order: ActiveOrder | null;
  onClose: () => void;
  onAdvanceStage: () => void;
  onClearOrder: () => void;
}

export function OrderTrackerModal({
  isOpen,
  order,
  onClose,
  onAdvanceStage,
  onClearOrder,
}: OrderTrackerModalProps) {
  const [copiedPix, setCopiedPix] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const currentIndex = order
    ? ORDER_STAGES.findIndex((s) => s.id === order.stage)
    : -1;

  const handleCopyPix = async () => {
    if (!order?.pixCode) return;
    try {
      await navigator.clipboard.writeText(order.pixCode);
      setCopiedPix(true);
      setTimeout(() => setCopiedPix(false), 2500);
    } catch {
      setCopiedPix(true);
    }
  };

  const handleCopySummary = async () => {
    if (!order) return;
    const lines = [
      `Pedido ${order.code} — Pizzaria Que Atendimento`,
      ...order.items.map((item) => {
        const title = item.secondaryItem
          ? `1/2 ${item.primaryItem.name} + 1/2 ${item.secondaryItem.name}`
          : item.primaryItem.name;
        return `${item.quantity}x ${title} (${formatBRL(item.unitPrice * item.quantity)})`;
      }),
      `Total: ${formatBRL(order.totals.total)}`,
      order.deliveryMode === 'entrega'
        ? `Entrega: ${order.customer.rua}, ${order.customer.numero} - ${order.customer.bairro} (Capão Bonito/SP)`
        : 'Retirada no balcão — Capão Bonito/SP',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      setCopiedSummary(true);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-tracker-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-hidden bg-[#121110] text-[#F7F5F0] sm:h-auto sm:max-h-[90vh] sm:rounded-2xl sm:border sm:border-white/15 sm:shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#171614] px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
                  {order ? `Pedido ${order.code}` : 'Acompanhamento'}
                </p>
                <h2
                  id="order-tracker-title"
                  className="font-display text-2xl font-bold uppercase tracking-wide text-[#F7F5F0]"
                >
                  {order ? 'Status do seu pedido' : 'Nenhum pedido ativo'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar acompanhamento do pedido"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#A8A29E] hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!order ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#171614] text-[#F59E0B]">
                  <Receipt className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-4 font-display text-2xl font-bold uppercase text-[#F7F5F0]">
                  Você ainda não finalizou nenhum pedido hoje
                </p>
                <p className="mt-1.5 max-w-sm text-sm text-[#A8A29E]">
                  Monte sua pizza no cardápio e finalize na sacola para acompanhar o preparo e envio em tempo real.
                </p>
                <a
                  href="#cardapio"
                  onClick={onClose}
                  className="mt-6 inline-flex items-center rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
                >
                  Ir para o Cardápio
                </a>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6 space-y-6">
                  {/* Top Summary */}
                  <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#171614] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DC2626]/15 text-[#DC2626]">
                        <Flame className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#F7F5F0]">
                          {order.deliveryMode === 'retirada' &&
                          ORDER_STAGES[currentIndex]?.pickupLabel
                            ? ORDER_STAGES[currentIndex].pickupLabel
                            : ORDER_STAGES[currentIndex]?.label}
                        </p>
                        <p className="text-xs text-[#A8A29E]">
                          Previsão: {order.estimatedMinutes} · {order.customer.nome}
                        </p>
                      </div>
                    </div>

                    {order.stage !== 'concluido' && (
                      <button
                        type="button"
                        onClick={onAdvanceStage}
                        className="inline-flex items-center gap-1.5 self-start rounded-lg border border-white/15 bg-[#0E0D0C] px-3 py-1.5 text-xs font-semibold text-[#F7F5F0] hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer sm:self-center"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Avançar etapa</span>
                      </button>
                    )}
                  </div>

                  {/* Timeline */}
                  <div className="rounded-xl border border-white/10 bg-[#171614] p-5">
                    <ol className="space-y-4">
                      {ORDER_STAGES.map((stage, idx) => {
                        const completed = idx < currentIndex;
                        const active = idx === currentIndex;
                        const title =
                          order.deliveryMode === 'retirada' && stage.pickupLabel
                            ? stage.pickupLabel
                            : stage.label;

                        return (
                          <li key={stage.id} className="flex items-start gap-3.5">
                            <div className="mt-0.5 flex flex-col items-center">
                              {completed ? (
                                <CheckCircle2
                                  className="h-5 w-5 text-[#4ADE80]"
                                  aria-hidden="true"
                                />
                              ) : active ? (
                                <Clock
                                  className="h-5 w-5 text-[#F59E0B]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className="h-5 w-5 rounded-full border-2 border-white/20 bg-[#0E0D0C]"
                                />
                              )}
                            </div>
                            <div className="flex-1">
                              <p
                                className={`text-sm font-semibold ${
                                  completed || active ? 'text-[#F7F5F0]' : 'text-[#78756E]'
                                }`}
                              >
                                {title}
                              </p>
                              {(active || completed) && (
                                <p className="mt-0.5 text-xs text-[#A8A29E]">{stage.detail}</p>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Pix Box */}
                  {order.customer.paymentMethod === 'pix' && order.pixCode && (
                    <div className="rounded-xl border border-white/10 bg-[#171614] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-[#F7F5F0]">
                            Pagamento via Pix Copia e Cola
                          </p>
                          <p className="mt-0.5 text-xs text-[#A8A29E]">
                            Valor exato:{' '}
                            <strong className="tabular-nums text-[#F59E0B]">
                              {formatBRL(order.totals.total)}
                            </strong>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyPix}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-3 py-2 text-xs font-bold text-[#141413] hover:bg-[#D97706] transition-colors cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{copiedPix ? 'Código copiado' : 'Copiar Pix'}</span>
                        </button>
                      </div>
                      <p className="mt-2.5 truncate rounded-lg bg-[#0E0D0C] px-3 py-2 font-mono text-[11px] text-[#A8A29E]">
                        {order.pixCode}
                      </p>
                    </div>
                  )}

                  {/* Receipt */}
                  <div className="rounded-xl border border-white/10 bg-[#171614] p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#F7F5F0]">
                        Resumo do comprovante
                      </h3>
                      <span className="text-xs text-[#A8A29E] tabular-nums">
                        {order.createdAt}
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-sm">
                      {order.items.map((item) => {
                        const title = item.secondaryItem
                          ? `1/2 ${item.primaryItem.name} + 1/2 ${item.secondaryItem.name}`
                          : item.primaryItem.name;
                        const sizeObj = PIZZA_SIZES.find((s) => s.id === item.sizeId);
                        return (
                          <li key={item.uid} className="flex items-start justify-between gap-4">
                            <div>
                              <span className="font-medium text-[#F7F5F0]">
                                {item.quantity}x {title}
                              </span>
                              {item.primaryItem.isPizza && (
                                <span className="block text-xs text-[#A8A29E]">
                                  {sizeObj?.label}
                                </span>
                              )}
                            </div>
                            <span className="font-semibold text-[#F7F5F0] tabular-nums shrink-0">
                              {formatBRL(item.unitPrice * item.quantity)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="space-y-1 border-t border-white/10 pt-3 text-xs text-[#A8A29E]">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span className="tabular-nums">{formatBRL(order.totals.subtotal)}</span>
                      </div>
                      {order.totals.discount > 0 && (
                        <div className="flex justify-between text-[#4ADE80]">
                          <span>Desconto</span>
                          <span className="tabular-nums">
                            - {formatBRL(order.totals.discount)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Entrega</span>
                        <span className="tabular-nums">
                          {order.totals.deliveryFee === 0
                            ? 'Grátis'
                            : formatBRL(order.totals.deliveryFee)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1.5 text-sm font-bold text-[#F7F5F0]">
                        <span>Total pago</span>
                        <span className="tabular-nums text-[#F59E0B]">
                          {formatBRL(order.totals.total)}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-3 text-xs text-[#D6D3CD]">
                      {order.deliveryMode === 'entrega' ? (
                        <p>
                          <strong>Entrega:</strong> {order.customer.rua}, {order.customer.numero}
                          {order.customer.complemento ? ` (${order.customer.complemento})` : ''} ·{' '}
                          {order.customer.bairro} · CEP {order.customer.cep}
                        </p>
                      ) : (
                        <p>
                          <strong>Retirada no balcão:</strong> Pizzaria Que Atendimento — Capão Bonito/SP
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#171614] px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-[#F7F5F0] hover:bg-white/5 cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copiedSummary ? 'Resumo copiado!' : 'Copiar resumo'}</span>
                    </button>

                    <a
                      href={`https://wa.me/5515998486417?text=${encodeURIComponent(
                        `Olá Pizzaria Que Atendimento! Acabei de enviar o pedido ${order.code} (${formatBRL(order.totals.total)}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 px-3.5 py-2.5 text-xs font-semibold text-[#4ADE80] hover:bg-[#15803D] hover:text-white transition-colors"
                    >
                      Enviar no WhatsApp
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClearOrder();
                      onClose();
                    }}
                    className="rounded-lg bg-[#DC2626] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B91C1C] transition-colors cursor-pointer"
                  >
                    Fazer novo pedido
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
