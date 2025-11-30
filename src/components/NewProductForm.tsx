'use client'

import { useRef } from 'react'
import { createProduct } from '@/app/action'

export default function NewProductForm({ categories }: { categories: any[] }) {
    const formRef = useRef<HTMLFormElement>(null)

    return (
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-slate-200/50 dark:border-slate-700/50 mb-8">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-4 uppercase tracking-wider">Agregar Nuevo Producto</h3>
            <form
                ref={formRef}
                action={async (formData) => {
                    const result = await createProduct(formData)
                    if (result?.error) {
                        alert(result.error)
                    } else {
                        alert('Producto creado correctamente')
                        formRef.current?.reset() // Limpia el formulario al terminar
                    }
                }}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
            >
                <div className="md:col-span-3">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Nombre Producto</label>
                    <input name="name" required placeholder="Ej: Martillo Carpintero" className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
                </div>

                <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Categoría</label>
                    <select
                        name="category_id"
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none"
                    >
                        <option value="">Sin Categoría</option>
                        {categories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                        ))}
                    </select>
                </div>

                <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">SKU (Código)</label>
                    <input name="sku" required placeholder="MAR-001" className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
                </div>

                <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Precio Neto</label>
                    <div className="relative">
                        <span className="absolute left-3 top-2 text-slate-400 text-sm">$</span>
                        <input name="net_price" type="number" required placeholder="1000" className="w-full pl-6 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
                    </div>
                </div>

                <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                        Imagen (Opcional)
                    </label>
                    <input
                        type="file"
                        name="image"
                        accept="image/*"
                        className="block w-full text-xs text-slate-500 dark:text-slate-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                    />
                </div>

                <div className="md:col-span-1">
                    <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-bold shadow-md transition-colors flex items-center justify-center gap-1 h-[38px]">
                        <span>+</span>
                    </button>
                </div>
            </form>
        </div>
    )
}
