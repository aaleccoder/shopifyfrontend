import { useState, useEffect } from 'react';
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
  const AUTOPLAY_INTERVAL = 10000; // Autoplay interval in milliseconds (5 seconds)

  const goToPrevious = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? slidesData.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const goToNext = () => {
    const isLastSlide = currentIndex === slidesData.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  const goToSlide = (slideIndex: number) => {
    setCurrentIndex(slideIndex);
  };

  // Autoplay effect
  useEffect(() => {
    // Don't autoplay if there's only one slide
    if (slidesData.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      goToNext();
    }, AUTOPLAY_INTERVAL);

    // Cleanup function to clear the interval when the component unmounts
    return () => clearInterval(timer);

    // Dependency array is empty to run only on mount and unmount.
    // If goToNext or slidesData.length could change in ways that affect the interval,
    // they should be included, potentially requiring useCallback for goToNext.
  }, [slidesData.length]); // Re-run if the number of slides changes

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
    <div className="relative w-full h-screen overflow-hidden group">
      {/* Sliding Track with improved transition */}
      <div
        className="flex h-full transition-transform duration-1000 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {/* Slides */}
        {slidesData.map((slide, index) => (
          <div
            key={slide.id}
            className={`relative flex-shrink-0 w-full h-full transition-opacity duration-700
                      ${currentIndex === index ? 'opacity-100' : 'opacity-0'}`}
            style={{
              backgroundImage: `url('${slide.imageUrl}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
            aria-label={slide.altText}
            role="group"
          >
            {/* Gradient Overlay Layer with enhanced depth */}
            <div
              className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent"
              aria-hidden="true"
            />

            {/* Content Layer with adjusted positioning */}
            <div className="relative z-10 h-full container mx-auto px-6 pt-[var(--header-height)]">
              {/* Text Container with enhanced positioning and animations */}
              <div className="flex flex-col items-start justify-center h-[calc(100vh-var(--header-height))] max-w-4xl gap-6 md:gap-8 slide-content pb-20">
                {slide.title && (
                  <h2
                    className="!text-7xl md:text-6xl font-bold text-white opacity-0 animate-[fadeSlideIn_0.8s_ease-out_0.3s_forwards]
                             tracking-tight leading-tight [text-wrap:balance] drop-shadow-[0_2px_20px_rgba(0,0,0,0.5)]
                             [text-shadow:0_2px_4px_rgba(0,0,0,0.3),0_8px_16px_rgba(0,0,0,0.1)]
                             transform-gpu hover:scale-[1.02] transition-transform duration-300"
                    style={{
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    {slide.title}
                  </h2>
                )}
                
                {slide.description && (
                  <p
                    className="!text-md text-white/90 max-w-3xl opacity-0 animate-[fadeSlideIn_0.8s_ease-out_0.5s_forwards]
                             leading-relaxed [text-wrap:pretty] drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]
                             [text-shadow:0_1px_2px_rgba(0,0,0,0.3)]"
                    style={{
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    {slide.description}
                  </p>
                )}

                <div className="opacity-0 animate-[fadeSlideIn_0.8s_ease-out_0.7s_forwards]">
                  <Link
                    to={slide.buttonLink}
                    className="inline-flex items-center rounded-full bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] 
                             text-slate-900 px-8 py-4 text-lg font-semibold
                             shadow-[0_2px_8px_rgba(201,157,75,0.25),inset_0_1px_0_rgba(255,255,255,0.3)] 
                             hover:shadow-[0_3px_10px_rgba(201,157,75,0.35),inset_0_1px_0_rgba(255,255,255,0.3),0_0_20px_rgba(201,157,75,0.2)] 
                             active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.2)] 
                             transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] 
                             border border-[rgba(0,0,0,0.05)]"
                    style={{
                      transformStyle: 'preserve-3d',
                      transform: 'translateZ(0)'
                    }}
                  >
                    {slide.buttonText}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Buttons with adjusted positioning */}
      {showControls && (
        <div className="absolute inset-x-0 bottom-[15%] pointer-events-none">
          <div className="container mx-auto h-full flex items-center justify-between pointer-events-auto px-6">
            <button
              onClick={goToPrevious}
              className="group relative -ml-4 p-4 transition-transform duration-300 hover:scale-110 focus:outline-none"
              aria-label="Previous slide"
            >
              <div className="absolute inset-0 bg-white/5 backdrop-blur-sm rounded-full transition-all duration-300 group-hover:bg-white/10" />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" 
                   className="w-6 h-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            
            <button
              onClick={goToNext}
              className="group relative -mr-4 p-4 transition-transform duration-300 hover:scale-110 focus:outline-none"
              aria-label="Next slide"
            >
              <div className="absolute inset-0 bg-white/5 backdrop-blur-sm rounded-full transition-all duration-300 group-hover:bg-white/10" />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" 
                   className="w-6 h-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Dot Indicators with adjusted positioning */}
      {showControls && (
        <div className="absolute bottom-[10%] left-1/2 z-10 flex -translate-x-1/2 space-x-4">
          {slidesData.map((_, slideIndex) => (
            <button
              key={slideIndex}
              onClick={() => goToSlide(slideIndex)}
              className={`group relative h-3 w-3 rounded-full transition-all duration-300 focus:outline-none
                         ${currentIndex === slideIndex 
                           ? 'bg-white shadow-[0_2px_8px_rgba(255,255,255,0.5)]' 
                           : 'bg-white/40 hover:bg-white/60'}`}
              aria-label={`Go to slide ${slideIndex + 1}`}
              aria-current={currentIndex === slideIndex}
            >
              <span className="absolute -inset-4" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}