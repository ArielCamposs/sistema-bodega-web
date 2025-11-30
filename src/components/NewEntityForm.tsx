'use client'

import { createEntity } from '@/app/action'
import { useRef } from 'react'

export default function NewEntityForm() {
    const formRef = useRef<HTMLFormElement>(null)

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span>🏢</span> Registrar Nueva Empresa / Persona
            </h3>

            <form
                ref={formRef}
                action={async (formData) => {
                    await createEntity(formData)
                    formRef.current?.reset()
                }}
                className="flex flex-col md:flex-row gap-4 items-end"
            >
                <div className="flex-1 w-full">
                    <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Nombre / Razón Social</label>
                    <input name="name" placeholder="Ej: Ferretería O'Higgins" required className="w-full border p-2 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div className="w-full md:w-48">
                    <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">RUT (Opcional)</label>
                    <input name="rut" placeholder="12.345.678-9" className="w-full border p-2 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div className="w-full md:w-48">
                    <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Tipo</label>
                    <select name="type" className="w-full border p-2 rounded text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="SUPPLIER">🚛 Proveedor</option>
                        <option value="CUSTOMER">🤝 Cliente</option>
                    </select>
                </div>

                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-bold text-sm h-[38px] transition-colors w-full md:w-auto">
                    Guardar
                </button>
            </form>
        </div>
    )
}
