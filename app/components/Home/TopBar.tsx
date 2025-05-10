import { Phone, AtSign, MapIcon, Facebook, Instagram } from 'lucide-react';

const WhatsAppIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 32 32"
    fill="currentColor"
    className="h-4 w-4"
  >
    <path d="M16.002 0C7.164 0 0 7.164 0 16c0 2.822.735 5.573 2.13 7.992L0 32l8.207-2.115A15.92 15.92 0 0016.002 32c8.838 0 16-7.164 16-16S24.84 0 16.002 0zm0 29.44c-2.56 0-5.07-.66-7.285-1.91l-.52-.3-4.89 1.26 1.3-4.77-.34-.55A13.39 13.39 0 012.56 16c0-7.44 6.05-13.5 13.44-13.5 7.44 0 13.5 6.06 13.5 13.5 0 7.44-6.06 13.5-13.5 13.5zm7.56-10.5c-.41-.2-2.44-1.2-2.82-1.34-.38-.14-.66-.2-.94.2-.28.41-1.08 1.34-1.32 1.62-.24.28-.48.31-.88.1-.41-.2-1.73-.64-3.3-2.04-1.22-1.08-2.04-2.41-2.28-2.82-.24-.41-.03-.63.18-.83.2-.2.41-.48.62-.72.2-.24.27-.41.41-.68.14-.27.07-.51-.03-.72-.1-.2-.94-2.27-1.29-3.1-.34-.82-.69-.71-.94-.72h-.8c-.28 0-.72.1-1.1.51-.38.41-1.44 1.41-1.44 3.44 0 2.03 1.48 3.99 1.69 4.27.2.28 2.91 4.44 7.05 6.23.98.42 1.74.67 2.34.86.98.31 1.87.27 2.57.16.78-.12 2.44-1 2.78-1.96.34-.96.34-1.78.24-1.96-.1-.18-.37-.28-.78-.48z" />
  </svg>
);

// Define social links
const socialLinks = [
  { name: "Facebook", href: "https://www.facebook.com/profile.php?id=61574278299098", icon: Facebook },
  { name: "Instagram", href: "https://www.instagram.com/grupo_loureiro_srl?igsh=MTQwYWdxamR1Znd4MA%3D%3D&utm_source=qr", icon: Instagram },
];

export function TopBar() {
  return (
    <div className="hidden md:flex items-center justify-between w-full h-8 px-4 sm:px-6 md:px-8 lg:px-12 bg-gradient-to-r from-slate-800 to-slate-700 text-slate-300 text-xs">
      {/* Contact Info */}
      <div className="flex items-center gap-3">
        <a className='flex gap-1 items-center hover:text-white transition-colors duration-200' 
           target='_blank' href='https://maps.app.goo.gl/1sjwcWLEKTkSecaW8' 
           rel="noreferrer"
        >
          <MapIcon size={14} className="text-slate-400" />
          <span>Calle 12 No. 505, Miramar</span>
        </a>
        <a 
          href="tel:+5355145384"
          className="flex items-center gap-2 text-sm hover:text-white transition-colors duration-200 relative w-full group"
        >
          <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
            <WhatsAppIcon />
          </span>
          <span className="decoration-1 underline-offset-2">+53 5 5145384</span>
          <span id="topbar-tooltip-phone1" className="absolute bottom-full mb-1 hidden group-hover:block text-xs text-white bg-black p-1 rounded">Haga clic para copiar</span>
        </a>
        <a 
          href="tel:+34658724665"
          className="flex items-center gap-2 text-sm hover:text-white transition-colors duration-200 relative w-full group"
        >
          <span className="p-1.5 rounded-md bg-slate-700/50 text-slate-300 shadow-sm group-hover:bg-slate-600/50 group-hover:text-white transition-colors duration-200">
            <Phone className="h-4 w-4" />
          </span>
          <span className="decoration-1 underline-offset-2">+34 658 72 46 65</span>
          <span id="topbar-tooltip-phone2" className="absolute bottom-full mb-1 hidden group-hover:block text-xs text-white bg-black p-1 rounded">Haga clic para copiar</span>
        </a>
        <a className='flex gap-1 items-center hover:text-white transition-colors duration-200' 
           target='_blank' 
           href='mailto:ventasloureiro25@gmail.com'
           rel="noreferrer"
        >
          <AtSign size={14} className="text-slate-400" />
          <span>ventasloureiro25@gmail.com</span>
        </a>
      </div>

      {/* Social Links */}
      <div className="flex items-center space-x-3">
        {socialLinks.map((item) => (
          <a 
            key={item.name} 
            href={item.href} 
            className="hover:text-white transition-colors duration-200 transform hover:scale-110" 
            target="_blank" 
            rel="noopener noreferrer"
          >
            <span className="sr-only">{item.name}</span>
            <item.icon className="h-4 w-4" />
          </a>
        ))}
      </div>
    </div>
  );
}

interface CopyButtonProps {
  text: string;
  icon: React.ReactNode;
  tooltipId: string;
}

function CopyButton({ text, icon, tooltipId }: CopyButtonProps) {
  return (
    <button 
      className='flex gap-1 items-center hover:text-white transition-colors duration-200 relative group'
      onClick={() => {
        navigator.clipboard.writeText(text);
        const tooltip = document.getElementById(tooltipId);
        if (tooltip) tooltip.textContent = "¡Copiado!";
        setTimeout(() => {
          if (tooltip) tooltip.textContent = "Haga clic para copiar";
        }, 2000);
      }}
    >
      {icon}
      <span>{text}</span>
      <span 
        id={tooltipId} 
        className="absolute top-full mt-1 hidden group-hover:block text-xs text-white bg-black p-1 rounded z-50"
      >
        Haga clic para copiar
      </span>
    </button>
  );
}