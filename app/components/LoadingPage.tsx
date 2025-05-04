import { useEffect, useState } from 'react';

export function LoadingPage() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 1;
        return next > 100 ? 100 : next;
      });
    }, 20);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-b from-slate-50 to-white">
      {/* Container with skeumorphic effect */}
      <div className="w-full max-w-md mx-auto p-8">
        {/* Logo container with subtle float animation */}
        <div className="flex justify-center mb-8 animate-float">
          <img
            src="https://cdn.shopify.com/s/files/1/0752/2556/3380/files/isotipo.png?v=1746281923"
            alt="Logo"
            className="w-24 h-24 object-contain drop-shadow-lg"
          />
        </div>
        
        {/* Progress bar with skeumorphic styling */}
        <div className="relative h-4 bg-gradient-to-b from-gray-100 to-gray-50 rounded-full shadow-inner overflow-hidden border border-gray-200/80">
          {/* Progress fill with animated gradient */}
          <div 
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-[var(--color-navy)] to-[var(--color-navy-hover)] transition-all duration-300 rounded-full"
            style={{ width: `${progress}%` }}
          >
            {/* Shine effect */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent" />
          </div>
        </div>
        
        {/* Loading text with subtle animation */}
        <p className="mt-4 text-center text-gray-600 font-medium animate-pulse">
          Cargando...
        </p>
      </div>
    </div>
  );
}