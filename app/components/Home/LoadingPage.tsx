import { useEffect } from 'react';

export function LoadingPage() {
  useEffect(() => {
    const prefersReducedMotion = 
      typeof window !== 'undefined' && 
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      document.documentElement.style.setProperty('--animation-duration', '0.01ms');
    }
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Fondo con textura sutil */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M0%200h20v20H0z%22%20fill%3D%22%23000%22%20fill-rule%3D%22evenodd%22%20opacity%3D%22.1%22%2F%3E%3C%2Fsvg%3E')] bg-repeat" />
      
      <div className="relative w-full max-w-md mx-auto p-8">
        {/* Contenedor principal con efecto de cristal y nueva animación */}
        <div className="relative bg-white/80 backdrop-blur-lg rounded-2xl p-8 shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-white/20 animate-subtle-scale-pulse">
          {/* Logo container con animación mejorada */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-navy)]/10 to-transparent rounded-full blur-xl animate-pulse" />
              <img
                src="https://cdn.shopify.com/s/files/1/0752/2556/3380/files/isotipo.png?v=1746281923"
                alt="Logo"
                className="relative w-24 h-24 object-contain drop-shadow-lg animate-float"
              />
            </div>
          </div>
          
          {/* Spinner de carga con diseño mejorado */}
          <div className="relative w-16 h-16 mx-auto mb-6">
            {/* Anillos de carga externos */}
            <div className="absolute inset-0 rounded-full border-4 border-gray-100/80 shadow-inner" />
            <div className="absolute inset-0">
              <div className="w-full h-full rounded-full border-4 border-[var(--color-navy)] border-t-transparent animate-spin" 
                   style={{ animationDuration: '1.2s' }} />
            </div>
            {/* Círculo interior con gradiente */}
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-white to-gray-50 shadow-inner" />
          </div>
          
          {/* Texto de carga con diseño mejorado */}
          <div className="text-center">
            <p className="text-gray-600 font-medium text-lg tracking-wide">
              Cargando
              <span className="inline-flex w-12 justify-around ml-1">
                <span className="animate-bounce" style={{ animationDelay: '0ms' }}>.</span>
                <span className="animate-bounce" style={{ animationDelay: '150ms' }}>.</span>
                <span className="animate-bounce" style={{ animationDelay: '300ms' }}>.</span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}