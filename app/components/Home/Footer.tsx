import { Suspense } from 'react';
import { Await, NavLink, Link, useFetcher } from '@remix-run/react';
import type { FooterQuery, HeaderQuery } from 'storefrontapi.generated';
import { useState, useEffect } from 'react';
import { AtSign, Facebook, Instagram, Map, MapIcon, Phone, Twitter, X, Factory, Globe2, Building2 } from 'lucide-react';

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
          {/* Column 1: Brand, Key Benefits and Newsletter */}
          <div className="space-y-8 xl:col-span-1">
            {/* Optional Brand Logo/Name */}
            <div className="inline-flex items-center space-x-2">
              <div className="w-10 h-10 relative overflow-hidden rounded-md bg-gradient-to-br from-[var(--color-info)] to-[var(--color-teal)] shadow-md flex items-center justify-center"> {/* Added flex centering */} 
                <div className="absolute inset-0 rounded-md shadow-inner pointer-events-none border border-white/10"></div>
                {/* You can add a logo image here */}
                <img 
                  src="https://cdn.shopify.com/s/files/1/0752/2556/3380/files/isotipo.png?v=1746281923" 
                  alt="Grupo Loureiro Isotipo" 
                  className="h-8 w-8 object-contain relative z-10" // Added image tag with styles
                />
              </div>
              <span className="text-xl font-semibold text-white">Grupo Loureiro</span>
            </div>
            
            <p className="text-sm leading-relaxed text-slate-400">
              Tu tienda de confianza de productos mayoristas, ofreciendo calidad y variedad en nuestro catálogo completo.
            </p>
            
            {/* New Key Benefits Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold leading-6 text-white relative inline-block">
                Nuestras Fortalezas
                <span className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-gradient-to-r from-[var(--color-golden)] to-transparent"></span>
              </h3>
              <ul className="space-y-3">
                <li className="flex gap-2 items-start text-sm">
                  <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 flex-shrink-0 mt-0.5">
                    <Factory size={14} />
                  </span>
                  <span className="text-slate-300">
                    Especialistas en producción y distribución de alimentos de primera calidad para industrias Avícola, Ganadera y Láctea
                  </span>
                </li>
                <li className="flex gap-2 items-start text-sm">
                  <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 flex-shrink-0 mt-0.5">
                    <Globe2 size={14} />
                  </span>
                  <span className="text-slate-300">
                    Empresa familiar con presencia internacional: desde Cuba hasta Europa, con operaciones en EE. UU. y Panamá
                  </span>
                </li>
                <li className="flex gap-2 items-start text-sm">
                  <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 flex-shrink-0 mt-0.5">
                    <Building2 size={14} />
                  </span>
                  <span className="text-slate-300">
                    Equipamiento tecnológico de vanguardia y servicios de transferencia tecnológica industrial
                  </span>
                </li>
              </ul>
            </div>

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
                    className="flex-none rounded-md bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-md hover:shadow-lg hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-[var(--color-golden)] disabled:opacity-50 transition-all duration-200 active:translate-y-0 active:shadow-inner"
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
                            className="text-sm leading-6 text-slate-300 hover:text-white hover:underline underline-offset-4 transition-colors duration-200 flex items-center" // Simplified hover effect
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            {/* Removed the span for the gradient line effect */}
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
                            className="text-sm leading-6 text-slate-300 hover:text-white hover:underline underline-offset-4 transition-colors duration-200 block" // Simplified hover effect
                          >
                            {/* Removed the span for the gradient line effect */}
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
                  <button className='flex gap-2 items-center group hover:text-white transition-colors duration-200 relative' onClick={() => {
                    navigator.clipboard.writeText('+53 5 5145384');
                    const tooltip = document.getElementById('footer-tooltip-phone1');
                    if (tooltip) tooltip.textContent = "¡Copiado!";
                    setTimeout(() => {
                      if (tooltip) tooltip.textContent = "Haga clic para copiar";
                    }, 2000);
                  }}>
                    <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="14" height="14" viewBox="0 0 50 50">
                        <path d="M 25 2 C 12.309534 2 2 12.309534 2 25 C 2 29.079097 3.1186875 32.88588 4.984375 36.208984 L 2.0371094 46.730469 A 1.0001 1.0001 0 0 0 3.2402344 47.970703 L 14.210938 45.251953 C 17.434629 46.972929 21.092591 48 25 48 C 37.690466 48 48 37.690466 48 25 C 48 12.309534 37.690466 2 25 2 z M 25 4 C 36.609534 4 46 13.390466 46 25 C 46 36.609534 36.609534 46 25 46 C 21.278025 46 17.792121 45.029635 14.761719 43.333984 A 1.0001 1.0001 0 0 0 14.033203 43.236328 L 4.4257812 45.617188 L 7.0019531 36.425781 A 1.0001 1.0001 0 0 0 6.9023438 35.646484 C 5.0606869 32.523592 4 28.890107 4 25 C 4 13.390466 13.390466 4 25 4 z M 16.642578 13 C 16.001539 13 15.086045 13.23849 14.333984 14.048828 C 13.882268 14.535548 12 16.369511 12 19.59375 C 12 22.955271 14.331391 25.855848 14.613281 26.228516 L 14.615234 26.228516 L 14.615234 26.230469 C 14.588494 26.195329 14.973031 26.752191 15.486328 27.419922 C 15.999626 28.087653 16.717405 28.96464 17.619141 29.914062 C 19.422612 31.812909 21.958282 34.007419 25.105469 35.349609 C 26.554789 35.966779 27.698179 36.339417 28.564453 36.611328 C 30.169845 37.115426 31.632073 37.038799 32.730469 36.876953 C 33.55263 36.755876 34.456878 36.361114 35.351562 35.794922 C 36.246248 35.22873 37.12309 34.524722 37.509766 33.455078 C 37.786772 32.688244 37.927591 31.979598 37.978516 31.396484 C 38.003976 31.104927 38.007211 30.847602 37.988281 30.609375 C 37.969311 30.371148 37.989581 30.188664 37.767578 29.824219 C 37.302009 29.059804 36.774753 29.039853 36.224609 28.767578 C 35.918939 28.616297 35.048661 28.191329 34.175781 27.775391 C 33.303883 27.35992 32.54892 26.991953 32.083984 26.826172 C 31.790239 26.720488 31.431556 26.568352 30.914062 26.626953 C 30.396569 26.685553 29.88546 27.058933 29.587891 27.5 C 29.305837 27.918069 28.170387 29.258349 27.824219 29.652344 C 27.819619 29.649544 27.849659 29.663383 27.712891 29.595703 C 27.284761 29.383815 26.761157 29.203652 25.986328 28.794922 C 25.2115 28.386192 24.242255 27.782635 23.181641 26.847656 L 23.181641 26.845703 C 21.603029 25.455949 20.497272 23.711106 20.148438 23.125 C 20.171937 23.09704 20.145643 23.130901 20.195312 23.082031 L 20.197266 23.080078 C 20.553781 22.728924 20.869739 22.309521 21.136719 22.001953 C 21.515257 21.565866 21.68231 21.181437 21.863281 20.822266 C 22.223954 20.10644 22.02313 19.318742 21.814453 18.904297 L 21.814453 18.902344 C 21.828863 18.931014 21.701572 18.650157 21.564453 18.326172 C 21.426943 18.001263 21.251663 17.580039 21.064453 17.130859 C 20.690033 16.232501 20.272027 15.224912 20.023438 14.634766 L 20.023438 14.632812 C 19.730591 13.937684 19.334395 13.436908 18.816406 13.195312 C 18.298417 12.953717 17.840778 13.022402 17.822266 13.021484 L 17.820312 13.021484 C 17.450668 13.004432 17.045038 13 16.642578 13 z M 16.642578 15 C 17.028118 15 17.408214 15.004701 17.726562 15.019531 C 18.054056 15.035851 18.033687 15.037192 17.970703 15.007812 C 17.906713 14.977972 17.993533 14.968282 18.179688 15.410156 C 18.423098 15.98801 18.84317 16.999249 19.21875 17.900391 C 19.40654 18.350961 19.582292 18.773816 19.722656 19.105469 C 19.863021 19.437122 19.939077 19.622295 20.027344 19.798828 L 20.027344 19.800781 L 20.029297 19.802734 C 20.115837 19.973483 20.108185 19.864164 20.078125 19.923828 C 19.867096 20.342656 19.838461 20.445493 19.625 20.691406 C 19.29998 21.065838 18.968453 21.483404 18.792969 21.65625 C 18.639439 21.80707 18.36242 22.042032 18.189453 22.501953 C 18.016221 22.962578 18.097073 23.59457 18.375 24.066406 C 18.745032 24.6946 19.964406 26.679307 21.859375 28.347656 C 23.05276 29.399678 24.164563 30.095933 25.052734 30.564453 C 25.940906 31.032973 26.664301 31.306607 26.826172 31.386719 C 27.210549 31.576953 27.630655 31.72467 28.119141 31.666016 C 28.607627 31.607366 29.02878 31.310979 29.296875 31.007812 L 29.298828 31.005859 C 29.655629 30.601347 30.715848 29.390728 31.224609 28.644531 C 31.246169 28.652131 31.239109 28.646231 31.408203 28.707031 L 31.408203 28.708984 L 31.410156 28.708984 C 31.487356 28.736474 32.454286 29.169267 33.316406 29.580078 C 34.178526 29.990889 35.053561 30.417875 35.337891 30.558594 C 35.748225 30.761674 35.942113 30.893881 35.992188 30.894531 C 35.995572 30.982516 35.998992 31.07786 35.986328 31.222656 C 35.951258 31.624292 35.8439 32.180225 35.628906 32.775391 C 35.523582 33.066746 34.975018 33.667661 34.283203 34.105469 C 33.591388 34.543277 32.749338 34.852514 32.4375 34.898438 C 31.499896 35.036591 30.386672 35.087027 29.164062 34.703125 C 28.316336 34.437036 27.259305 34.092596 25.890625 33.509766 C 23.114812 32.325956 20.755591 30.311513 19.070312 28.537109 C 18.227674 27.649908 17.552562 26.824019 17.072266 26.199219 C 16.592866 25.575584 16.383528 25.251054 16.208984 25.021484 L 16.207031 25.019531 C 15.897202 24.609805 14 21.970851 14 19.59375 C 14 17.077989 15.168497 16.091436 15.800781 15.410156 C 16.132721 15.052495 16.495617 15 16.642578 15 z" fill="white"></path>
                      </svg>
                    </span>
                    <span className="decoration-1 underline-offset-2">+53 5 5145384</span>
                    <span id="footer-tooltip-phone1" className="absolute bottom-full mb-1 hidden group-hover:block text-xs text-white bg-black p-1 rounded">Haga clic para copiar</span>
                  </button>
                  <button className='flex gap-2 items-center group hover:text-white transition-colors duration-200 relative' onClick={() => {
                    navigator.clipboard.writeText('+34 658 72 46 65');
                    const tooltip = document.getElementById('footer-tooltip-phone2');
                    if (tooltip) tooltip.textContent = "¡Copiado!";
                    setTimeout(() => {
                      if (tooltip) tooltip.textContent = "Haga clic para copiar";
                    }, 2000);
                  }}>
                    <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <Phone size={14} className="text-slate-400" />
                    </span>
                    <span className="decoration-1 underline-offset-2">+34 658 72 46 65</span>
                    <span id="footer-tooltip-phone2" className="absolute bottom-full mb-1 hidden group-hover:block text-xs text-white bg-black p-1 rounded">Haga clic para copiar</span>
                  </button>
                  <a 
                    className='flex gap-2 items-center group hover:text-white transition-colors duration-200' 
                    target='_blank' 
                    href='mailto:ventasloureiro25@gmail.com'
                    rel="noreferrer"
                  >
                    <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
                      <AtSign size={14} />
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
