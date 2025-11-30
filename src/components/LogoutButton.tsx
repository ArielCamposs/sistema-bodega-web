'use client'

import { createBrowserClient } from '@supabase/ssr' // Usamos la librería directa
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LogoutButton() {
    const router = useRouter()
    const [showConfirm, setShowConfirm] = useState(false)

    // 1. Creamos el cliente aquí mismo para que no falle el import
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.refresh()
        router.push('/login')
    }

    return (
        <>
            {/* Botón Principal */}
            <button
                onClick={() => setShowConfirm(true)}
                className="text-xs font-bold text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors"
            >
                Salir
            </button>

            {/* Modal de Confirmación */}
            {showConfirm && (
                <div
                    className="fixed inset-0 z-[9999] bg-black/30 backdrop-blur-[2px] animate-in fade-in duration-200 flex items-center justify-center"
                >
                    <div
                        className="bg-white p-6 rounded-2xl shadow-2xl border border-slate-200 w-full max-w-sm mx-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-lg font-bold text-slate-800 mb-2 text-center">¿Cerrar Sesión?</h3>
                        <p className="text-sm text-slate-500 text-center mb-6">
                            Tendrás que ingresar tus credenciales nuevamente para entrar.
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="flex-1 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                            >
                                No
                            </button>
                            <button
                                onClick={handleLogout}
                                className="flex-1 py-2.5 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md transition-colors"
                            >
                                Salir
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
