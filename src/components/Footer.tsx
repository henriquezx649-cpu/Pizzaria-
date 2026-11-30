import { FormEvent, useState } from 'react';
import { MenuCategory } from '../types/menu';

interface FooterProps {
  onOpenHalfAndHalf: () => void;
  onOpenOrderTracker: () => void;
  onSelectCategory: (cat: 'todas' | MenuCategory) => void;
}

export function Footer({
  onOpenHalfAndHalf,
  onOpenOrderTracker,
  onSelectCategory,
}: FooterProps) {
  const [contactInput, setContactInput] = useState('');
  const [couponUnlocked, setCouponUnlocked] = useState(false);

  const handlePromoSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactInput.trim()) return;
    setCouponUnlocked(true);
    setContactInput('');
  };

  const jumpTo = (cat: 'todas' | MenuCategory) => {
    onSelectCategory(cat);
    document.getElementById('cardapio')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-white/10 bg-[#080707] text-[#F7F5F0]">
      {/* VIP Promo Bar (Reference-inspired "Stay Updated") */}
      <div className="border-b border-white/10 bg-[#121110]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-7 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-[#F7F5F0]">
              Receba ofertas da semana
            </h3>
            <p className="text-xs text-[#A8A29E]">
              Cadastre seu e-mail ou WhatsApp e libere agora o cupom de 10% de desconto na sacola.
            </p>
          </div>

          {couponUnlocked ? (
            <div
              role="status"
              className="rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/10 px-4 py-2.5 text-xs font-semibold text-[#4ADE80]"
            >
              Cadastro confirmado! Use o cupom <strong className="text-white">QUE10</strong> na sua sacola.
            </div>
          ) : (
            <form onSubmit={handlePromoSubmit} className="flex w-full max-w-md gap-2">
              <label htmlFor="vip-promo-input" className="sr-only">
                Seu e-mail ou WhatsApp
              </label>
              <input
                id="vip-promo-input"
                type="text"
                required
                value={contactInput}
                onChange={(e) => setContactInput(e.target.value)}
                placeholder="Seu e-mail ou WhatsApp..."
                className="h-10 flex-1 rounded-lg border border-white/15 bg-[#0E0D0C] px-3.5 text-sm text-[#F7F5F0] placeholder:text-[#78756E] focus:border-[#F59E0B] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#F59E0B] px-5 text-xs font-bold uppercase tracking-wide text-[#141413] hover:bg-[#D97706] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Quero Cupom
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Multi-Column Footer */}
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-bold uppercase tracking-wide text-[#F7F5F0]">
              Que Atendimento
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#A8A29E]">
              Pizzaria Delivery &amp; Eventos em Capão Bonito/SP. Pizzas grandes, brotos,
              esfihas abertas e combos assados na hora.
            </p>
          </div>

          <div className="space-y-2 text-xs text-[#A8A29E]">
            <p className="font-semibold uppercase tracking-wider text-[#F59E0B]">Cardápio</p>
            <div className="flex flex-col items-start gap-1.5">
              <button type="button" onClick={() => jumpTo('combos')} className="hover:text-white cursor-pointer">
                Promoções &amp; Combos
              </button>
              <button type="button" onClick={() => jumpTo('classicas')} className="hover:text-white cursor-pointer">
                Pizzas Clássicas
              </button>
              <button type="button" onClick={() => jumpTo('especiais')} className="hover:text-white cursor-pointer">
                Pizzas Especiais
              </button>
              <button type="button" onClick={() => jumpTo('esfihas')} className="hover:text-white cursor-pointer">
                Esfihas Abertas
              </button>
              <button type="button" onClick={() => jumpTo('doces_bebidas')} className="hover:text-white cursor-pointer">
                Doces &amp; Bebidas
              </button>
            </div>
          </div>

          <div className="space-y-2 text-xs text-[#A8A29E]">
            <p className="font-semibold uppercase tracking-wider text-[#F59E0B]">Pedidos</p>
            <div className="flex flex-col items-start gap-1.5">
              <button
                type="button"
                onClick={onOpenHalfAndHalf}
                className="hover:text-white cursor-pointer"
              >
                Montar Pizza Meio a Meio
              </button>
              <button
                type="button"
                onClick={onOpenOrderTracker}
                className="hover:text-white cursor-pointer"
              >
                Acompanhar Meu Pedido
              </button>
              <a href="#oficio" className="hover:text-white">
                Orçamento para Eventos
              </a>
            </div>
          </div>

          <div className="space-y-2 text-xs text-[#A8A29E]">
            <p className="font-semibold uppercase tracking-wider text-[#F59E0B]">
              Atendimento
            </p>
            <p>Capão Bonito — SP</p>
            <p>Terça a Domingo · 18h00 às 23h30</p>
            <p>
              WhatsApp:{' '}
              <a
                href="https://wa.me/5515998486417"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#F7F5F0] hover:text-[#F59E0B]"
              >
                (15) 99848-6417
              </a>
            </p>
            <p className="pt-1 text-[11px] text-[#78756E]">
              Aceitamos: Pix · Visa · Mastercard · Dinheiro
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#78756E] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Pizzaria Que Atendimento Delivery. Capão Bonito/SP.
          </p>
          <p>Cupons disponíveis: QUE10 · FRETEGRATIS</p>
        </div>
      </div>
    </footer>
  );
}
