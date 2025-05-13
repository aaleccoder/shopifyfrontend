import { useState, useEffect, useRef } from "react";
import { Link } from "@remix-run/react";
import { useTranslation } from 'react-i18next';

// Define the structure for slide data
interface Slide {
  id: number;
  imageUrl: string;
  altText: string;
  title?: string; // Optional title
  description?: string; // Optional description
  buttonText: string;
  buttonLink: string;
}

// Component to render text with letter-by-letter animation
const SplitText: React.FC<{
  text: string;
  className?: string;
  delay?: number;
  staggerDelay?: number;
  isActive?: boolean;
}> = ({ text, className = "", delay = 0, staggerDelay = 0.03, isActive = true }) => {
  if (!isActive) {
    // Para el estado no activo, renderizar simplemente
    return <span className={className}>{text}</span>;
  }

  let charAnimIndex = 0; // Usado para escalonar el retraso de la animación globalmente en todos los caracteres

  return (
    <span 
      className={`${className} inline-flex flex-wrap`} 
      aria-label={text} 
    > 
      {text.split(/\s+/) // Dividir por espacios en blanco
        .filter(segment => segment.length > 0) // Eliminar segmentos vacíos
        .map((word, wordIndex, wordArray) => {
          // Para cada palabra, crear un contenedor que no se rompa
          return (
            <span 
              key={`word-${wordIndex}`} 
              className="inline-block mr-[0.25em]" // Espacio entre palabras
              style={{ 
                marginRight: wordIndex === wordArray.length - 1 ? 0 : undefined // Eliminar margen en la última palabra
              }}
            >
              {word.split("").map((char, charInWordIndex) => {
                const currentGlobalCharIndex = charAnimIndex;
                charAnimIndex++; // Incrementar para cada caracter
                
                return (
                  <span
                    key={`char-${currentGlobalCharIndex}`}
                    className="inline-block opacity-0" 
                    style={{
                      animation: `textReveal 0.5s cubic-bezier(0.33, 1, 0.68, 1) ${delay + currentGlobalCharIndex * staggerDelay}s forwards`,
                    }}
                    aria-hidden="true" 
                  >
                    {char}
                  </span>
                );
              })}
            </span>
          );
        })}
    </span>
  );
};

// Array of slides - starting with the one provided
const getSlides = (t: any): Slide[] => [
  {
    id: 1,
    imageUrl: 'https://cdn.shopify.com/s/files/1/0752/2556/3380/files/carro_3.png?v=1746203084',
    altText: 'Promotional banner showing various products',
    title: t('heroSlider.title1'),
    description: t('heroSlider.description1'),
    buttonText: t('heroSlider.buttonText1'),
    buttonLink: '/collections/all',
  },
  {
    id: 2,
    imageUrl: 'https://cdn.shopify.com/s/files/1/0752/2556/3380/files/Ygurt.webp?v=1746201930',
    altText: 'Abstract golden pattern background',
    title: t('heroSlider.title2'),
    description: t('heroSlider.description2'),
    buttonText: t('heroSlider.buttonText2'),
    buttonLink: '/collections/all',
  },
];

export function HeroSlider() {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const AUTOPLAY_INTERVAL = 5000;
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const slides: Slide[] = [
    {
      id: 1,
      imageUrl: 'https://cdn.shopify.com/s/files/1/0752/2556/3380/files/carro_3.png?v=1746203084',
      altText: 'Promotional banner showing various products',
      title: t('heroSlider.title1'),
      description: t('heroSlider.description1'),
      buttonText: t('heroSlider.buttonText1'),
      buttonLink: '/collections/all',
    },
    {
      id: 2,
      imageUrl: 'https://cdn.shopify.com/s/files/1/0752/2556/3380/files/Ygurt.webp?v=1746201930',
      altText: 'Abstract golden pattern background',
      title: t('heroSlider.title2'),
      description: t('heroSlider.description2'),
      buttonText: t('heroSlider.buttonText2'),
      buttonLink: '/collections/all',
    },
  ];

  // Initialize component after initial render
  useEffect(() => {
    // Short delay to ensure DOM is ready
    const timer = setTimeout(() => {
      setIsInitialized(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  const goToPrevious = () => {
    if (isTransitioning || !isInitialized) return;
    setIsTransitioning(true);
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? slides.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
    setTimeout(() => setIsTransitioning(false), 1000);
  };

  const goToNext = () => {
    if (isTransitioning || !isInitialized) return;
    setIsTransitioning(true);
    const isLastSlide = currentIndex === slides.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
    setTimeout(() => setIsTransitioning(false), 1000);
  };

  const goToSlide = (slideIndex: number) => {
    if (isTransitioning || slideIndex === currentIndex || !isInitialized) return;
    setIsTransitioning(true);
    setCurrentIndex(slideIndex);
    setTimeout(() => setIsTransitioning(false), 1000);
  };

  // Autoplay effect
  useEffect(() => {
    // Don't autoplay if there's only one slide
    if (slides.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      if (!isTransitioning) goToNext();
    }, AUTOPLAY_INTERVAL);

    // Cleanup function to clear the interval when the component unmounts
    return () => clearInterval(timer);

  }, [slides.length, isTransitioning]); // Re-run if the number of slides or transition state changes

  // Reset animations when slide changes
  useEffect(() => {
    const slideElements = document.querySelectorAll('.slide-content');
    slideElements.forEach((slide) => {
      slide.classList.remove('animate-in');
    });
    
    // Add animation class after a brief delay
    setTimeout(() => {
      const currentSlide = slideElements[currentIndex];
      if (currentSlide) {
        currentSlide.classList.add('animate-in');
      }
    }, 50);
  }, [currentIndex]);

  // Hide controls if only one slide
  const showControls = slides.length > 1;

  return (
    <div 
      className="relative w-full h-[calc(100vh-var(--header-height))] overflow-hidden"
      role="region"
      aria-roledescription="carousel"
      aria-label={t('heroSlider.ariaLabels.carousel')}
    >
      {/* Animated Background */}
      <div
        className="absolute inset-0 transition-transform duration-1000 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        aria-live="polite"
      >
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            ref={(el) => (slideRefs.current[index] = el)}
            className="absolute top-0 left-0 w-full h-full"
            style={{
              backgroundImage: `url('${slide.imageUrl}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              transform: `translateX(${index * 100}%)`,
              opacity: currentIndex === index ? 1 : 0,
              transition: "opacity 800ms ease-in-out"
            }}
            aria-hidden={currentIndex !== index}
          />
        ))}
      </div>

      {/* Content Layer */}
      {slides.map((slide, index) => (
        <div
          key={`content-${slide.id}`}
          className={`absolute inset-0 z-10 ${currentIndex === index ? "opacity-100" : "opacity-0"}`}
          role="tabpanel"
          aria-hidden={currentIndex !== index}
          id={`slide-${index}`}
          tabIndex={currentIndex === index ? 0 : -1}
          style={{ transition: 'opacity 800ms ease-in-out' }}
        >
          {/* Gradient Overlay with enhanced depth */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-transparent transition-opacity duration-1000"
            aria-hidden="true"
          />

          <div className="relative h-full grid place-items-center container mx-auto px-6">
            <div className="flex flex-col items-start justify-center w-full md:max-w-xl lg:max-w-2xl space-y-4 md:space-y-6">
              {/* Title with 3D reveal animation and adjusted size */}
              {slide.title && (
                <div 
                  className={`overflow-hidden perspective-[1000px]
                             ${currentIndex === index ? "visible" : "invisible"}`}
                >
                  <h2 className="!text-5xl !md:text-6xl !lg:text-7xl font-bold !text-white tracking-tight leading-[0.95]
                               [text-shadow:0_2px_5px_rgba(0,0,0,0.35),0_10px_20px_rgba(0,0,0,0.15)]">
                    {currentIndex === index && (
                      <SplitText 
                        text={slide.title} 
                        delay={0.5} 
                        staggerDelay={0.03}
                        className="inline-block leading-normal"
                        isActive={currentIndex === index}
                      />
                    )}
                  </h2>
                </div>
              )}
              
              {/* Description with improved styling and readability */}
              {slide.description && (
                <div 
                  className={`relative transform-gpu transition-all duration-700 delay-[800ms]
                             ${currentIndex === index 
                               ? "opacity-100 translate-y-0" 
                               : "opacity-0 translate-y-8"}`}
                >
                  <div className="relative p-6 md:p-8 rounded-xl overflow-hidden text-justify">
                    {/* Background blur effect */}
                    <div className="absolute inset-0 bg-black/20 backdrop-blur-sm -z-10 rounded-xl"></div>
                    
                    {/* Light top inner border for skeuomorphic effect */}
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-white/5 via-white/20 to-white/5"></div>
                    
                    <p className="!text-base !md:text-lg !lg:text-xl !text-white !font-medium leading-relaxed whitespace-pre-line
                                [text-shadow:0_1px_3px_rgba(0,0,0,0.2)]">
                      {slide.description.split('\n').map((paragraph, i) => (
                        <span key={i} className="block mb-2 last:mb-0">{paragraph.trim()}</span>
                      ))}
                    </p>
                  </div>
                </div>
              )}

              {/* Button with adjusted positioning */}
              {/* Desktop: Button in content flow */}
              <div 
                className={
                  `relative transition-all duration-700 delay-[1000ms] transform-gpu 
                  hidden md:block
                  ${currentIndex === index 
                    ? "opacity-100 translate-y-0" 
                    : "opacity-0 translate-y-8"}`
                }
              >
                <Link
                  to={slide.buttonLink}
                  className="group relative inline-flex items-center rounded-full
                           bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] 
                           !text-slate-900 px-10 py-5 !text-xl !font-bold overflow-hidden
                           shadow-[0_4px_16px_rgba(201,157,75,0.3),inset_0_1px_0_rgba(255,255,255,0.4)] 
                           hover:shadow-[0_8px_24px_rgba(201,157,75,0.4),inset_0_1px_0_rgba(255,255,255,0.4),0_0_20px_rgba(201,157,75,0.2)] 
                           active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.3)] 
                           transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]
                           hover:translate-x-1"
                >
                  {/* Button glow effect */}
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-tr 
                                 from-white/20 via-transparent to-transparent 
                                 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  {/* Arrow icon for direction */}
                  <span className="relative z-10 flex items-center gap-3">
                    {slide.buttonText}
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" 
                         className="w-6 h-6 transform group-hover:translate-x-1 transition-transform">
                      <path fillRule="evenodd" d="M5 10a.75.75 0 01.75-.75h6.638L10.23 7.29a.75.75 0 111.04-1.08l3.5 3.25a.75.75 0 010 1.08l-3.5 3.25a.75.75 0 11-1.04-1.08l2.158-1.96H5.75A.75.75 0 015 10z" clipRule="evenodd" />
                    </svg>
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Mobile: Button fixed at bottom */}
      {slides.map((slide, index) => (
        <div
          key={`mobile-btn-${slide.id}`}
          className={`md:hidden ${currentIndex === index ? 'block' : 'hidden'}`}
        >
          <div className="absolute bottom-8 inset-x-0 z-30 px-4 pointer-events-none">
            <div className="flex justify-center pointer-events-auto">
              <Link
                to={slide.buttonLink}
                className="group relative inline-flex items-center rounded-full
                         bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] 
                         !text-slate-900 px-8 py-4 !text-lg !font-bold overflow-hidden
                         shadow-[0_4px_16px_rgba(201,157,75,0.3),inset_0_1px_0_rgba(255,255,255,0.4)] 
                         hover:shadow-[0_8px_24px_rgba(201,157,75,0.4),inset_0_1px_0_rgba(255,255,255,0.4),0_0_20px_rgba(201,157,75,0.2)] 
                         active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.3)] 
                         transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]
                         hover:translate-x-1"
                tabIndex={currentIndex === index ? 0 : -1}
              >
                <span className="absolute inset-0 w-full h-full bg-gradient-to-tr 
                               from-white/20 via-transparent to-transparent 
                               opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <span className="relative z-10 flex items-center gap-3">
                  {slide.buttonText}
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" 
                       className="w-6 h-6 transform group-hover:translate-x-1 transition-transform">
                    <path fillRule="evenodd" d="M5 10a.75.75 0 01.75-.75h6.638L10.23 7.29a.75.75 0 111.04-1.08l3.5 3.25a.75.75 0 010 1.08l-3.5 3.25a.75.75 0 11-1.04-1.08l2.158-1.96H5.75A.75.75 0 015 10z" clipRule="evenodd" />
                  </svg>
                </span>
              </Link>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Controls */}
      {showControls && (
        <div 
          className="absolute inset-x-0 bottom-0 z-20 grid grid-rows-[auto_auto] gap-4 pb-8 md:pb-4"
          role="group"
          aria-label={t('heroSlider.ariaLabels.navigation')}
        >
          {/* Navigation Buttons */}
          <div className="flex justify-between px-4">
            <button
              onClick={goToPrevious}
              disabled={isTransitioning}
              className="group relative p-3 md:p-4 transition-transform duration-300 hover:scale-110 focus:outline-none 
                       disabled:opacity-50 disabled:hover:scale-100"
              aria-label={t('heroSlider.ariaLabels.previousSlide')}
            >
              <div className="absolute inset-0 bg-white/5 backdrop-blur-sm rounded-full transition-all duration-300 
                           group-hover:bg-white/10 group-active:bg-white/15
                           shadow-[0_4px_16px_rgba(0,0,0,0.15)]" />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" 
                   className="w-5 h-5 md:w-6 md:h-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5l-7.5-7.5 7.5-7.5" />
              </svg>
            </button>

            <button
              onClick={goToNext}
              disabled={isTransitioning}
              className="group relative p-3 md:p-4 transition-transform duration-300 hover:scale-110 focus:outline-none 
                       disabled:opacity-50 disabled:hover:scale-100"
              aria-label={t('heroSlider.ariaLabels.nextSlide')}
            >
              <div className="absolute inset-0 bg-white/5 backdrop-blur-sm rounded-full transition-all duration-300 
                           group-hover:bg-white/10 group-active:bg-white/15
                           shadow-[0_4px_16px_rgba(0,0,0,0.15)]" />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" 
                   className="w-5 h-5 md:w-6 md:h-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>

          {/* Dot Indicators */}
          <div 
            className="flex justify-center gap-3"
            role="tablist"
            aria-label={t('heroSlider.ariaLabels.slideSelection')}
          >
            {slides.map((_, slideIndex) => (
              <button
                key={slideIndex}
                onClick={() => goToSlide(slideIndex)}
                disabled={isTransitioning}
                className="group relative focus:outline-none transition-all duration-500"
                role="tab"
                aria-selected={currentIndex === slideIndex}
                aria-controls={`slide-${slideIndex}`}
                aria-label={`${t('heroSlider.ariaLabels.goToSlide')} ${slideIndex + 1}`}
                tabIndex={currentIndex === slideIndex ? 0 : -1}
              >
                <div 
                  className={`h-3 w-3 rounded-full transition-all duration-300
                           ${currentIndex === slideIndex 
                             ? 'bg-white scale-125 shadow-[0_0_12px_rgba(255,255,255,0.7)]' 
                             : 'bg-white/40 hover:bg-white/60'}`}
                />
                <span className="absolute -inset-3" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add keyframe animations */}
      <style>{`
        @keyframes textReveal {
          0% {
            opacity: 0;
            transform: translateY(120%) rotateX(-40deg);
            filter: blur(8px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) rotateX(0);
            filter: blur(0);
          }
        }
        
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 768px) {
          .inline-block {
            white-space: normal !important;
          }
        }
      `}</style>
    </div>
  );
}