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

// Simple SVG placeholder - replace with actual icons
const SocialIconPlaceholder = ({ name }: { name: string }) => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    {/* Placeholder path - replace */}
    <path fillRule="evenodd" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" clipRule="evenodd" />
    <title>{name}</title>
  </svg>
);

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
    <footer className="bg-slate-900 text-slate-300" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="mx-auto max-w-7xl px-6 pb-8 pt-16 sm:pt-24 lg:px-8 lg:pt-32">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          {/* Column 1: Brand and Newsletter */}
          <div className="space-y-8 xl:col-span-1">
            {/* Optional Brand Logo/Name */}
            {/* <img className="h-7" src="/path/to/logo.svg" alt="Company Name" /> */}
            <p className="text-sm text-slate-400">
              Tu tienda de confianza de productos mayoristas.
            </p>
            {/* Newsletter Form */}
            <fetcher.Form method="post" action="/?index" className="mt-6 space-y-4 sm:max-w-md">
              <input type="hidden" name="_action" value="newsletterSignup" />
              <label htmlFor="email-address" className="block text-sm font-semibold leading-6 text-white">
                Suscríbete a nuestro boletín
              </label>
              <div className="mt-2 flex gap-x-4">
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="min-w-0 flex-auto rounded-md border-0 bg-white/10 px-3.5 py-2 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-[var(--color-golden)] sm:text-sm sm:leading-6"
                  placeholder="Ingresa tu email"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-none rounded-md bg-[var(--color-golden)] px-3.5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm hover:bg-[var(--color-golden-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-golden)] disabled:opacity-50"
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

          {/* Columns 2 & 3: Navigation and Contact/Social */}
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 xl:col-span-2 xl:mt-0">
            {/* Navigation Column */}
            <div className="md:grid md:grid-cols-1 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold leading-6 text-white">Navegación</h3>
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
                          <a href={url} className="text-sm leading-6 text-slate-100 hover:text-white" rel="noopener noreferrer" target="_blank">
                            {item.title}
                          </a>
                        </li>
                      ) : (
                        <li key={item.id}>
                          <Link to={url} className="text-sm leading-6 text-slate-100 hover:text-white">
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
                <h3 className="text-sm font-semibold leading-6 text-white">Contacto</h3>
                <div className="mt-6 text-sm leading-6 flex flex-col gap-1">
                  {/* Replace with actual contact info */}
                  <a className='flex gap-1 items-start' target='_blank' href='https://maps.app.goo.gl/1sjwcWLEKTkSecaW8'>
                    <MapIcon size={16} className='mt-1' />
                    Calle 12 No. 505 entre 5ta y 7ma. Miramar, Playa. La Habana</a>
                  <a className='flex gap-1 items-center' target='_blank' href='tel:+53 5 5145384'>
                    <Phone size={16} />
                    +53 5 5145384</a>
                  <a className='flex gap-1 items-center' target='_blank' href='tel:+34 658 72 46 65'>
                    <Phone size={16} />
                    +34 658 72 46 65</a>
                  <a className='flex gap-1 items-center' target='_blank' href='mailto:ventasloureiro25@gmail.com'>
                    <AtSign size={16} />
                    ventasloureiro25@gmail.com</a>
                </div>
                {/* Social Links */}
                <div className="mt-8 flex space-x-6">
                  {socialLinks.map((item) => (
                    <a key={item.name} href={item.href} className="hover:text-white">
                      <span className="sr-only">{item.name}</span>
                      <item.icon name={item.name} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 border-t border-white/10 pt-8 sm:mt-20 lg:mt-24">
          <p className="text-xs leading-5 text-slate-400">&copy; {new Date().getFullYear()} Grupo Loureiro S.R.L. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}

// Removed FooterMenu component as logic is now inline in Footer
// const FALLBACK_FOOTER_MENU = { ... }; // Keep fallback if needed

// Removed activeLinkStyle as it's not used directly here anymore

// Example social media links (replace # with actual URLs)
const socialLinks = [
  { name: 'Facebook', href: '#', icon: Facebook },
  { name: 'Instagram', href: '#', icon: Instagram },
  { name: 'Twitter', href: '#', icon: Twitter },
  // Add more social links as needed
];

// Example footer navigation links
const footerNav = [
  { name: 'Sobre Nosotros', href: '/about' },
  { name: 'Tienda', href: '/collections/all' },
  { name: 'Contacto', href: '/contact' },
  { name: 'Políticas', href: '/policies' },
];
