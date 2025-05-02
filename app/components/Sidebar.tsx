import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

type SidebarType = "search" | "cart" | "mobile" | "closed";
type SidebarContextValue = {
  type: SidebarType;
  open: (mode: SidebarType) => void;
  close: () => void;
};

/**
 * A sidebar component with Overlay
 * @example
 * ```jsx
 * <Sidebar type="search" heading="SEARCH">
 *  <input type="search" />
 *  ...
 * </Sidebar>
 * ```
 */
export function Sidebar({
  children,
  heading,
  type,
}: {
  children?: React.ReactNode;
  type: SidebarType;
  heading: React.ReactNode;
}) {
  const { type: activeType, close } = useSidebar();
  const expanded = type === activeType;

  useEffect(() => {
    const abortController = new AbortController();

    if (expanded) {
      document.addEventListener(
        "keydown",
        function handler(event: KeyboardEvent) {
          if (event.key === "Escape") {
            close();
          }
        },
        { signal: abortController.signal },
      );
    }
    return () => abortController.abort();
  }, [close, expanded]);

  return (
    <div
      aria-modal
      className={`overlay fixed ${expanded ? "expanded" : ""} !z-40`}
      role="dialog"
    >
      <button className="close-outside" onClick={close} />
      <aside className={`${type === 'mobile' ? 'mobile-menu' : ''} fixed`}>
        <header className={`${type === 'mobile' ? 'bg-gradient-to-b from-white to-gray-50 border-b border-gray-200 shadow-sm' : ''}`}>
          <h3 className={`${type === 'mobile' ? 'text-lg font-semibold text-gray-900' : ''}`}>{heading}</h3>
          <button 
            className={`close reset ${type === 'mobile' ? 'p-2 hover:bg-gray-100 rounded-full transition-colors duration-200' : ''}`} 
            onClick={close} 
            aria-label="Close"
          >
            &times;
          </button>
        </header>
        <main className={`${type === 'mobile' ? 'p-6 bg-gray-50' : ''}`}>{children}</main>
      </aside>
    </div>
  );
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

Sidebar.Provider = function SidebarProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [type, setType] = useState<SidebarType>("closed");

  return (
    <SidebarContext.Provider
      value={{
        type,
        open: setType,
        close: () => setType("closed"),
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

export function useSidebar() {
  const sidebar = useContext(SidebarContext);
  if (!sidebar) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return sidebar;
}