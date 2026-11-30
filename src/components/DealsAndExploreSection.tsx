import { ArrowRight, Plus } from 'lucide-react';
import { MENU_ITEMS } from '../data/menuData';
import { MenuCategory, MenuItem } from '../types/menu';
import { formatBRL } from '../utils/orderLogic';

interface DealsAndExploreSectionProps {
  onQuickAddItem: (item: MenuItem) => void;
  onSelectCategory: (category: MenuCategory) => void;
}

const EXPLORE_CATEGORIES: {
  id: MenuCategory;
  title: string;
  subtitle: string;
  image?: string;
  accent: string;
}[] = [
  {
    id: 'combos',
    title: 'Combos',
    subtitle: 'Economia no pedido',
    image: '/src/assets/images/combo_pizza_guarana_1796067804328.jpg',
    accent: '#D97706',
  },
  {
    id: 'classicas',
    title: 'Clássicas',
    subtitle: 'Tradição da casa',
    image: '/src/assets/images/pizza_margherita_1796065997570.jpg',
    accent: '#DC2626',
  },
  {
    id: 'especiais',
    title: 'Especiais',
    subtitle: 'Receitas selecionadas',
    image: '/src/assets/images/pizza_parma_rucula_1796065999036.jpg',
    accent: '#B91C1C',
  },
  {
    id: 'esfihas',
    title: 'Esfihas',
    subtitle: 'Abertas & douradas',
    image: '/src/assets/images/esfihas_abertas_forno_1796067802090.jpg',
    accent: '#15803D',
  },
  {
    id: 'doces_bebidas',
    title: 'Doces & Bebidas',
    subtitle: 'Sobremesas e guaraná',
    image: '/src/assets/images/pizza_doce_chocolate_1796067804084.jpg',
    accent: '#92400E',
  },
];

export function DealsAndExploreSection({
  onQuickAddItem,
  onSelectCategory,
}: DealsAndExploreSectionProps) {
  const comboItems = MENU_ITEMS.filter((i) => i.category === 'combos');

  const handleJumpToCategory = (cat: MenuCategory) => {
    onSelectCategory(cat);
    const el = document.getElementById('cardapio');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="combos" className="border-t border-white/10 bg-[#141311] py-14 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Combos Showcase Band (Reference-inspired "Super Saver Deals") */}
        <div className="rounded-2xl border border-white/10 bg-[#1A1815] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#F59E0B]">
                Combos Especiais
              </p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F7F5F0]">
                Mais sabor, melhor custo-benefício
              </h2>
            </div>

            <button
              type="button"
              onClick={() => handleJumpToCategory('combos')}
              className="inline-flex items-center gap-2 self-start rounded-lg bg-[#DC2626] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C] cursor-pointer md:self-auto"
            >
              <span>Ver todas as promoções</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {comboItems.map((combo) => (
              <div
                key={combo.id}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#121110] transition-colors hover:border-white/20"
              >
                {combo.image && (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1C1B19]">
                    <img
                      src={combo.image}
                      alt={combo.name}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05] ${combo.imageClassName ?? ''}`}
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#A8A29E]">
                      <span className="font-semibold text-[#F59E0B]">{combo.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{combo.prepNote}</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold tracking-wide text-[#F7F5F0]">
                      {combo.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#A8A29E]">
                      {combo.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div>
                      <span className="block text-[11px] text-[#A8A29E]">Por apenas</span>
                      <span className="text-lg font-bold text-[#F59E0B] tabular-nums">
                        {formatBRL(combo.basePrice)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onQuickAddItem(combo)}
                      aria-label={`Pedir ${combo.name}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-3.5 py-2 text-xs font-bold text-[#141413] transition-colors hover:bg-[#D97706] active:scale-[0.98] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pedir Combo</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Circular Category Strip (Reference-inspired "Explore Our Menu") */}
        <div>
          <div className="flex items-end justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#DC2626]">
                Navegação Rápida
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#F7F5F0]">
                Explore por categoria
              </h2>
            </div>
            <a
              href="#cardapio"
              className="text-xs font-semibold text-[#F59E0B] hover:underline whitespace-nowrap"
            >
              Ver cardápio inteiro →
            </a>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {EXPLORE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleJumpToCategory(cat.id)}
                className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B]"
              >
                <div className="relative h-28 w-28 overflow-hidden rounded-full border-2 border-white/15 bg-[#1C1A17] p-1 transition-all duration-200 group-hover:border-[#F59E0B] group-hover:-translate-y-1">
                  {cat.image && (
                    <img
                      src={cat.image}
                      alt={cat.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full rounded-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <span className="mt-3 font-display text-lg font-bold tracking-wide uppercase text-[#F7F5F0] group-hover:text-[#F59E0B] transition-colors">
                  {cat.title}
                </span>
                <span className="text-xs text-[#A8A29E]">{cat.subtitle}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
