import { ArrowRight, Clock, CreditCard, Flame, ShieldCheck, Truck, UtensilsCrossed } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { MouseEvent } from 'react';

interface HeroProps {
  onOpenHalfAndHalf: () => void;
}

const TRUST_FEATURES = [
  {
    icon: UtensilsCrossed,
    title: 'Ingredientes Frescos',
    subtitle: 'Massa aberta na hora',
  },
  {
    icon: Flame,
    title: 'Fornos Paulista',
    subtitle: 'Assamento uniforme e crocante',
  },
  {
    icon: Truck,
    title: 'Entrega Rápida',
    subtitle: '30–40 min em Capão Bonito',
  },
  {
    icon: ShieldCheck,
    title: 'Meio a Meio Fácil',
    subtitle: 'Combine 2 sabores na hora',
  },
  {
    icon: CreditCard,
    title: 'Pagamento Seguro',
    subtitle: 'Pix, Cartão ou Dinheiro',
  },
];

const STEAM_WISPS = [
  { left: '48%', delay: 0, duration: 5.5, driftX: 14 },
  { left: '60%', delay: 1.8, duration: 6.4, driftX: -12 },
  { left: '36%', delay: 3.1, duration: 6.0, driftX: 10 },
];

const OVEN_EMBERS = [
  { left: '24%', top: '42%', delay: 0.2, duration: 3.4 },
  { left: '29%', top: '38%', delay: 1.1, duration: 4.1 },
  { left: '33%', top: '44%', delay: 2.0, duration: 3.8 },
  { left: '54%', top: '52%', delay: 0.7, duration: 4.5 },
  { left: '63%', top: '47%', delay: 1.7, duration: 4.0 },
];

export function Hero({ onOpenHalfAndHalf }: HeroProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-2.5, 2.5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [2, -2]);
  const parallaxX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const parallaxY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const bgParallaxX = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const bgParallaxY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      id="top"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden border-b border-white/10 bg-[#0E0D0C]"
    >
      {/* Realistic Animated Backdrop Behind "Pizza feita pra você." */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div style={{ x: bgParallaxX, y: bgParallaxY }} className="absolute -inset-4">
          <motion.img
            src="/src/assets/images/hero_editorial_backdrop_1796068067313.jpg"
            alt=""
            referrerPolicy="no-referrer"
            animate={{
              scale: [1.04, 1.12, 1.04],
              x: [0, -14, 6, 0],
              y: [0, -8, 4, 0],
            }}
            transition={{
              duration: 22,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="h-full w-full object-cover object-left opacity-70 will-change-transform"
          />
        </motion.div>

        {/* Subtle pulsing oven ember warmth behind the headline */}
        <motion.div
          animate={{ opacity: [0.16, 0.34, 0.18, 0.36, 0.16] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[4%] top-[16%] h-72 w-72 rounded-full bg-radial from-[#F59E0B]/40 via-[#DC2626]/18 to-transparent blur-xl"
        />

        {/* Directional dark scrims preserving high typography legibility while keeping backdrop clear */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E0D0C]/55 via-[#0E0D0C]/42 to-[#0E0D0C]/88" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E0D0C]/50 via-transparent to-[#0E0D0C]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-10 pb-10 sm:px-6 lg:px-8 lg:pt-14 lg:pb-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Editorial Column */}
          <div className="relative z-10 lg:col-span-5">
            <p className="font-display text-lg italic font-semibold tracking-wide text-[#F59E0B] drop-shadow-sm">
              Quentinha. Recheada. Na hora.
            </p>

            <h1 className="mt-2 font-display text-[clamp(2.75rem,5.4vw,4.5rem)] font-extrabold leading-[0.95] tracking-tight uppercase text-[#F7F5F0] drop-shadow-[0_4px_20px_rgba(0,0,0,0.92)] text-balance">
              Pizza{' '}
              <span className="block text-[#EF4444]">feita pra você.</span>
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-[#E7E2DA] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              A Pizzaria Que Atendimento entrega em toda Capão Bonito/SP pizzas bem
              recheadas, esfihas abertas e o combo campeão de Frango c/ Requeijão + Guaraná 1L.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#cardapio"
                className="inline-flex items-center gap-2.5 rounded-lg bg-[#DC2626] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-all duration-150 hover:bg-[#B91C1C] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
              >
                <span>Pedir Agora</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenHalfAndHalf}
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#171614]/90 px-5 py-3.5 text-sm font-semibold text-[#F7F5F0] transition-all duration-150 hover:border-[#F59E0B]/60 hover:bg-[#22201D] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
              >
                <Flame className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                <span>Montar Meio a Meio</span>
              </button>
            </div>

            <div className="mt-8 flex items-center gap-2.5 text-xs text-[#D6D3CD]">
              <Clock className="h-4 w-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
              <span>Entrega em 30–40 min · Terça a Domingo das 18h às 23h30</span>
            </div>
          </div>

          {/* Right Realistic Animated Pizza Cover */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{ perspective: 1200 }}
            className="relative lg:col-span-7"
          >
            <motion.div
              style={{ rotateX, rotateY }}
              className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#171614] ring-1 ring-white/12 shadow-2xl"
            >
              {/* Continuous realistic camera drift + pointer parallax layer */}
              <motion.div
                style={{ x: parallaxX, y: parallaxY }}
                className="absolute inset-0"
              >
                <motion.img
                  src="/src/assets/images/hero_cheese_pull_cover_1796067801353.jpg"
                  alt="Fatia de pizza artesanal sendo erguida com queijo derretido saindo do forno à lenha"
                  referrerPolicy="no-referrer"
                  animate={{
                    scale: [1.05, 1.11, 1.05],
                    x: [0, -10, 4, 0],
                    y: [0, -6, 3, 0],
                  }}
                  transition={{
                    duration: 18,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="h-full w-full object-cover will-change-transform"
                />
              </motion.div>

              {/* Realistic pulsing brick-oven firelight radiance */}
              <motion.div
                aria-hidden="true"
                animate={{ opacity: [0.14, 0.32, 0.18, 0.36, 0.14] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute left-[12%] top-[12%] h-[42%] w-[32%] rounded-full bg-radial from-[#F59E0B]/45 via-[#DC2626]/20 to-transparent blur-xl"
              />

              {/* Rising organic steam wisps above hot cheese-pull slice */}
              {STEAM_WISPS.map((wisp, idx) => (
                <motion.div
                  key={idx}
                  aria-hidden="true"
                  style={{ left: wisp.left, top: '34%' }}
                  animate={{
                    y: [22, -56],
                    x: [0, wisp.driftX, -wisp.driftX * 0.4],
                    opacity: [0, 0.22, 0.12, 0],
                    scale: [0.85, 1.35],
                  }}
                  transition={{
                    duration: wisp.duration,
                    delay: wisp.delay,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="pointer-events-none absolute h-24 w-16 rounded-full bg-white/20 blur-xl"
                />
              ))}

              {/* Subtle warm oven ember sparks */}
              {OVEN_EMBERS.map((ember, idx) => (
                <motion.span
                  key={idx}
                  aria-hidden="true"
                  style={{ left: ember.left, top: ember.top }}
                  animate={{
                    y: [0, -48],
                    x: [0, idx % 2 === 0 ? 10 : -8],
                    opacity: [0, 0.85, 0],
                    scale: [0.6, 1, 0.4],
                  }}
                  transition={{
                    duration: ember.duration,
                    delay: ember.delay,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="pointer-events-none absolute h-1 w-1 rounded-full bg-[#FBBF24] shadow-[0_0_6px_#F59E0B]"
                />
              ))}

              {/* Measured atmospheric scrim blending into obsidian backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0D0C]/95 via-[#0E0D0C]/45 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
                <div>
                  <p className="text-xs font-medium text-[#F59E0B]">
                    Oferta destaque · Capão Bonito/SP
                  </p>
                  <p className="mt-0.5 font-display text-xl sm:text-2xl font-bold tracking-wide uppercase text-white">
                    Frango c/ Requeijão + Guaraná 1L · R$ 54,90
                  </p>
                </div>
                <a
                  href="#combos"
                  className="rounded-lg bg-[#171614]/85 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#DC2626] hover:border-[#DC2626] transition-colors whitespace-nowrap"
                >
                  Ver Combos
                </a>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* 5-Column Trust & Craft Strip (Reference-inspired, hairline minimalist) */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 sm:grid-cols-3 lg:grid-cols-5">
          {TRUST_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#171614] text-[#DC2626]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#F7F5F0]">
                    {feat.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#A8A29E]">{feat.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
