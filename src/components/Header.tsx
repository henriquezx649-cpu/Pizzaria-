import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { formatBRL } from '../utils/orderLogic';

interface HeaderProps {
  cartCount: number;
  cartTotal: number;
  hasActiveOrder: boolean;
  onOpenCart: () => void;
  onOpenHalfAndHalf: () => void;
  onOpenOrderTracker: () => void;
}

export function Header({
  cartCount,
  cartTotal,
  hasActiveOrder,
  onOpenCart,
  onOpenHalfAndHalf,
  onOpenOrderTracker,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0E0D0C]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-bold tracking-wide uppercase text-[#F7F5F0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DC2626]"
        >
          Que Atendimento
        </a>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#A8A29E]"
        >
          <a
            href="#cardapio"
            className="hover:text-[#F7F5F0] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#DC2626]"
          >
            Cardápio
          </a>
          <a
            href="#combos"
            className="hover:text-[#F7F5F0] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#DC2626]"
          >
            Combos
          </a>
          <button
            type="button"
            onClick={onOpenHalfAndHalf}
            className="hover:text-[#F7F5F0] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#DC2626] cursor-pointer"
          >
            Meio a Meio
          </button>
          <a
            href="#oficio"
            className="hover:text-[#F7F5F0] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#DC2626]"
          >
            Sobre Nós
          </a>
          <button
            type="button"
            onClick={onOpenOrderTracker}
            className="hover:text-[#F7F5F0] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#DC2626] cursor-pointer"
          >
            {hasActiveOrder ? 'Acompanhar Pedido' : 'Meu Pedido'}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir sacola de pedidos (${cartCount} ${cartCount === 1 ? 'item' : 'itens'})`}
            className="inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#B91C1C] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Sacola</span>
            {cartCount > 0 && (
              <span className="tabular-nums text-xs text-white/90">
                ({cartCount}) · {formatBRL(cartTotal)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-[#F7F5F0] hover:bg-white/5 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            aria-label="Navegação móvel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-white/10 bg-[#141311] px-4 py-4 space-y-1"
          >
            <a
              href="#cardapio"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#F7F5F0] hover:bg-white/5"
            >
              Cardápio
            </a>
            <a
              href="#combos"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#F7F5F0] hover:bg-white/5"
            >
              Combos Promocionais
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenHalfAndHalf();
              }}
              className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-[#F7F5F0] hover:bg-white/5 cursor-pointer"
            >
              Montar Meio a Meio
            </button>
            <a
              href="#oficio"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#F7F5F0] hover:bg-white/5"
            >
              Sobre Nós
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenOrderTracker();
              }}
              className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-[#F7F5F0] hover:bg-white/5 cursor-pointer"
            >
              {hasActiveOrder ? 'Acompanhar Pedido' : 'Meu Pedido'}
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
