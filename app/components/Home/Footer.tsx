import { Suspense } from 'react';
import { Link, useFetcher } from '@remix-run/react';
import type { FooterQuery, HeaderQuery } from 'storefrontapi.generated';
import { useState, useEffect } from 'react';
import { AtSign, Facebook, Instagram, Map, MapIcon, Phone, Twitter, X, Factory, Globe2, Building2 } from 'lucide-react';

// Update FooterProps to remove menu
interface FooterProps {
  // Removed menu prop since it's no longer needed
}

// Remove FALLBACK_FOOTER_MENU constant since it's no longer needed

export function Footer({}: FooterProps) {
  const fetcher = useFetcher<{ ok?: boolean; message?: string; error?: string }>();
  const [newsletterMessage, setNewsletterMessage] = useState<string | null>(null);
  const isSubmitting = fetcher.state === 'submitting';

  useEffect(() => {
    if (fetcher.data) {
      if (fetcher.data.ok) {
        setNewsletterMessage(fetcher.data.message || '¡Gracias por suscribirte!');
        // Optionally clear the form or disable it
      } else {
        setNewsletterMessage(fetcher.data.error || 'Ocurrió un error. Inténtalo de nuevo.');
      }
    }
  }, [fetcher.data]);

  const WhatsAppIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="currentColor"
      className="h-5 w-5"
    >
      <path d="M16.002 0C7.164 0 0 7.164 0 16c0 2.822.735 5.573 2.13 7.992L0 32l8.207-2.115A15.92 15.92 0 0016.002 32c8.838 0 16-7.164 16-16S24.84 0 16.002 0zm0 29.44c-2.56 0-5.07-.66-7.285-1.91l-.52-.3-4.89 1.26 1.3-4.77-.34-.55A13.39 13.39 0 012.56 16c0-7.44 6.05-13.5 13.44-13.5 7.44 0 13.5 6.06 13.5 13.5 0 7.44-6.06 13.5-13.5 13.5zm7.56-10.5c-.41-.2-2.44-1.2-2.82-1.34-.38-.14-.66-.2-.94.2-.28.41-1.08 1.34-1.32 1.62-.24.28-.48.31-.88.1-.41-.2-1.73-.64-3.3-2.04-1.22-1.08-2.04-2.41-2.28-2.82-.24-.41-.03-.63.18-.83.2-.2.41-.48.62-.72.2-.24.27-.41.41-.68.14-.27.07-.51-.03-.72-.1-.2-.94-2.27-1.29-3.1-.34-.82-.69-.71-.94-.72h-.8c-.28 0-.72.1-1.1.51-.38.41-1.44 1.41-1.44 3.44 0 2.03 1.48 3.99 1.69 4.27.2.28 2.91 4.44 7.05 6.23.98.42 1.74.67 2.34.86.98.31 1.87.27 2.57.16.78-.12 2.44-1 2.78-1.96.34-.96.34-1.78.24-1.96-.1-.18-.37-.28-.78-.48z" />
    </svg>
  );

  return (
    <footer className="relative bg-gradient-to-b from-slate-800 to-slate-900 text-slate-300" aria-labelledby="footer-heading">
      {/* Subtle texture overlay for depth */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjZmZmIj48L3JlY3Q+CjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNjY2MiPjwvcmVjdD4KPC9zdmc+')]"></div>

      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      
      {/* Top edge highlight line */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-600/30 to-transparent"></div>
      
      <div className="relative mx-auto max-w-7xl px-6 pb-12 pt-16 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="xl:grid xl:grid-cols-5 xl:gap-12">
          {/* Column 1: Brand, Key Benefits and Newsletter */}
          <div className="space-y-10 xl:col-span-2">
            {/* Optional Brand Logo/Name */}
            <div className="inline-flex items-center space-x-3">
              <div className="w-12 h-12 relative overflow-hidden rounded-md bg-gradient-to-br from-[var(--color-info)] to-[var(--color-teal)] shadow-md flex items-center justify-center">
                <div className="absolute inset-0 rounded-md shadow-inner pointer-events-none border border-white/10"></div>
                <img 
                  src="https://cdn.shopify.com/s/files/1/0752/2556/3380/files/isotipo.png?v=1746281923" 
                  alt="Grupo Loureiro Isotipo" 
                  className="h-10 w-10 object-contain relative z-[5]"
                />
              </div>
              <span className="text-2xl font-semibold text-white">Grupo Loureiro</span>
            </div>
            
            <div className="space-y-6">
              <p className="text-base leading-relaxed text-slate-400">
                Tu tienda de confianza de productos mayoristas, ofreciendo calidad y variedad en nuestro catálogo completo.
              </p>
              
              {/* Key Benefits Section */}
              <div className="space-y-5">
                <h3 className="text-sm font-semibold leading-6 text-white relative inline-block">
                  Nuestras Fortalezas
                  <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-gradient-to-r from-[var(--color-golden)] to-transparent"></span>
                </h3>
                <ul className="space-y-4">
                  <li className="flex gap-3 items-start text-sm">
                    <span className="p-2 rounded-md bg-slate-700/50 text-slate-300 flex-shrink-0 mt-0.5">
                      <Factory size={16} />
                    </span>
                    <span className="text-slate-300">
                      Especialistas en producción y distribución de alimentos de primera calidad para industrias Avícola, Ganadera y Láctea
                    </span>
                  </li>
                  <li className="flex gap-3 items-start text-sm">
                    <span className="p-2 rounded-md bg-slate-700/50 text-slate-300 flex-shrink-0 mt-0.5">
                      <Globe2 size={16} />
                    </span>
                    <span className="text-slate-300">
                      Empresa familiar con presencia internacional: desde Cuba hasta Europa, con operaciones en EE. UU. y Panamá
                    </span>
                  </li>
                  <li className="flex gap-3 items-start text-sm">
                    <span className="p-2 rounded-md bg-slate-700/50 text-slate-300 flex-shrink-0 mt-0.5">
                      <Building2 size={16} />
                    </span>
                    <span className="text-slate-300">
                      Equipamiento tecnológico de vanguardia y servicios de transferencia tecnológica industrial
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Column 2: Contact & Social */}
          <div className="mt-16 xl:mt-0 xl:col-span-2">
            <div className="space-y-8">
              <div>
                <h3 className="text-sm font-semibold leading-6 text-white relative inline-block">
                  Contacto
                  <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-gradient-to-r from-[var(--color-golden)] to-transparent"></span>
                </h3>
                <div className="mt-6 space-y-4 text-sm leading-6">
                  <a 
                    className='flex gap-3 items-start group hover:text-white transition-colors duration-200' 
                    target='_blank' 
                    href='https://maps.app.goo.gl/1sjwcWLEKTkSecaW8'
                    rel="noreferrer"
                  >
                    <span className="p-2 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <MapIcon size={16} />
                    </span>
                    <span className="group-hover:underline decoration-1 underline-offset-2">Calle 12 No. 505 entre 5ta y 7ma. Miramar, Playa. La Habana</span>
                  </a>
                  <a 
                    className='flex gap-3 items-center group hover:text-white transition-colors duration-200 relative w-full' 
                    href='tel:+5355145384'
                  >
                    <span className="p-2 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <WhatsAppIcon />
                    </span>
                    <span className="decoration-1 underline-offset-2">+53 5 5145384</span>
                    <span id="footer-tooltip-phone1" className="absolute bottom-full mb-1 hidden group-hover:block text-xs text-white bg-black p-1 rounded">Llamar o abrir en WhatsApp</span>
                  </a>
                  <a 
                    className='flex gap-3 items-center group hover:text-white transition-colors duration-200 relative w-full' 
                    href='tel:+34658724665'
                  >
                    <span className="p-2 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <Phone size={16} />
                    </span>
                    <span className="decoration-1 underline-offset-2">+34 658 72 46 65</span>
                    <span id="footer-tooltip-phone2" className="absolute bottom-full mb-1 hidden group-hover:block text-xs text-white bg-black p-1 rounded">Llamar al número</span>
                  </a>
                  <a 
                    className='flex gap-3 items-center group hover:text-white transition-colors duration-200' 
                    target='_blank' 
                    href='mailto:ventasloureiro25@gmail.com'
                    rel="noreferrer"
                  >
                    <span className="p-2 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <AtSign size={16} />
                    </span>
                    <span className="decoration-1 underline-offset-2">ventasloureiro25@gmail.com</span>
                  </a>
                </div>
                
                {/* Social Links with interactive 3D effect */}
                <div className="mt-8 flex space-x-4">
                  {socialLinks.map((item) => (
                    <a 
                      key={item.name} 
                      href={item.href} 
                      className="p-2.5 rounded-full bg-slate-700/50 text-slate-300 hover:text-white shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span className="sr-only">{item.name}</span>
                      <item.icon size={20} className="group-hover:scale-110 transition-transform duration-200" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Newsletter */}
          <div className="mt-16 xl:mt-0 xl:col-span-1 w-full">
            {/* Newsletter Form with skeuomorphic styling */}
            <div className="p-6 rounded-xl bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 shadow-lg">
              <fetcher.Form method="post" action="/?index" className="space-y-4">
                <input type="hidden" name="_action" value="newsletterSignup" />
                <label htmlFor="email-address" className="block text-sm font-semibold leading-6 text-white">
                  Suscríbete a nuestro boletín
                </label>
                <p className="text-xs text-slate-400">Recibe noticias y ofertas especiales directamente en tu bandeja de entrada.</p>
                <div className="flex flex-col gap-3">
                  <input
                    id="email-address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="min-w-0 flex-auto rounded-md border-0 bg-slate-700/50 px-3.5 py-2 text-white shadow-inner ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-[var(--color-golden)] sm:text-sm sm:leading-6 placeholder:text-slate-400"
                    placeholder="Ingresa tu email"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-none rounded-md bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-md hover:shadow-lg hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-[var(--color-golden)] disabled:opacity-50 transition-all duration-200 active:translate-y-0 active:shadow-inner w-full"
                  >
                    {isSubmitting ? 'Enviando...' : 'Suscribirse'}
                  </button>
                </div>
                {newsletterMessage && (
                  <p className={`mt-3 text-sm ${fetcher.data?.ok ? 'text-green-400' : 'text-red-400'}`}>
                    {newsletterMessage}
                  </p>
                )}
              </fetcher.Form>
            </div>
          </div>
        </div>

        {/* Bottom Bar with subtle divider */}
        <div className="mt-16 pt-8 sm:mt-20 lg:mt-24">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-700/50 to-transparent mb-8"></div>
          <div className="flex flex-col sm:flex-row justify-between items-center">
            <p className="text-xs leading-5 text-slate-400">&copy; {new Date().getFullYear()} Grupo Loureiro S.R.L. Todos los derechos reservados.</p>
            <div className="flex gap-4 mt-4 sm:mt-0">
              <Link to="/policies/privacy-policy" className="text-xs text-slate-500 hover:text-slate-300">Privacidad</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

// Update the socialLinks array to include the provided Facebook and Instagram links, and remove the Twitter link.
const socialLinks = [
  { name: "Facebook", href: "https://www.facebook.com/profile.php?id=61574278299098", icon: Facebook },
  { name: "Instagram", href: "https://www.instagram.com/grupo_loureiro_srl?igsh=MTQwYWdxamR1Znd4MA%3D%3D&utm_source=qr", icon: Instagram },
];
