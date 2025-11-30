'use client'

import { useState } from 'react'
import { createCategory, updateCategory } from '../../app/action'

interface CategoryFormProps {
    category?: {
        id: number
        name: string
        description: string | null
        color: string | null
        icon: string | null
    }
    onClose?: () => void
}

const COLORS = [
    { name: 'Rojo', value: '#ef4444' },
    { name: 'Naranja', value: '#f97316' },
    { name: 'Ámbar', value: '#f59e0b' },
    { label: 'Lima', value: '#84cc16' },
    { name: 'Esmeralda', value: '#10b981' },
    { name: 'Teal', value: '#14b8a6' },
    { name: 'Cian', value: '#06b6d4' },
    { name: 'Azul', value: '#3b82f6' },
    { name: 'Indigo', value: '#6366f1' },
    { name: 'Violeta', value: '#8b5cf6' },
    { name: 'Rosa', value: '#ec4899' },
    { name: 'Gris', value: '#6b7280' },
]

const ICONS = ['📦', '🍎', '🧴', '🔧', '🏢', '🎨', '👕', '💊', '📱', '💻', '🎮', '🚗', '🧸', '📚', '⚡', '❄️']

export default function CategoryForm({ category, onClose }: CategoryFormProps) {
    const [selectedColor, setSelectedColor] = useState(category?.color || '#6366f1')
    const [selectedIcon, setSelectedIcon] = useState(category?.icon || '📦')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async (formData: FormData) => {
        setIsSubmitting(true)
        // Agregamos manualmente los valores seleccionados si no están en inputs visibles
        // (aunque usaremos inputs hidden para facilitar)

        let result
        if (category) {
            formData.append('id', category.id.toString())
            result = await updateCategory(formData)
        } else {
            result = await createCategory(formData)
        }

        setIsSubmitting(false)
        if (result?.success && onClose) {
            onClose()
        }
    }

    return (
        <form action={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nombre</label>
                <input
                    type="text"
                    name="name"
                    defaultValue={category?.name}
                    required
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Ej. Limpieza"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Descripción</label>
                <textarea
                    name="description"
                    defaultValue={category?.description || ''}
                    rows={2}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Descripción breve..."
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Color</label>
                <input type="hidden" name="color" value={selectedColor} />
                <div className="flex flex-wrap gap-2">
                    {COLORS.map((c) => (
                        <button
                            key={c.value}
                            type="button"
                            onClick={() => setSelectedColor(c.value)}
                            className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${selectedColor === c.value ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'}`}
                            style={{ backgroundColor: c.value }}
                            title={c.name}
                        />
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Icono</label>
                <input type="hidden" name="icon" value={selectedIcon} />
                <div className="flex flex-wrap gap-2 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                    {ICONS.map((icon) => (
                        <button
                            key={icon}
                            type="button"
                            onClick={() => setSelectedIcon(icon)}
                            className={`w-8 h-8 flex items-center justify-center text-lg rounded hover:bg-white dark:hover:bg-slate-700 transition-colors ${selectedIcon === icon ? 'bg-white dark:bg-slate-600 shadow-sm ring-1 ring-indigo-500' : ''}`}
                        >
                            {icon}
                        </button>
                    ))}
                </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        Cancelar
                    </button>
                )}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-md transition-colors disabled:opacity-50"
                >
                    {isSubmitting ? 'Guardando...' : category ? 'Actualizar' : 'Crear Categoría'}
                </button>
            </div>
        </form>
    )
}
