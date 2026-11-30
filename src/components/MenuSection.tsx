import { Flame, Leaf, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { CATEGORY_TABS, MENU_ITEMS } from '../data/menuData';
import { MenuCategory, MenuItem } from '../types/menu';
import { formatBRL } from '../utils/orderLogic';
import { MenuCardVisual } from './MenuCardVisual';

interface MenuSectionProps {
  selectedCategory: 'todas' | MenuCategory;
  onSelectCategory: (cat: 'todas' | MenuCategory) => void;
  onCustomizePizza: (item: MenuItem, initialHalfAndHalf?: boolean) => void;
  onQuickAddItem: (item: MenuItem) => void;
  onOpenHalfAndHalf: () => void;
}

export function MenuSection({
  selectedCategory,
  onSelectCategory,
  onCustomizePizza,
  onQuickAddItem,
  onOpenHalfAndHalf,
}: MenuSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyVegetarian, setOnlyVegetarian] = useState(false);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (selectedCategory !== 'todas' && item.category !== selectedCategory) return false;
      if (onlyVegetarian && !item.isVegetarian) return false;
      if (query) {
        const haystack = `${item.name} ${item.description} ${item.categoryLabel}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [selectedCategory, searchQuery, onlyVegetarian]);

  return (
    <section id="cardapio" className="bg-[#0E0D0C] py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#F59E0B] uppercase">
              Cardápio Completo
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[#F7F5F0] sm:text-4xl text-balance">
              Pizzas populares, esfihas e combos
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenHalfAndHalf}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-2.5 text-sm font-semibold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#141413] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
          >
            <Flame className="h-4 w-4" aria-hidden="true" />
            <span>Montar Meio a Meio (2 Sabores)</span>
          </button>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Categorias do cardápio"
            className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#171614] p-1 border border-white/10"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onSelectCategory(tab.id)}
                  className={`relative rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#DC2626] ${
                    active ? 'text-[#141413]' : 'text-[#A8A29E] hover:text-[#F7F5F0]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeMenuCategory"
                      transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                      className="absolute inset-0 rounded-md bg-[#F7F5F0]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <label htmlFor="menu-search" className="sr-only">
                Buscar sabor ou ingrediente
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A29E]"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar sabor ou ingrediente..."
                className="h-10 w-full rounded-lg border border-white/15 bg-[#171614] pl-9 pr-9 text-sm text-[#F7F5F0] placeholder:text-[#78756E] focus:border-[#F59E0B] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#A8A29E] hover:text-[#F7F5F0] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              aria-pressed={onlyVegetarian}
              onClick={() => setOnlyVegetarian((prev) => !prev)}
              className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyVegetarian
                  ? 'border-[#22C55E]/50 bg-[#22C55E]/15 text-[#4ADE80]'
                  : 'border-white/15 bg-[#171614] text-[#D6D3CD] hover:border-white/30'
              }`}
            >
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Vegetarianas</span>
            </button>
          </div>
        </div>

        {/* Menu Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-[#171614] px-6 py-14 text-center">
            <p className="font-display text-xl font-bold uppercase text-[#F7F5F0]">
              Nenhum item encontrado para essa busca
            </p>
            <p className="mt-1.5 text-sm text-[#A8A29E]">
              Limpe os filtros para visualizar todas as pizzas, esfihas e combos.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('todas');
                setSearchQuery('');
                setOnlyVegetarian(false);
              }}
              className="mt-5 inline-flex items-center rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors cursor-pointer"
            >
              Mostrar todo o cardápio
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#171614] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-white/20"
              >
                <MenuCardVisual item={item} />

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#A8A29E]">
                      <span className="font-medium text-[#D6D3CD]">{item.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.prepNote}</span>
                      {item.highlightNote && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#F59E0B]">
                            {item.highlightNote}
                          </span>
                        </>
                      )}
                      {item.isVegetarian && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#4ADE80]">Vegetariana</span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-bold tracking-wide uppercase leading-tight text-[#F7F5F0]">
                      {item.name}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#A8A29E]">
                      {item.description}
                    </p>
                  </div>

                  {/* Price & Actions Footer */}
                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div>
                      <span className="block text-[11px] text-[#A8A29E]">
                        {item.isPizza ? 'Grande (35 cm · 8 fatias)' : 'Preço unitário'}
                      </span>
                      <span className="text-lg font-bold text-[#F59E0B] tabular-nums">
                        {formatBRL(item.basePrice)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.isPizza ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onCustomizePizza(item, false)}
                            aria-label={`Personalizar ${item.name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0E0D0C] px-3 py-2 text-xs font-semibold text-[#F7F5F0] transition-colors hover:border-white/35 hover:bg-[#22201D] whitespace-nowrap cursor-pointer"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Personalizar</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onQuickAddItem(item)}
                            aria-label={`Adicionar ${item.name} à sacola`}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#DC2626] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Adicionar</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onQuickAddItem(item)}
                          aria-label={`Adicionar ${item.name} à sacola`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#141413] transition-colors hover:bg-[#D97706] active:scale-[0.98] whitespace-nowrap cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Adicionar</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
