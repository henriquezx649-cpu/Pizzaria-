import { Award, Flame, HeartHandshake, ShieldCheck } from 'lucide-react';

const WHY_CHOOSE_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Higiene & Padrão',
    desc: 'Ingredientes selecionados diariamente e cozinha com controle rigoroso.',
  },
  {
    icon: Flame,
    title: 'Sempre Quentinha',
    desc: 'Assamento em Fornos Paulista e transporte em bolsa térmica dedicada.',
  },
  {
    icon: Award,
    title: 'Recheio de Verdade',
    desc: 'Equilíbrio generoso do centro à borda, sem economizar na cobertura.',
  },
  {
    icon: HeartHandshake,
    title: 'Delivery & Eventos',
    desc: 'Atendimento ágil em Capão Bonito e estrutura para festas e confraternizações.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Melhor pizza que já comi aqui em Capão Bonito! Pedi a de Frango com Requeijão e chegou quentinha, massa macia e muito bem recheada.',
    author: 'Douglas Lopes',
    role: 'Cliente frequente · Centro',
  },
  {
    quote:
      'O atendimento faz jus ao nome: pedido fácil, entrega super rápida e a esfiha aberta sai do forno perfeita.',
    author: 'Mariana Ferreira',
    role: 'Cliente · Vila Aparecida',
  },
  {
    quote:
      'Contratamos a Pizzaria Que Atendimento para o aniversário da família e foi elogio do começo ao fim. Organização impecável.',
    author: 'Lucas Andrade',
    role: 'Evento residencial · Capão Bonito',
  },
];

export function CraftSection() {
  return (
    <section id="oficio" className="border-t border-white/10 bg-[#0E0D0C] py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-14">
        {/* 2-Column About Us + Why Choose Us (Reference-inspired structure) */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left: About Us Image + Story */}
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#171614] lg:col-span-6">
            <div className="grid h-full grid-cols-1 sm:grid-cols-12">
              <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-7">
                <div>
                  <p className="text-xs font-semibold tracking-wider uppercase text-[#DC2626]">
                    Sobre Nós
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[#F7F5F0] text-balance">
                    Feita com paixão, entregue com capricho.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#A8A29E]">
                    Na Pizzaria Que Atendimento, cada disco e esfiha aberta é montado na
                    hora em Capão Bonito/SP. Unimos agilidade no delivery com o cuidado
                    artesanal que fideliza famílias inteiras.
                  </p>
                </div>

                <div className="mt-6">
                  <a
                    href="https://wa.me/5515998486417?text=Ol%C3%A1%20Pizzaria%20Que%20Atendimento!%20Gostaria%20de%20fazer%20um%20or%C3%A7amento%20para%20eventos."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-lg border border-white/15 bg-[#0E0D0C] px-4 py-2.5 text-xs font-semibold text-[#F7F5F0] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap shrink-0"
                  >
                    Eventos · (15) 99848-6417
                  </a>
                </div>
              </div>

              <div className="relative min-h-[220px] sm:col-span-5">
                <img
                  src="/src/assets/images/craft_dough_fermentation_1796066000404.jpg"
                  alt="Pizzaiolo abrindo massa fresca na cozinha da Pizzaria Que Atendimento"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Right: Why Choose Us 2x2 Grid */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#171614] p-6 sm:p-7 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#F59E0B]">
                Por que nos escolher
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold uppercase tracking-tight text-[#F7F5F0]">
                Compromisso do forno à sua porta
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {WHY_CHOOSE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/8 bg-[#11100F] p-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
                      <h3 className="font-display text-base font-bold uppercase tracking-wide text-[#F7F5F0]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A8A29E]">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Attributable Local Testimonials */}
        <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-10 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.author}
              className="flex flex-col justify-between gap-4 rounded-xl border border-white/8 bg-[#151412] p-5"
            >
              <blockquote className="text-sm leading-relaxed text-[#D6D3CD]">
                “{item.quote}”
              </blockquote>
              <figcaption className="border-t border-white/10 pt-3">
                <p className="text-xs font-semibold text-[#F7F5F0]">{item.author}</p>
                <p className="text-xs text-[#A8A29E]">{item.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
