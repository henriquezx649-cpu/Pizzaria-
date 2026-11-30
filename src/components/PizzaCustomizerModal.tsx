import { Check, Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { CRUST_OPTIONS, EXTRA_OPTIONS, MENU_ITEMS, PIZZA_SIZES } from '../data/menuData';
import { CartItem, CrustId, MenuItem, PizzaSizeId } from '../types/menu';
import { calculatePizzaBaseForSize, calculatePizzaUnitPrice, formatBRL } from '../utils/orderLogic';

interface PizzaCustomizerModalProps {
  isOpen: boolean;
  initialPizza: MenuItem | null;
  initialHalfAndHalf: boolean;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export function PizzaCustomizerModal({
  isOpen,
  initialPizza,
  initialHalfAndHalf,
  onClose,
  onAddToCart,
}: PizzaCustomizerModalProps) {
  const pizzaCatalog = useMemo(() => MENU_ITEMS.filter((i) => i.isPizza), []);

  const [isHalfAndHalf, setIsHalfAndHalf] = useState(initialHalfAndHalf);
  const [primaryId, setPrimaryId] = useState<string>(pizzaCatalog[0].id);
  const [secondaryId, setSecondaryId] = useState<string>(pizzaCatalog[1].id);
  const [sizeId, setSizeId] = useState<PizzaSizeId>('tradicional');
  const [crustId, setCrustId] = useState<CrustId>('tradicional');
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    const base = initialPizza && initialPizza.isPizza ? initialPizza : pizzaCatalog[0];
    setPrimaryId(base.id);
    const other = pizzaCatalog.find((p) => p.id !== base.id) ?? pizzaCatalog[1];
    setSecondaryId(other.id);
    setIsHalfAndHalf(initialHalfAndHalf);
    setSizeId('tradicional');
    setCrustId('tradicional');
    setExtraIds([]);
    setNotes('');
    setQuantity(1);
  }, [isOpen, initialPizza, initialHalfAndHalf, pizzaCatalog]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const primaryPizza = useMemo(
    () => pizzaCatalog.find((p) => p.id === primaryId) ?? pizzaCatalog[0],
    [pizzaCatalog, primaryId]
  );

  const secondaryPizza = useMemo(() => {
    if (!isHalfAndHalf) return null;
    return pizzaCatalog.find((p) => p.id === secondaryId) ?? pizzaCatalog[1];
  }, [isHalfAndHalf, pizzaCatalog, secondaryId]);

  const unitPrice = useMemo(
    () => calculatePizzaUnitPrice(primaryPizza, secondaryPizza, sizeId, crustId, extraIds),
    [primaryPizza, secondaryPizza, sizeId, crustId, extraIds]
  );

  const totalLinePrice = unitPrice * quantity;

  const toggleExtra = (id: string) => {
    setExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    const uid = `${primaryPizza.id}-${secondaryPizza ? secondaryPizza.id : 'full'}-${sizeId}-${crustId}-${extraIds.sort().join(',')}-${Date.now()}`;
    onAddToCart({
      uid,
      primaryItem: primaryPizza,
      secondaryItem: secondaryPizza,
      sizeId,
      crustId,
      extraIds,
      notes: notes.trim(),
      quantity,
      unitPrice,
    });
    onClose();
  };

  const selectedSize = PIZZA_SIZES.find((s) => s.id === sizeId) ?? PIZZA_SIZES[1];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="customizer-title"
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
            className="relative z-10 flex h-full w-full max-w-3xl flex-col overflow-hidden bg-[#121110] text-[#F7F5F0] sm:h-auto sm:max-h-[90vh] sm:rounded-2xl sm:border sm:border-white/15 sm:shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#171614] px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
                  Personalizar Pizza
                </p>
                <h2
                  id="customizer-title"
                  className="font-display text-2xl font-bold uppercase tracking-wide text-[#F7F5F0]"
                >
                  {isHalfAndHalf && secondaryPizza
                    ? `1/2 ${primaryPizza.name} + 1/2 ${secondaryPizza.name}`
                    : primaryPizza.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar personalização"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#A8A29E] hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6 space-y-7">
              {/* Preview + Mode Toggle */}
              <div className="flex flex-col gap-5 rounded-xl border border-white/10 bg-[#171614] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <PizzaSplitPreview
                    primaryColor={primaryPizza.accentColor}
                    secondaryColor={secondaryPizza?.accentColor ?? null}
                    hasStuffedCrust={crustId !== 'tradicional'}
                  />
                  <div>
                    <p className="text-xs font-medium text-[#F59E0B]">
                      {selectedSize.label} ({selectedSize.diameter} · {selectedSize.slices} fatias)
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#F7F5F0]">
                      {isHalfAndHalf ? 'Modo Meio a Meio (2 sabores)' : 'Sabor Inteiro'}
                    </p>
                    <p className="mt-1 text-xs text-[#A8A29E]">
                      {isHalfAndHalf
                        ? 'Na opção meio a meio, prevalece o valor do sabor de maior valor.'
                        : primaryPizza.description}
                    </p>
                  </div>
                </div>

                <div className="flex rounded-lg bg-[#0E0D0C] p-1 border border-white/10 shrink-0 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => setIsHalfAndHalf(false)}
                    className={`relative rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      !isHalfAndHalf ? 'text-[#141413]' : 'text-[#A8A29E] hover:text-white'
                    }`}
                  >
                    {!isHalfAndHalf && (
                      <motion.span
                        layoutId="pizzaModePill"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 rounded-md bg-[#F7F5F0]"
                      />
                    )}
                    <span className="relative z-10">Inteira</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsHalfAndHalf(true)}
                    className={`relative rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isHalfAndHalf ? 'text-[#141413]' : 'text-[#A8A29E] hover:text-white'
                    }`}
                  >
                    {isHalfAndHalf && (
                      <motion.span
                        layoutId="pizzaModePill"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 rounded-md bg-[#F7F5F0]"
                      />
                    )}
                    <span className="relative z-10">Meio a Meio</span>
                  </button>
                </div>
              </div>

              {/* 1. Flavors */}
              <div>
                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#F7F5F0]">
                  {isHalfAndHalf ? '1. Escolha os dois sabores' : '1. Sabor selecionado'}
                </h3>
                <div className={`mt-3 grid gap-4 ${isHalfAndHalf ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
                  <div>
                    <label
                      htmlFor="primary-flavor-select"
                      className="block text-xs font-medium text-[#A8A29E] mb-1.5"
                    >
                      {isHalfAndHalf ? 'Primeira metade' : 'Sabor da pizza'}
                    </label>
                    <select
                      id="primary-flavor-select"
                      value={primaryId}
                      onChange={(e) => setPrimaryId(e.target.value)}
                      className="h-11 w-full rounded-lg border border-white/15 bg-[#171614] px-3 text-sm font-medium text-[#F7F5F0] focus:border-[#F59E0B] focus:outline-none"
                    >
                      {pizzaCatalog.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatBRL(calculatePizzaBaseForSize(p.basePrice, sizeId))}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isHalfAndHalf && (
                    <div>
                      <label
                        htmlFor="secondary-flavor-select"
                        className="block text-xs font-medium text-[#A8A29E] mb-1.5"
                      >
                        Segunda metade
                      </label>
                      <select
                        id="secondary-flavor-select"
                        value={secondaryId}
                        onChange={(e) => setSecondaryId(e.target.value)}
                        className="h-11 w-full rounded-lg border border-white/15 bg-[#171614] px-3 text-sm font-medium text-[#F7F5F0] focus:border-[#F59E0B] focus:outline-none"
                      >
                        {pizzaCatalog.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — {formatBRL(calculatePizzaBaseForSize(p.basePrice, sizeId))}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Size */}
              <div>
                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#F7F5F0]">
                  2. Tamanho
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {PIZZA_SIZES.map((size) => {
                    const selected = sizeId === size.id;
                    const basePrice = Math.max(
                      calculatePizzaBaseForSize(primaryPizza.basePrice, size.id),
                      secondaryPizza ? calculatePizzaBaseForSize(secondaryPizza.basePrice, size.id) : 0
                    );
                    return (
                      <button
                        key={size.id}
                        type="button"
                        onClick={() => setSizeId(size.id)}
                        className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[#DC2626] bg-[#DC2626]/15 ring-1 ring-[#DC2626]'
                            : 'border-white/12 bg-[#171614] hover:border-white/30'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-sm font-semibold text-[#F7F5F0]">{size.label}</span>
                          <span className="text-xs font-bold text-[#F59E0B] tabular-nums">
                            {formatBRL(basePrice)}
                          </span>
                        </div>
                        <span className="mt-1 text-xs text-[#A8A29E]">
                          {size.diameter} · {size.slices} fatias
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Stuffed Crust */}
              <div>
                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#F7F5F0]">
                  3. Borda da massa
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {CRUST_OPTIONS.map((crust) => {
                    const selected = crustId === crust.id;
                    return (
                      <button
                        key={crust.id}
                        type="button"
                        onClick={() => setCrustId(crust.id)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[#DC2626] bg-[#DC2626]/15 ring-1 ring-[#DC2626]'
                            : 'border-white/12 bg-[#171614] hover:border-white/30'
                        }`}
                      >
                        <span className="text-sm font-medium text-[#F7F5F0]">{crust.label}</span>
                        <span className="text-xs font-semibold text-[#F59E0B] tabular-nums">
                          {crust.price === 0 ? 'Inclusa' : `+ ${formatBRL(crust.price)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Extras */}
              <div>
                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#F7F5F0]">
                  4. Adicionais <span className="text-xs font-normal font-sans text-[#A8A29E]">(opcional)</span>
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {EXTRA_OPTIONS.map((extra) => {
                    const checked = extraIds.includes(extra.id);
                    return (
                      <button
                        key={extra.id}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleExtra(extra.id)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all cursor-pointer ${
                          checked
                            ? 'border-[#F59E0B] bg-[#F59E0B] text-[#141413]'
                            : 'border-white/12 bg-[#171614] text-[#F7F5F0] hover:border-white/30'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-sm font-medium">
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded border ${
                              checked
                                ? 'border-[#141413] bg-[#141413] text-[#F59E0B]'
                                : 'border-white/30'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                          </span>
                          {extra.label}
                        </span>
                        <span
                          className={`text-xs font-semibold tabular-nums ${
                            checked ? 'text-[#141413]' : 'text-[#A8A29E]'
                          }`}
                        >
                          + {formatBRL(extra.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Notes */}
              <div>
                <label
                  htmlFor="pizza-notes"
                  className="block font-display text-lg font-bold uppercase tracking-wide text-[#F7F5F0]"
                >
                  5. Observações para o pizzaiolo{' '}
                  <span className="text-xs font-normal font-sans text-[#A8A29E]">(opcional)</span>
                </label>
                <textarea
                  id="pizza-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex.: Sem cebola, massa mais assada, orégano à parte..."
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#171614] px-3.5 py-2.5 text-sm text-[#F7F5F0] placeholder:text-[#78756E] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-[#171614] px-5 py-4 sm:px-6">
              <div className="flex items-center rounded-lg border border-white/15 bg-[#0E0D0C]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                  className="flex h-10 w-10 items-center justify-center text-[#F7F5F0] hover:bg-white/5 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold text-[#F7F5F0] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Aumentar quantidade"
                  className="flex h-10 w-10 items-center justify-center text-[#F7F5F0] hover:bg-white/5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-3 rounded-lg bg-[#DC2626] px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-[#B91C1C] active:scale-[0.98] cursor-pointer"
              >
                <span>Adicionar à Sacola</span>
                <span className="tabular-nums font-bold">{formatBRL(totalLinePrice)}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function PizzaSplitPreview({
  primaryColor,
  secondaryColor,
  hasStuffedCrust,
}: {
  primaryColor: string;
  secondaryColor: string | null;
  hasStuffedCrust: boolean;
}) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0">
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="#E5D3B3"
        stroke={hasStuffedCrust ? '#F59E0B' : '#C2A87E'}
        strokeWidth={hasStuffedCrust ? '3' : '2'}
      />
      <path d="M32 7 A25 25 0 0 0 32 57 Z" fill={primaryColor} fillOpacity="0.9" />
      <path
        d="M32 7 A25 25 0 0 1 32 57 Z"
        fill={secondaryColor ?? primaryColor}
        fillOpacity="0.9"
      />
      <line x1="32" y1="7" x2="32" y2="57" stroke="#F8F7F4" strokeWidth="1.2" strokeOpacity="0.7" />
      <line x1="7" y1="32" x2="57" y2="32" stroke="#F8F7F4" strokeWidth="1" strokeOpacity="0.45" />
      <circle cx="22" cy="24" r="3" fill="#FFFDF7" fillOpacity="0.9" />
      <circle cx="20" cy="40" r="2.5" fill="#FFFDF7" fillOpacity="0.9" />
      <circle cx="42" cy="23" r="2.5" fill="#FFFDF7" fillOpacity="0.9" />
      <circle cx="43" cy="39" r="3" fill="#FFFDF7" fillOpacity="0.9" />
    </svg>
  );
}
