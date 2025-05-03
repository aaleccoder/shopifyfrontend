import { useState, useEffect, useRef } from 'react';
import { Link } from '@remix-run/react';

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
}> = ({ text, className = "", delay = 0, staggerDelay = 0.03 }) => {
  return (
    <span className={className}>
      {text.split("").map((char, index) => (
        <span
          key={index}
          className="inline-block opacity-0"
          style={{
            animation: `textReveal 0.5s cubic-bezier(0.33, 1, 0.68, 1) ${delay + index * staggerDelay}s forwards`,
          }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
};

// Array of slides - starting with the one provided
const slidesData: Slide[] = [
  {
    id: 1,
    imageUrl: 'https://cdn.shopify.com/s/files/1/0752/2556/3380/files/carro_3.png?v=1746203084',
    altText: 'Promotional banner showing various products',
    title: 'Quienes Somos',
    description: `Somos una compañía especializada en:
    Producción y Distribución de Alimento.
    Transferencias de Tecnología para sector industrial y de la energía.
    Suministros de Materias primas para el sector industrial y productivo.
    Distribución y Desarrollo de productos para el cuidado personal.
    Distribución Autorizada

`,
    buttonText: 'Comprar Ahora',
    buttonLink: '/collections/all',
  },
  // Add the new slide with the provided image
  {
    id: 2,
    imageUrl: 'https://cdn.shopify.com/s/files/1/0752/2556/3380/files/Ygurt.webp?v=1746201930',
    altText: 'Abstract golden pattern background',
    title: 'Sobre Nosotros',
    description: `Somos una empresa familiar cubana que comenzó sus actividades desde el 2008, con capital totalmente privado.
`,
    buttonText: 'Compra ahora',
    buttonLink: '/collections/all',
  },
];

export function HeroSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const AUTOPLAY_INTERVAL = 10000; // Autoplay interval in milliseconds (10 seconds)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const goToPrevious = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? slidesData.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
    setTimeout(() => setIsTransitioning(false), 1000);
  };

  const goToNext = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    const isLastSlide = currentIndex === slidesData.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
    setTimeout(() => setIsTransitioning(false), 1000);
  };

  const goToSlide = (slideIndex: number) => {
    if (isTransitioning || slideIndex === currentIndex) return;
    setIsTransitioning(true);
    setCurrentIndex(slideIndex);
    setTimeout(() => setIsTransitioning(false), 1000);
  };

  // Autoplay effect
  useEffect(() => {
    // Don't autoplay if there's only one slide
    if (slidesData.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      if (!isTransitioning) goToNext();
    }, AUTOPLAY_INTERVAL);

    // Cleanup function to clear the interval when the component unmounts
    return () => clearInterval(timer);

  }, [slidesData.length, isTransitioning]); // Re-run if the number of slides or transition state changes

  // Reset animations when slide changes
  useEffect(() => {
    const slides = document.querySelectorAll('.slide-content');
    slides.forEach((slide) => {
      slide.classList.remove('animate-in');
    });
    
    // Add animation class after a brief delay
    setTimeout(() => {
      const currentSlide = slides[currentIndex];
      if (currentSlide) {
        currentSlide.classList.add('animate-in');
      }
    }, 50);
  }, [currentIndex]);

  // Hide controls if only one slide
  const showControls = slidesData.length > 1;

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Animated Background */}
      <div
        className="absolute inset-0 transition-transform duration-1000 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {slidesData.map((slide, index) => (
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
      {slidesData.map((slide, index) => (
        <div
          key={`content-${slide.id}`}
          className={`absolute inset-0 z-10 ${currentIndex === index ? "pointer-events-auto" : "pointer-events-none"}`}
          aria-hidden={currentIndex !== index}
        >
          {/* Gradient Overlay with enhanced depth */}
          <div
            className={`absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent 
                       transition-opacity duration-1000 ${currentIndex === index ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          />

          <div className="relative h-full container mx-auto px-6 pt-[var(--header-height)]">
            <div className="flex flex-col items-start justify-center h-[calc(100vh-var(--header-height))] max-w-4xl gap-8 pb-20">
              {/* Title with 3D reveal animation */}
              {slide.title && (
                <div 
                  className={`overflow-hidden perspective-[1000px] mb-2
                             ${currentIndex === index ? "visible" : "invisible"}`}
                >
                  <h2 className="flex flex-wrap text-6xl md:text-7xl font-bold text-white tracking-tight leading-tight">
                    {currentIndex === index && slide.title.split(" ").map((word, wordIndex) => (
                      <span key={wordIndex} className="mr-4 mb-2 overflow-hidden">
                        <SplitText 
                          text={word} 
                          delay={0.5 + wordIndex * 0.1} 
                          staggerDelay={0.04}
                          className="block"
                        />
                      </span>
                    ))}
                  </h2>
                </div>
              )}
              
              {/* Description with layered reveal */}
              {slide.description && (
                <div 
                  className={`relative overflow-hidden 
                             transform-gpu transition-all duration-700 delay-[800ms]
                             ${currentIndex === index 
                               ? "opacity-100 translate-y-0" 
                               : "opacity-0 translate-y-8"}`}
                  style={{
                    textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                  }}
                >
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent rounded-lg blur-xl -z-10 scale-[1.02] opacity-70" />
                    <p className="text-white/90 text-lg leading-relaxed max-w-2xl whitespace-pre-line">
                      {slide.description}
                    </p>
                  </div>
                </div>
              )}

              {/* Button with 3D hover effect */}
              <div 
                className={`relative transition-all duration-700 delay-[1000ms] transform-gpu 
                           ${currentIndex === index 
                             ? "opacity-100 translate-y-0" 
                             : "opacity-0 translate-y-8"}`}
              >
                <Link
                  to={slide.buttonLink}
                  className="group relative inline-flex items-center rounded-full
                           bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] 
                           text-slate-900 px-8 py-4 text-lg font-semibold overflow-hidden
                           shadow-[0_4px_16px_rgba(201,157,75,0.3),inset_0_1px_0_rgba(255,255,255,0.4)] 
                           hover:shadow-[0_8px_24px_rgba(201,157,75,0.4),inset_0_1px_0_rgba(255,255,255,0.4),0_0_20px_rgba(201,157,75,0.2)] 
                           active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.3)] 
                           transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {/* Button glow effect */}
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-tr 
                                 from-white/20 via-transparent to-transparent 
                                 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  {/* Button text with subtle 3D */}
                  <span className="relative z-10">{slide.buttonText}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Navigation Controls */}
      {showControls && (
        <div className="absolute inset-x-0 bottom-[15%] pointer-events-none z-20">
          <div className="container mx-auto h-full flex items-center justify-between pointer-events-auto px-6">
            {/* Previous Button */}
            <button
              onClick={goToPrevious}
              disabled={isTransitioning}
              className="group relative p-4 transition-transform duration-300 hover:scale-110 focus:outline-none disabled:opacity-50 disabled:hover:scale-100"
              aria-label="Previous slide"
            >
              <div className="absolute inset-0 bg-white/5 backdrop-blur-sm rounded-full transition-all duration-300 
                           group-hover:bg-white/10 group-active:bg-white/15" />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" 
                   className="w-6 h-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            
            {/* Next Button */}
            <button
              onClick={goToNext}
              disabled={isTransitioning}
              className="group relative p-4 transition-transform duration-300 hover:scale-110 focus:outline-none disabled:opacity-50 disabled:hover:scale-100"
              aria-label="Next slide"
            >
              <div className="absolute inset-0 bg-white/5 backdrop-blur-sm rounded-full transition-all duration-300 
                           group-hover:bg-white/10 group-active:bg-white/15" />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" 
                   className="w-6 h-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Dot Indicators with enhanced skeuomorphic design */}
      {showControls && (
        <div className="absolute bottom-[10%] left-1/2 z-20 flex -translate-x-1/2 space-x-4">
          {slidesData.map((_, slideIndex) => (
            <button
              key={slideIndex}
              onClick={() => goToSlide(slideIndex)}
              disabled={isTransitioning}
              className={`group relative focus:outline-none transition-all duration-500`}
              aria-label={`Go to slide ${slideIndex + 1}`}
              aria-current={currentIndex === slideIndex}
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
      `}</style>
    </div>
  );
}