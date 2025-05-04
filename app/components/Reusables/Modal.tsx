import { X } from 'lucide-react';
import React, { PropsWithChildren, useEffect, useState } from 'react';
import { createPortal } from 'react-dom'; // Import createPortal

function Modal({ children }: PropsWithChildren) {
    return (
        <div className='fixed w-screen h-screen top-0 left-0 bg-black/50 z-50 flex items-center justify-center'>
            {children}
        </div>
    )
}

export function ModalOnTop({ children, title, onClose }: any) {
    const [isOpen, setIsOpen] = useState(false);
    const [isClient, setIsClient] = useState(false); // State for client-side check

    // Ensure portal target is only accessed on the client
    useEffect(() => {
        setIsClient(true);
        // Set open immediately on mount for animation
        requestAnimationFrame(() => {
            setIsOpen(true);
        });
    }, []);

    const handleClose = () => {
        setIsOpen(false);
        setTimeout(() => {
            onClose?.();
        }, 300); // Match animation duration
    };

    // Handle escape key
    useEffect(() => {
        // Only add listener if modal is intended to be open
        if (!isClient) return; // Don't add listener server-side

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                handleClose();
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
        // No dependency on isOpen needed here, listener active while mounted client-side
    }, [isClient]);

    // Render using portal only on the client
    if (!isClient) {
        return null; // Or a placeholder/skeleton if needed server-side
    }

    return createPortal(
        <div 
            className={`fixed inset-0 z-50 flex items-start justify-center transition-opacity duration-300 ease-in-out ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
            onClick={handleClose} // Close on backdrop click
            aria-modal="true"
            role="dialog"
            aria-hidden={!isOpen}
        >
            {/* Modl Content Box */}
            <div 
                className={`bg-white py-2 px-3 w-11/12 sm:w-full sm:max-w-md mx-auto mt-4 rounded-md flex flex-col shadow-xl transition-all duration-300 ease-in-out ${isOpen ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0'}`}
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
            >
                <div className='text-gray-600 text-lg font-semibold mb-2 flex justify-between items-center'>
                    <div>
                        {title}
                    </div>
                    <button 
                        onClick={handleClose} 
                        className="p-1 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
                        aria-label="Cerrar modal"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div>
                    {children}
                </div>
            </div>
        </div>,
        document.body // Target element for the portal
    );
}

export default Modal;