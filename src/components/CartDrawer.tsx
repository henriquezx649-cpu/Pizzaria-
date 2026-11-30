import {
  ArrowLeft,
  Bike,
  Check,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { CRUST_OPTIONS, EXTRA_OPTIONS, PIZZA_SIZES } from '../data/menuData';
import {
  CartItem,
  CartTotals,
  CheckoutFormData,
  CheckoutFormErrors,
  DeliveryMode,
  PaymentMethod,
} from '../types/menu';
import {
  evaluateCoupon,
  formatBRL,
  maskCEP,
  maskPhone,
  validateCheckoutForm,
} from '../utils/orderLogic';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  totals: CartTotals;
  deliveryMode: DeliveryMode;
  couponCode: string;
  onClose: () => void;
  onChangeDeliveryMode: (mode: DeliveryMode) => void;
  onUpdateQuantity: (uid: string, delta: number) => void;
  onRemoveItem: (uid: string) => void;
  onApplyCoupon: (code: string) => void;
  onSubmitOrder: (form: CheckoutFormData) => void;
}

const INITIAL_FORM: CheckoutFormData = {
  nome: '',
  telefone: '',
  cep: '',
  rua: '',
  numero: '',
  complemento: '',
  bairro: '',
  paymentMethod: 'pix',
  trocoPara: '',
};

export function CartDrawer({
  isOpen,
  items,
  totals,
  deliveryMode,
  couponCode,
  onClose,
  onChangeDeliveryMode,
  onUpdateQuantity,
  onRemoveItem,
  onApplyCoupon,
  onSubmitOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<'sacola' | 'checkout'>('sacola');
  const [couponInput, setCouponInput] = useState(couponCode);
  const [couponFeedback, setCouponFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutFormErrors>({});

  useEffect(() => {
    if (!isOpen) {
      setStep('sacola');
      setErrors({});
    }
  }, [isOpen]);

  useEffect(() => {
    setCouponInput(couponCode);
  }, [couponCode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleCouponSubmit = (e: FormEvent) => {
    e.preventDefault();
    const evaluation = evaluateCoupon(couponInput);
    setCouponFeedback({ valid: evaluation.valid, message: evaluation.message });
    if (evaluation.valid) {
      onApplyCoupon(evaluation.normalizedCode);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponInput('');
    setCouponFeedback(null);
    onApplyCoupon('');
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form, deliveryMode, totals.total);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    onSubmitOrder(form);
    setForm(INITIAL_FORM);
    setStep('sacola');
    setCouponFeedback(null);
  };

  const freeProgressPercent = Math.min(
    100,
    Math.round(
      ((totals.freeDeliveryThreshold - totals.amountToFreeDelivery) /
        totals.freeDeliveryThreshold) *
        100
    )
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#121110] text-[#F7F5F0] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#171614] px-5 py-4">
              <div className="flex items-center gap-2.5">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => setStep('sacola')}
                    aria-label="Voltar para a sacola"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-[#F7F5F0] hover:bg-white/5 cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <h2
                  id="cart-drawer-title"
                  className="font-display text-xl font-bold uppercase tracking-wide text-[#F7F5F0]"
                >
                  {step === 'sacola' ? 'Sua Sacola' : 'Entrega e Pagamento'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar sacola"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#A8A29E] hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#171614] text-[#F59E0B]">
                  <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-4 font-display text-2xl font-bold uppercase text-[#F7F5F0]">
                  Sua sacola está vazia
                </p>
                <p className="mt-1.5 max-w-xs text-sm text-[#A8A29E]">
                  Escolha uma pizza, combo promocional ou esfiha aberta do nosso cardápio.
                </p>
                <a
                  href="#cardapio"
                  onClick={onClose}
                  className="mt-6 inline-flex items-center rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
                >
                  Ver Cardápio
                </a>
              </div>
            ) : step === 'sacola' ? (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
                  {/* Delivery vs Pickup */}
                  <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#171614] p-1">
                    <button
                      type="button"
                      onClick={() => onChangeDeliveryMode('entrega')}
                      className={`relative flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        deliveryMode === 'entrega'
                          ? 'text-[#141413]'
                          : 'text-[#A8A29E] hover:text-white'
                      }`}
                    >
                      {deliveryMode === 'entrega' && (
                        <motion.span
                          layoutId="deliveryModeTab"
                          transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                          className="absolute inset-0 rounded-lg bg-[#F7F5F0]"
                        />
                      )}
                      <Bike className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                      <span className="relative z-10">Entrega</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onChangeDeliveryMode('retirada')}
                      className={`relative flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        deliveryMode === 'retirada'
                          ? 'text-[#141413]'
                          : 'text-[#A8A29E] hover:text-white'
                      }`}
                    >
                      {deliveryMode === 'retirada' && (
                        <motion.span
                          layoutId="deliveryModeTab"
                          transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                          className="absolute inset-0 rounded-lg bg-[#F7F5F0]"
                        />
                      )}
                      <Store className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                      <span className="relative z-10">Retirar no Balcão</span>
                    </button>
                  </div>

                  {/* Free Delivery Bar */}
                  {deliveryMode === 'entrega' ? (
                    <div className="rounded-xl border border-white/10 bg-[#171614] p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#F7F5F0]">
                          {totals.deliveryFee === 0
                            ? 'Entrega grátis desbloqueada'
                            : `Faltam ${formatBRL(totals.amountToFreeDelivery)} para entrega grátis`}
                        </span>
                        <span className="tabular-nums text-[#F59E0B]">
                          {freeProgressPercent}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0E0D0C]">
                        <div
                          className={`h-full transition-all duration-300 ${
                            totals.deliveryFee === 0 ? 'bg-[#22C55E]' : 'bg-[#F59E0B]'
                          }`}
                          style={{ width: `${freeProgressPercent}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-white/10 bg-[#171614] p-3.5 text-xs text-[#A8A29E]">
                      Retirada sem taxa na <strong className="text-[#F7F5F0]">Pizzaria Que Atendimento (Capão Bonito/SP)</strong> · Pronto em 20–25 min.
                    </div>
                  )}

                  {/* Items */}
                  <ul className="space-y-3" aria-label="Itens na sacola">
                    {items.map((item) => {
                      const sizeObj = PIZZA_SIZES.find((s) => s.id === item.sizeId);
                      const crustObj = CRUST_OPTIONS.find((c) => c.id === item.crustId);
                      const extraLabels = item.extraIds
                        .map((id) => EXTRA_OPTIONS.find((e) => e.id === id)?.label)
                        .filter(Boolean);
                      const title = item.secondaryItem
                        ? `1/2 ${item.primaryItem.name} + 1/2 ${item.secondaryItem.name}`
                        : item.primaryItem.name;

                      return (
                        <li
                          key={item.uid}
                          className="rounded-xl border border-white/10 bg-[#171614] p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-[#F7F5F0]">{title}</p>
                              {item.primaryItem.isPizza && (
                                <p className="mt-1 text-xs text-[#A8A29E]">
                                  {sizeObj?.label} ({sizeObj?.diameter})
                                  {crustObj && crustObj.id !== 'tradicional'
                                    ? ` · Borda ${crustObj.label}`
                                    : ''}
                                </p>
                              )}
                              {extraLabels.length > 0 && (
                                <p className="mt-0.5 text-xs text-[#A8A29E]">
                                  Adicionais: {extraLabels.join(', ')}
                                </p>
                              )}
                              {item.notes && (
                                <p className="mt-1 text-xs italic text-[#A8A29E]">
                                  Obs.: {item.notes}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.uid)}
                              aria-label={`Remover ${title}`}
                              className="rounded-md p-1.5 text-[#A8A29E] hover:bg-[#DC2626]/15 hover:text-[#F87171] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                            <div className="flex items-center rounded-lg border border-white/15 bg-[#0E0D0C]">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.uid, -1)}
                                aria-label={`Diminuir quantidade de ${title}`}
                                className="flex h-8 w-8 items-center justify-center text-[#F7F5F0] hover:bg-white/5 cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-7 text-center text-xs font-bold text-[#F7F5F0] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.uid, 1)}
                                aria-label={`Aumentar quantidade de ${title}`}
                                className="flex h-8 w-8 items-center justify-center text-[#F7F5F0] hover:bg-white/5 cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="text-sm font-bold text-[#F59E0B] tabular-nums">
                              {formatBRL(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Coupon */}
                  <form
                    onSubmit={handleCouponSubmit}
                    className="rounded-xl border border-white/10 bg-[#171614] p-3.5"
                  >
                    <label
                      htmlFor="coupon-input"
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#F7F5F0]"
                    >
                      <Tag className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                      <span>Cupom de desconto</span>
                    </label>

                    <div className="mt-2 flex gap-2">
                      <input
                        id="coupon-input"
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Ex.: QUE10 ou FRETEGRATIS"
                        className="h-9 flex-1 rounded-lg border border-white/15 bg-[#0E0D0C] px-3 text-xs font-medium uppercase text-[#F7F5F0] placeholder:normal-case placeholder:text-[#78756E] focus:border-[#F59E0B] focus:outline-none"
                      />
                      {totals.appliedCouponLabel ? (
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="rounded-lg border border-white/15 px-3 text-xs font-semibold text-[#D6D3CD] hover:bg-white/5 cursor-pointer"
                        >
                          Remover
                        </button>
                      ) : (
                        <button
                          type="submit"
                          className="rounded-lg bg-[#F59E0B] px-3.5 text-xs font-bold text-[#141413] hover:bg-[#D97706] transition-colors cursor-pointer"
                        >
                          Aplicar
                        </button>
                      )}
                    </div>

                    {couponFeedback && (
                      <p
                        role="status"
                        className={`mt-2 text-xs font-medium ${
                          couponFeedback.valid ? 'text-[#4ADE80]' : 'text-[#F87171]'
                        }`}
                      >
                        {couponFeedback.message}
                      </p>
                    )}
                  </form>
                </div>

                {/* Bag Footer */}
                <div className="border-t border-white/10 bg-[#171614] px-5 py-4 space-y-3">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#A8A29E]">
                      <span>Subtotal</span>
                      <span className="tabular-nums text-[#F7F5F0]">
                        {formatBRL(totals.subtotal)}
                      </span>
                    </div>
                    {totals.discount > 0 && (
                      <div className="flex justify-between text-[#4ADE80] font-medium">
                        <span>Desconto ({totals.appliedCouponLabel})</span>
                        <span className="tabular-nums">- {formatBRL(totals.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#A8A29E]">
                      <span>
                        {deliveryMode === 'retirada' ? 'Retirada no balcão' : 'Taxa de entrega'}
                      </span>
                      <span className="tabular-nums text-[#F7F5F0]">
                        {totals.deliveryFee === 0 ? 'Grátis' : formatBRL(totals.deliveryFee)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-[#F7F5F0]">
                      <span>Total</span>
                      <span className="tabular-nums text-[#F59E0B]">
                        {formatBRL(totals.total)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full rounded-lg bg-[#DC2626] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] active:scale-[0.99] cursor-pointer"
                  >
                    Finalizar Pedido
                  </button>
                </div>
              </>
            ) : (
              <form
                onSubmit={handleCheckoutSubmit}
                noValidate
                className="flex flex-1 flex-col overflow-hidden"
              >
                <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
                  <div className="space-y-3">
                    <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#F7F5F0]">
                      Seus dados
                    </h3>

                    <div>
                      <label
                        htmlFor="checkout-nome"
                        className="block text-xs font-medium text-[#D6D3CD] mb-1"
                      >
                        Nome completo *
                      </label>
                      <input
                        id="checkout-nome"
                        type="text"
                        value={form.nome}
                        onChange={(e) => {
                          setForm({ ...form, nome: e.target.value });
                          if (errors.nome) setErrors({ ...errors, nome: undefined });
                        }}
                        aria-invalid={Boolean(errors.nome)}
                        placeholder="Ex.: Jackson Almeida"
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#171614] px-3 text-sm text-[#F7F5F0] placeholder:text-[#78756E] focus:border-[#F59E0B] focus:outline-none"
                      />
                      {errors.nome && (
                        <p role="alert" className="mt-1 text-xs font-medium text-[#F87171]">
                          {errors.nome}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-telefone"
                        className="block text-xs font-medium text-[#D6D3CD] mb-1"
                      >
                        WhatsApp / Telefone *
                      </label>
                      <input
                        id="checkout-telefone"
                        type="tel"
                        value={form.telefone}
                        onChange={(e) => {
                          setForm({ ...form, telefone: maskPhone(e.target.value) });
                          if (errors.telefone) setErrors({ ...errors, telefone: undefined });
                        }}
                        aria-invalid={Boolean(errors.telefone)}
                        placeholder="(15) 99848-6417"
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#171614] px-3 text-sm text-[#F7F5F0] placeholder:text-[#78756E] tabular-nums focus:border-[#F59E0B] focus:outline-none"
                      />
                      {errors.telefone && (
                        <p role="alert" className="mt-1 text-xs font-medium text-[#F87171]">
                          {errors.telefone}
                        </p>
                      )}
                    </div>
                  </div>

                  {deliveryMode === 'entrega' && (
                    <div className="space-y-3 border-t border-white/10 pt-4">
                      <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#F7F5F0]">
                        Endereço de entrega
                      </h3>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="checkout-cep"
                            className="block text-xs font-medium text-[#D6D3CD] mb-1"
                          >
                            CEP *
                          </label>
                          <input
                            id="checkout-cep"
                            type="text"
                            value={form.cep}
                            onChange={(e) => {
                              setForm({ ...form, cep: maskCEP(e.target.value) });
                              if (errors.cep) setErrors({ ...errors, cep: undefined });
                            }}
                            aria-invalid={Boolean(errors.cep)}
                            placeholder="18300-000"
                            className="h-10 w-full rounded-lg border border-white/15 bg-[#171614] px-3 text-sm text-[#F7F5F0] placeholder:text-[#78756E] tabular-nums focus:border-[#F59E0B] focus:outline-none"
                          />
                          {errors.cep && (
                            <p role="alert" className="mt-1 text-xs font-medium text-[#F87171]">
                              {errors.cep}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-bairro"
                            className="block text-xs font-medium text-[#D6D3CD] mb-1"
                          >
                            Bairro *
                          </label>
                          <input
                            id="checkout-bairro"
                            type="text"
                            value={form.bairro}
                            onChange={(e) => {
                              setForm({ ...form, bairro: e.target.value });
                              if (errors.bairro) setErrors({ ...errors, bairro: undefined });
                            }}
                            aria-invalid={Boolean(errors.bairro)}
                            placeholder="Centro"
                            className="h-10 w-full rounded-lg border border-white/15 bg-[#171614] px-3 text-sm text-[#F7F5F0] placeholder:text-[#78756E] focus:border-[#F59E0B] focus:outline-none"
                          />
                          {errors.bairro && (
                            <p role="alert" className="mt-1 text-xs font-medium text-[#F87171]">
                              {errors.bairro}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-rua"
                          className="block text-xs font-medium text-[#D6D3CD] mb-1"
                        >
                          Rua / Avenida *
                        </label>
                        <input
                          id="checkout-rua"
                          type="text"
                          value={form.rua}
                          onChange={(e) => {
                            setForm({ ...form, rua: e.target.value });
                            if (errors.rua) setErrors({ ...errors, rua: undefined });
                          }}
                          aria-invalid={Boolean(errors.rua)}
                          placeholder="Rua Quintino Bocaiúva"
                          className="h-10 w-full rounded-lg border border-white/15 bg-[#171614] px-3 text-sm text-[#F7F5F0] placeholder:text-[#78756E] focus:border-[#F59E0B] focus:outline-none"
                        />
                        {errors.rua && (
                          <p role="alert" className="mt-1 text-xs font-medium text-[#F87171]">
                            {errors.rua}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="checkout-numero"
                            className="block text-xs font-medium text-[#D6D3CD] mb-1"
                          >
                            Número *
                          </label>
                          <input
                            id="checkout-numero"
                            type="text"
                            value={form.numero}
                            onChange={(e) => {
                              setForm({ ...form, numero: e.target.value });
                              if (errors.numero) setErrors({ ...errors, numero: undefined });
                            }}
                            aria-invalid={Boolean(errors.numero)}
                            placeholder="420"
                            className="h-10 w-full rounded-lg border border-white/15 bg-[#171614] px-3 text-sm text-[#F7F5F0] placeholder:text-[#78756E] focus:border-[#F59E0B] focus:outline-none"
                          />
                          {errors.numero && (
                            <p role="alert" className="mt-1 text-xs font-medium text-[#F87171]">
                              {errors.numero}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-complemento"
                            className="block text-xs font-medium text-[#D6D3CD] mb-1"
                          >
                            Complemento
                          </label>
                          <input
                            id="checkout-complemento"
                            type="text"
                            value={form.complemento}
                            onChange={(e) => setForm({ ...form, complemento: e.target.value })}
                            placeholder="Casa / Apto"
                            className="h-10 w-full rounded-lg border border-white/15 bg-[#171614] px-3 text-sm text-[#F7F5F0] placeholder:text-[#78756E] focus:border-[#F59E0B] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3 border-t border-white/10 pt-4">
                    <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#F7F5F0]">
                      Forma de pagamento
                    </h3>

                    <div className="grid grid-cols-1 gap-2">
                      {(
                        [
                          { id: 'pix', label: 'Pix (Aprovação instantânea)' },
                          { id: 'cartao', label: 'Cartão na entrega (Crédito ou Débito)' },
                          { id: 'dinheiro', label: 'Dinheiro na entrega' },
                        ] as { id: PaymentMethod; label: string }[]
                      ).map((method) => {
                        const selected = form.paymentMethod === method.id;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setForm({ ...form, paymentMethod: method.id })}
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all cursor-pointer ${
                              selected
                                ? 'border-[#DC2626] bg-[#DC2626]/15 text-[#F7F5F0] ring-1 ring-[#DC2626]'
                                : 'border-white/12 bg-[#171614] text-[#D6D3CD] hover:border-white/30'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <CreditCard className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                              {method.label}
                            </span>
                            {selected && <Check className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>

                    {form.paymentMethod === 'dinheiro' && (
                      <div>
                        <label
                          htmlFor="checkout-troco"
                          className="block text-xs font-medium text-[#D6D3CD] mb-1"
                        >
                          Troco para quanto? (opcional)
                        </label>
                        <input
                          id="checkout-troco"
                          type="text"
                          value={form.trocoPara}
                          onChange={(e) => {
                            setForm({ ...form, trocoPara: e.target.value });
                            if (errors.trocoPara) setErrors({ ...errors, trocoPara: undefined });
                          }}
                          placeholder="Ex.: 150,00"
                          className="h-10 w-full rounded-lg border border-white/15 bg-[#171614] px-3 text-sm text-[#F7F5F0] tabular-nums focus:border-[#F59E0B] focus:outline-none"
                        />
                        {errors.trocoPara && (
                          <p role="alert" className="mt-1 text-xs font-medium text-[#F87171]">
                            {errors.trocoPara}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-white/10 bg-[#171614] px-5 py-4">
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#DC2626] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] active:scale-[0.99] cursor-pointer"
                  >
                    <span>Confirmar Pedido</span>
                    <span className="tabular-nums font-bold">· {formatBRL(totals.total)}</span>
                  </button>
                </div>
              </form>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
