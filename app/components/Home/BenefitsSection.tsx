import { 
  Building2, 
  Truck, 
  Boxes,
  GanttChartSquare,
  Globe2,
  Factory,
  LucideIcon
} from "lucide-react";
import { ScrollAnimator, StaggeredContainer } from '~/components/Reusables/ScrollAnimator';

interface BenefitTile {
  title: string;
  description: string;
  icon: LucideIcon;
  accent: "navy-dark" | "golden" | "navy";
  layout: string;
}

const tiles: BenefitTile[] = [
  {
    title: "Producción y Distribución de Alimentos",
    description: "Especializados en alimentos de primera calidad para las industrias Avícola, Ganadera y Láctea. Servicios integrales desde la producción animal/agrícola hasta la distribución.",
    icon: Factory,
    accent: "navy-dark",
    layout: "md:col-start-3 md:col-span-4 md:row-start-1 md:row-span-2"
  },
  {
    title: "Transferencia Tecnológica y Equipamiento",
    description: "Proporcionamos equipamiento tecnológico de punta y transferencias para los sectores industrial y energético.",
    icon: Building2,
    accent: "golden",
    layout: "md:col-start-1 md:col-span-2 md:row-start-1 md:row-span-2"
  },
  {
    title: "Suministro de Materias Primas",
    description: "Garantizamos el suministro de materias primas esenciales para sectores industriales y productivos.",
    icon: Boxes,
    accent: "navy",
    layout: "md:col-start-1 md:col-span-2 md:row-start-3 md:row-span-1"
  },
  {
    title: "De Cuba a Europa",
    description: "Empresa familiar fundada en Cuba (2008), ahora con alcance internacional. Importamos desde EE. UU./Panamá y exportamos a Europa.",
    icon: Globe2,
    accent: "navy",
    layout: "md:col-start-7 md:col-span-2 md:row-start-1 md:row-span-1"
  },
  {
    title: "Servicios de Distribución Autorizada",
    description: "Ofrecemos servicios integrales de distribución autorizada, incluyendo gestión de marca y logística de distribución directa.",
    icon: Truck,
    accent: "golden",
    layout: "md:col-start-7 md:col-span-2 md:row-start-2 md:row-span-2"
  },
  {
    title: "Desarrollo y Distribución",
    description: "Expandimos nuestro versátil portafolio mediante la distribución y desarrollo de productos dedicados al cuidado personal.",
    icon: GanttChartSquare,
    accent: "navy-dark",
    layout: "md:col-start-3 md:col-span-4 md:row-start-3 md:row-span-1"
  }
];

export function BenefitsSection() {
  return (
    <section className="py-4 sm:py-8">
      <div className="max-w-[1200px] mx-auto px-3 sm:px-5 lg:px-6">
        <ScrollAnimator type="slide-up" delay={100}>
          <div className="text-center mb-6 md:mb-8">
            <h2 className="section-heading" style={{
              color: 'var(--color-navy-dark)',
              textShadow: '0 2px 4px rgba(0,0,0,0.12)'
            }}>
              Nuestras Áreas de Especialización
            </h2>
            <p className="section-subheading" style={{
              color: 'var(--color-text-medium)',
              maxWidth: '42rem',
              margin: '0 auto'
            }}>
              Soluciones integrales en producción, tecnología y distribución desde 2008
            </p>
          </div>
        </ScrollAnimator>

        <StaggeredContainer 
          className="grid grid-cols-1 md:grid-cols-8 auto-rows-fr gap-3 md:gap-4 max-w-5xl mx-auto md:min-h-[450px] md:min-h-[500px]"
          threshold={0.05}
        >
          {tiles.map((tile, index) => (
            <BenefitTile key={tile.title} tile={tile} index={index} />
          ))}
        </StaggeredContainer>
      </div>
    </section>
  );
}

function BenefitTile({ tile, index }: { tile: BenefitTile; index: number }) {
  return (
    <ScrollAnimator
      type={index === 0 ? "fade-in" : "slide-up"} 
      delay={index * 100}
      duration={index === 0 ? "slow" : "normal"}
      className={`group relative overflow-hidden rounded-lg bg-gradient-to-r from-slate-800 to-slate-700
                ${tile.layout}
                ${index === 0 ? 'md:transform md:scale-102 md:z-10' : ''}
                transition-all duration-300
                shadow-[0_2px_6px_rgba(0,0,0,0.12)]
                hover:shadow-[0_4px_20px_rgba(0,0,0,0.25)]
                dark:shadow-[0_2px_10px_rgba(0,0,0,0.3)]
                hover:translate-y-[-3px]
                border border-[rgba(255,255,255,0.06)]
                ${index === 5 ? 'hover:translate-y-[-2px]' : ''}
                min-h-[120px] md:min-h-0`}
    >
      <div className="relative z-10 h-full p-3.5 md:p-4 lg:p-5 flex flex-col justify-start">
        <div className="flex items-start gap-2 md:gap-2.5 lg:gap-3">
          <div className={`flex-shrink-0 inline-flex items-center justify-center rounded-md w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10
                         ${tile.accent === 'golden' 
                           ? 'bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] shadow-[0_2px_4px_rgba(201,157,75,0.3)]'
                           : tile.accent === 'navy'
                           ? 'bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] shadow-[0_2px_4px_rgba(20,54,86,0.3)]'
                           : 'bg-gradient-to-b from-[#143656] to-[#092036] shadow-[0_2px_4px_rgba(9,32,54,0.3)]'}
                         group-hover:shadow-[0_3px_8px_rgba(0,0,0,0.35)]
                         transition-all duration-300 transform group-hover:scale-110`}>
            <tile.icon 
              className={`text-white transition-transform duration-300
                        ${index === 0 ? 'h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6' : 'h-3.5 w-3.5 sm:h-4 sm:w-4 lg:h-5 lg:w-5'}`}
              strokeWidth={2.2}
            />
          </div>
          <h3 className={`font-semibold text-white leading-tight pt-1 md:pt-1.5
                        ${index === 0 ? 'text-sm sm:text-base lg:text-lg' : 'text-xs sm:text-sm lg:text-base'}`}>
            {tile.title}
          </h3>
        </div>
        <p className={`text-[rgba(255,255,255,0.7)] leading-relaxed mt-2 md:mt-2.5 lg:mt-3
                      ${index === 0 ? 'text-2xs sm:text-xs lg:text-sm' : 'text-3xs sm:text-2xs lg:text-xs'}
                      ${index === 0 || index === 3 ? 'line-clamp-3 md:line-clamp-4 lg:line-clamp-none' : 'line-clamp-2 md:line-clamp-3 lg:line-clamp-4'}`}>
          {tile.description}
        </p>
      </div>
      <div className={`absolute inset-0 z-0 
                      ${tile.accent === 'golden' 
                        ? 'bg-gradient-to-br from-[rgba(244,176,0,0.05)] via-transparent to-transparent'
                        : tile.accent === 'navy'
                        ? 'bg-gradient-to-br from-[rgba(20,54,86,0.2)] via-transparent to-transparent'
                        : 'bg-gradient-to-br from-[rgba(9,32,54,0.2)] via-transparent to-transparent'}
                      opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
      <div className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-b-lg transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100
                    ${tile.accent === 'golden' 
                      ? 'bg-[var(--color-golden)]'
                      : tile.accent === 'navy'
                      ? 'bg-[var(--color-navy)]'
                      : 'bg-[#143656]'}`} />
    </ScrollAnimator>
  );
}