import { Suspense } from 'react';
import { Await, NavLink, Link, useFetcher } from '@remix-run/react';
import type { FooterQuery, HeaderQuery } from 'storefrontapi.generated';
import { useState, useEffect } from 'react';
import { AtSign, Facebook, Instagram, Map, MapIcon, Phone, Twitter, X } from 'lucide-react';

// Update FooterProps to accept menu directly
interface FooterProps {
  menu: FooterQuery['menu'] | null; // Make menu prop explicit and optional
  // Removed header and publicStoreDomain if not directly used in Footer rendering logic
  // header: HeaderQuery; 
  // publicStoreDomain: string;
}

// Redefine FALLBACK_FOOTER_MENU constant here
const FALLBACK_FOOTER_MENU = {
  id: 'gid://shopify/Menu/199655620664', // Example ID
  items: [
    { id: 'gid://shopify/MenuItem/461633060920', title: 'Privacy Policy', url: '/policies/privacy-policy' },
    { id: 'gid://shopify/MenuItem/461633093688', title: 'Refund Policy', url: '/policies/refund-policy' },
    { id: 'gid://shopify/MenuItem/461633126456', title: 'Shipping Policy', url: '/policies/shipping-policy' },
    { id: 'gid://shopify/MenuItem/461633159224', title: 'Terms of Service', url: '/policies/terms-of-service' },
  ],
};

export function Footer({
  menu, // Destructure menu directly
}: FooterProps) {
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

  // Use fallback if menu is null/undefined
  const footerMenu = menu ?? FALLBACK_FOOTER_MENU;

  return (
    <footer className="relative bg-gradient-to-b from-slate-800 to-slate-900 text-slate-300" aria-labelledby="footer-heading">
      {/* Subtle texture overlay for depth */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjZmZmIj48L3JlY3Q+CjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNjY2MiPjwvcmVjdD4KPC9zdmc+')]"></div>

      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      
      {/* Top edge highlight line */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-600/30 to-transparent"></div>
      
      <div className="relative mx-auto max-w-7xl px-6 pb-12 pt-16 sm:pt-20 lg:px-8 lg:pt-28">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          {/* Column 1: Brand and Newsletter */}
          <div className="space-y-8 xl:col-span-1">
            {/* Optional Brand Logo/Name */}
            <div className="inline-flex items-center space-x-2">
              <div className="w-10 h-10 relative overflow-hidden rounded-md bg-gradient-to-br from-[var(--color-info)] to-[var(--color-teal)] shadow-md">
                <div className="absolute inset-0 rounded-md shadow-inner pointer-events-none border border-white/10"></div>
                {/* You can add a logo image here */}
              </div>
              <span className="text-xl font-semibold text-white">Grupo Loureiro</span>
            </div>
            
            <p className="text-sm leading-relaxed text-slate-400">
              Tu tienda de confianza de productos mayoristas, ofreciendo calidad y variedad en nuestro catálogo completo.
            </p>
            
            {/* Newsletter Form with skeuomorphic styling */}
            <div className="mt-8 p-5 rounded-xl bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 shadow-lg">
              <fetcher.Form method="post" action="/?index" className="space-y-4">
                <input type="hidden" name="_action" value="newsletterSignup" />
                <label htmlFor="email-address" className="block text-sm font-semibold leading-6 text-white">
                  Suscríbete a nuestro boletín
                </label>
                <p className="text-xs text-slate-400">Recibe noticias y ofertas especiales directamente en tu bandeja de entrada.</p>
                <div className="mt-2 flex gap-x-4">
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
                    className="flex-none rounded-md bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-md hover:shadow-lg hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-golden)] disabled:opacity-50 transition-all duration-200 active:translate-y-0 active:shadow-inner"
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

          {/* Columns 2 & 3: Navigation and Contact/Social */}
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 xl:col-span-2 xl:mt-0">
            {/* Navigation Column */}
            <div className="md:grid md:grid-cols-1 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold leading-6 text-white relative inline-block">
                  Navegación
                  <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-gradient-to-r from-[var(--color-golden)] to-transparent"></span>
                </h3>
                <ul role="list" className="mt-6 space-y-4">
                  {/* Explicitly check footerMenu and items property before mapping */}
                  {footerMenu && 'items' in footerMenu && Array.isArray(footerMenu.items) &&
                    footerMenu.items.map((item) => {
                      // Item type is now correctly inferred within this block
                      if (!item || !item.url) return null;
                      const url = item.url.startsWith('/') ? item.url : item.url;
                      const isExternal = !url.startsWith('/');
                      return isExternal ? (
                        <li key={item.id}>
                          <a 
                            href={url} 
                            className="text-sm leading-6 text-slate-300 hover:text-white relative group flex items-center" 
                            rel="noopener noreferrer" 
                            target="_blank"
                          >
                            <span className="absolute left-0 w-0 h-0.5 bg-gradient-to-r from-[var(--color-golden)] to-transparent transition-all duration-300 group-hover:w-full opacity-0 group-hover:opacity-100"></span>
                            {item.title}
                            {isExternal && (
                              <svg className="ml-1 w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                              </svg>
                            )}
                          </a>
                        </li>
                      ) : (
                        <li key={item.id}>
                          <Link 
                            to={url} 
                            className="text-sm leading-6 text-slate-300 hover:text-white relative group block"
                          >
                            <span className="absolute left-0 w-0 h-0.5 bg-gradient-to-r from-[var(--color-golden)] to-transparent transition-all duration-300 group-hover:w-full opacity-0 group-hover:opacity-100"></span>
                            {item.title}
                          </Link>
                        </li>
                      );
                    })}
                </ul>
              </div>
            </div>
            
            {/* Contact & Social Column */}
            <div className="md:grid md:grid-cols-1 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold leading-6 text-white relative inline-block">
                  Contacto
                  <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-gradient-to-r from-[var(--color-golden)] to-transparent"></span>
                </h3>
                <div className="mt-6 text-sm leading-6 flex flex-col gap-2">
                  {/* Contact links with interactive styling */}
                  <a 
                    className='flex gap-2 items-start group hover:text-white transition-colors duration-200' 
                    target='_blank' 
                    href='https://maps.app.goo.gl/1sjwcWLEKTkSecaW8'
                    rel="noreferrer"
                  >
                    <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <MapIcon size={14} />
                    </span>
                    <span className="group-hover:underline decoration-1 underline-offset-2">Calle 12 No. 505 entre 5ta y 7ma. Miramar, Playa. La Habana</span>
                  </a>
                  <a 
                    className='flex gap-2 items-center group hover:text-white transition-colors duration-200' 
                    target='_blank' 
                    href='tel:+53 5 5145384'
                    rel="noreferrer"
                  >
                    <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <Phone size={14} />
                    </span>
                    <span className="group-hover:underline decoration-1 underline-offset-2">+53 5 5145384</span>
                  </a>
                  <a 
                    className='flex gap-2 items-center group hover:text-white transition-colors duration-200' 
                    target='_blank' 
                    href='tel:+34 658 72 46 65'
                    rel="noreferrer"
                  >
                    <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <Phone size={14} />
                    </span>
                    <span className="group-hover:underline decoration-1 underline-offset-2">+34 658 72 46 65</span>
                  </a>
                  <a 
                    className='flex gap-2 items-center group hover:text-white transition-colors duration-200' 
                    target='_blank' 
                    href='mailto:ventasloureiro25@gmail.com'
                    rel="noreferrer"
                  >
                    <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <AtSign size={14} />
                    </span>
                    <span className="group-hover:underline decoration-1 underline-offset-2">ventasloureiro25@gmail.com</span>
                  </a>
                </div>
                
                {/* Social Links with interactive 3D effect */}
                <div className="mt-8 flex space-x-4">
                  {socialLinks.map((item) => (
                    <a 
                      key={item.name} 
                      href={item.href} 
                      className="p-2 rounded-full bg-slate-700/50 text-slate-300 hover:text-white shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span className="sr-only">{item.name}</span>
                      <item.icon size={18} className="group-hover:scale-110 transition-transform duration-200" />
                    </a>
                  ))}
                </div>
              </div>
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
              <Link to="/policies/terms-of-service" className="text-xs text-slate-500 hover:text-slate-300">Términos</Link>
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

// Example footer navigation links
const footerNav = [
  { name: 'Sobre Nosotros', href: '/about' },
  { name: 'Tienda', href: '/collections/all' },
  { name: 'Contacto', href: '/contact' },
  { name: 'Políticas', href: '/policies' },
];
