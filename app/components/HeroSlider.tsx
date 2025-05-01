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
    imageUrl: 'https://cdn.shopify.com/s/files/1/0752/2556/3380/files/assets_task_01jt3g8z3qfdn9p6bxancaa0cp_1746022033_img_0.webp?v=1746022675',
    altText: 'Promotional banner showing various products',
    title: 'Productos de Calidad Superior',
    description: 'Descubre nuestra selección exclusiva para mayoristas.',
    buttonText: 'Comprar Ahora',
    buttonLink: '/collections/all',
  },
  // Add the new slide with the provided image
  {
    id: 2,
    imageUrl: 'https://cdn.shopify.com/s/files/1/0752/2556/3380/files/ChatGPT_Image_Apr_29_2025_05_35_36_PM.png?v=1745962575',
    altText: 'Abstract golden pattern background',
    title: 'Distribución de Alimento',  
    description: 'Proporcionamos alimento de primera calidad, desarrollando la industria Avícola, Ganadera y Láctea en todo el país.',
    buttonText: 'Compra ahora',
    buttonLink: '/collections/all',
  },
];

export function HeroSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const AUTOPLAY_INTERVAL = 5000; // Autoplay interval in milliseconds (5 seconds)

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

  // Hide controls if only one slide
  const showControls = slidesData.length > 1;

  return (
    <div className="relative w-full h-[50vh] md:h-[75vh] overflow-hidden group">
      {/* Sliding Track */}
      <div
        className="flex h-full transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {/* Slides */}
        {slidesData.map((slide) => (
          <div 
            key={slide.id} 
            className="relative flex-shrink-0 w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url('${slide.imageUrl}')` }}
            aria-label={slide.altText}
            role="group"
          >
            {/* Overlay Layer: Remove bg-black, add inline RGBA style */}
            <div 
              className="absolute inset-0 z-0" 
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }} // 50% black opacity
              aria-hidden="true">
            </div>

            {/* Content Layer - Now primarily for positioning context */}
            <div className="relative z-10 h-full">
              {/* Centered Text Container */}
              <div className="flex flex-col items-center justify-center text-center h-full p-8 md:p-12">
                {slide.title && (
                  <h2 
                    className="font-bold text-white mb-3 md:mb-4 drop-shadow-md max-w-4xl"
                    style={{ fontSize: 'clamp(3rem, 8vw, 6rem)' }}
                  >
                    {slide.title}
                  </h2>
                )}
                {slide.description && (
                  <p 
                    className="text-slate-100 mb-6 md:mb-8 max-w-3xl drop-shadow-md"
                    style={{ fontSize: 'clamp(1.25rem, 4vw, 2.5rem)' }}
                  >
                    {slide.description}
                  </p>
                )}
              </div>

              {/* Absolutely Positioned Button */}
              <Link
                to={slide.buttonLink}
                className="absolute bottom-8 right-8 md:bottom-12 md:right-12 inline-block rounded-md bg-[var(--color-golden)] px-8 py-3 text-lg font-semibold text-slate-900 shadow-sm hover:bg-[var(--color-golden-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-golden)] transition-transform duration-200 hover:scale-105"
              >
                {slide.buttonText}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Buttons (Show if more than 1 slide) */}
      {showControls && (
        <>
          {/* Previous Button */}
          <button
            onClick={goToPrevious}
            className="absolute top-1/2 left-4 z-10 -translate-y-1/2 p-2 bg-black bg-opacity-40 rounded-full text-white hover:bg-opacity-60 transition opacity-0 group-hover:opacity-100 duration-300"
            aria-label="Previous slide"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          {/* Next Button */}
          <button
            onClick={goToNext}
            className="absolute top-1/2 right-4 z-10 -translate-y-1/2 p-2 bg-black bg-opacity-40 rounded-full text-white hover:bg-opacity-60 transition opacity-0 group-hover:opacity-100 duration-300"
            aria-label="Next slide"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </>
      )}

      {/* Dot Indicators (Show if more than 1 slide) */}
      {showControls && (
        <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 space-x-3">
          {slidesData.map((_, slideIndex) => (
            <button
              key={slideIndex}
              onClick={() => goToSlide(slideIndex)}
              className={`h-3 w-3 rounded-full transition ${currentIndex === slideIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/75'}`}
              aria-label={`Go to slide ${slideIndex + 1}`}
              aria-current={currentIndex === slideIndex}
            />
          ))}
        </div>
      )}
    </div>
  );
} 