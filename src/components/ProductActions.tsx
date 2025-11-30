'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { deleteProduct, editProduct } from '@/app/action'

export default function ProductActions({ product, categories }: { product: any, categories: any[] }) {
    const [isEditing, setIsEditing] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false)
    const [mounted, setMounted] = useState(false)

    // Necesario para evitar errores de hidratación con createPortal en Next.js
    useEffect(() => {
        setMounted(true)
    }, [])

    const handleDelete = async (formData: FormData) => {
        setIsProcessing(true)
        await deleteProduct(formData)
        setIsProcessing(false)
        setIsDeleting(false)
    }

    const handleEdit = async (formData: FormData) => {
        setIsProcessing(true)
        await editProduct(formData)
        setIsProcessing(false)
        setIsEditing(false)
    }

    // Renderiza el modal solo si estamos en el cliente
    const ModalPortal = ({ children }: { children: React.ReactNode }) => {
        if (!mounted) return null
        return createPortal(children, document.body)
    }

    return (
        <div className="flex gap-3 justify-center items-center text-xs font-medium">

            {/* BOTÓN EDITAR */}
            <button
                onClick={() => setIsEditing(true)}
                className="text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 px-2 py-1 rounded transition-colors flex items-center gap-1"
            >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                Editar
            </button>

            <span className="text-slate-300 dark:text-slate-600">|</span>

            {/* BOTÓN BORRAR */}
            <button
                onClick={() => setIsDeleting(true)}
                className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-900/30 px-2 py-1 rounded transition-colors flex items-center gap-1"
            >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                Borrar
            </button>

            {/* --- MODAL DE CONFIRMACIÓN (PORTAL) --- */}
            {isDeleting && (
                <ModalPortal>
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-100 dark:border-slate-800 transform scale-100 transition-all">

                            <div className="bg-rose-50 dark:bg-rose-900/20 p-6 flex flex-col items-center text-center border-b border-rose-100 dark:border-rose-800">
                                <div className="w-12 h-12 bg-rose-100 dark:bg-rose-800 text-rose-600 dark:text-rose-200 rounded-full flex items-center justify-center mb-3">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                </div>
                                <h3 className="text-lg font-bold text-rose-900 dark:text-rose-100">¿Estás seguro?</h3>
                                <p className="text-sm text-rose-700 dark:text-rose-300 mt-1">
                                    Vas a eliminar <strong className="font-bold">"{product.name}"</strong>.
                                </p>
                            </div>

                            <div className="p-6 text-center">
                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                                    Se perderá todo el historial de movimientos.
                                </p>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setIsDeleting(false)}
                                        disabled={isProcessing}
                                        className="flex-1 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
                                    >
                                        Cancelar
                                    </button>

                                    <form action={handleDelete} className="flex-1">
                                        <input type="hidden" name="productId" value={product.id} />
                                        <button
                                            type="submit"
                                            disabled={isProcessing}
                                            className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold shadow-md disabled:opacity-50 flex justify-center"
                                        >
                                            {isProcessing ? 'Borrando...' : 'Sí, Eliminar'}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </ModalPortal>
            )}

            {/* --- MODAL DE EDICIÓN (PORTAL) --- */}
            {isEditing && (
                <ModalPortal>
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-2xl w-full max-w-md border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto relative">

                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-xl text-slate-800 dark:text-white">Editar Producto</h3>
                                <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-2xl leading-none">&times;</button>
                            </div>

                            <form action={handleEdit} className="space-y-4">
                                <input type="hidden" name="id" value={product.id} />

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Nombre</label>
                                    <input name="name" defaultValue={product.name} className="w-full border border-slate-200 dark:border-slate-700 p-3 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" required />
                                </div>

                                <div className="flex gap-4 items-start bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                                    {product.image_url && (
                                        <div className="w-12 h-12 rounded-lg border border-slate-200 dark:border-slate-600 overflow-hidden flex-shrink-0 bg-white">
                                            <img src={product.image_url} alt="Actual" className="w-full h-full object-cover" />
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                                            Cambiar Imagen
                                        </label>
                                        <input
                                            type="file"
                                            name="image"
                                            accept="image/*"
                                            className="block w-full text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">SKU</label>
                                        <input name="sku" defaultValue={product.sku} className="w-full border border-slate-200 dark:border-slate-700 p-3 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" required />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Precio Neto</label>
                                        <input name="net_price" type="number" defaultValue={product.net_price} className="w-full border border-slate-200 dark:border-slate-700 p-3 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" required />
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={() => setIsEditing(false)} disabled={isProcessing} className="flex-1 py-3 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                                        Cancelar
                                    </button>
                                    <button type="submit" disabled={isProcessing} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 disabled:opacity-50 transition-all">
                                        {isProcessing ? 'Guardando...' : 'Guardar Cambios'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </ModalPortal>
            )}
        </div>
    )
}
