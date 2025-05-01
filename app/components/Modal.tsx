import { Cross, X } from 'lucide-react'
import React, { PropsWithChildren, useEffect, useState } from 'react'

function Modal({ children }: PropsWithChildren) {
    return (
        <div className='fixed w-screen h-screen top-0 left-0 bg-black/50 z-50 flex items-center justify-center'>
            {children}
        </div>
    )
}

export function ModalOnTop({ children, title, onClose }: any) {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        setIsOpen(true);
    }, []);

    const handleClose = () => {
        setIsOpen(false);
        setTimeout(onClose, 300); // Espera a que termine la animación
    };

    return (
        <div className={`fixed w-screen h-screen top-0 left-0 bg-black/50 backdrop-blur-xs z-50 flex items-start justify-center transition-opacity duration-300 ease-in-out ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
            <div className={`bg-white py-2 px-3 w-full mx-2 my-2 rounded-md flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-y-0' : '-translate-y-8'}`}>
                <div className='text-gray-600 text-lg font-semibold mb-2 flex justify-between'>
                    <div>
                        {title}
                    </div>
                    <div onClick={handleClose} className="cursor-pointer">
                        <X />
                    </div>
                </div>
                <div>
                    {children}
                </div>
            </div>
        </div>
    )
}

export default Modal