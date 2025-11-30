'use client'

import { useState } from 'react'
import { updateStock } from '@/app/action'

// Definimos el tipo para las entidades que recibiremos
type Entity = { id: number, name: string, type: 'SUPPLIER' | 'CUSTOMER' }

export default function StockAdjustForm({
    productId,
    entities
}: {
    productId: number | string,
    entities: Entity[]
}) {
    const [isOpen, setIsOpen] = useState(false)
    const [mode, setMode] = useState<'IN' | 'OUT'>('IN')

    // Filtramos: Si es Entrada (IN) mostramos Proveedores. Si es Salida (OUT) mostramos Clientes.
    const filteredEntities = entities.filter(e =>
        mode === 'IN' ? e.type === 'SUPPLIER' : e.type === 'CUSTOMER'
    )

    return (
        <div className="flex flex-col items-center gap-2">
            {/* Botones Rápido +1 / -1 (Sin entidad, para ajustes rápidos) */}
            <div className="flex justify-center gap-2">
                <form action={updateStock}>
                    <input type="hidden" name="productId" value={productId} />
                    <input type="hidden" name="type" value="IN" />
                    <input type="hidden" name="quantity" value="1" />
                    <button className="w-8 h-8 flex items-center justify-center bg-blue-50 text-blue-600 rounded hover:bg-blue-600 hover:text-white border border-blue-100 font-bold">+</button>
                </form>
                <form action={updateStock}>
                    <input type="hidden" name="productId" value={productId} />
                    <input type="hidden" name="type" value="OUT" />
                    <input type="hidden" name="quantity" value="1" />
                    <button className="w-8 h-8 flex items-center justify-center bg-orange-50 text-orange-600 rounded hover:bg-orange-600 hover:text-white border border-orange-100 font-bold">-</button>
                </form>
            </div>

            <button
                onClick={() => setIsOpen(true)}
                className="text-[10px] text-gray-400 hover:text-blue-600 underline decoration-dotted"
            >
                Ajuste Avanzado...
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black/20 z-50 flex items-center justify-center backdrop-blur-[1px]">
                    <div className="bg-white p-5 rounded-lg shadow-xl border border-gray-200 w-72 animate-in zoom-in-95 duration-100">
                        <h4 className="text-sm font-bold text-gray-700 mb-3 text-center">Registrar Movimiento</h4>

                        <div className="flex bg-gray-100 p-1 rounded mb-3">
                            <button onClick={() => setMode('IN')} className={`flex-1 text-xs font-bold py-1.5 rounded ${mode === 'IN' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'}`}>Entrada (Compra)</button>
                            <button onClick={() => setMode('OUT')} className={`flex-1 text-xs font-bold py-1.5 rounded ${mode === 'OUT' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500'}`}>Salida (Venta)</button>
                        </div>

                        <form
                            action={async (formData) => {
                                await updateStock(formData)
                                setIsOpen(false)
                            }}
                            className="flex flex-col gap-3"
                        >
                            <input type="hidden" name="productId" value={productId} />
                            <input type="hidden" name="type" value={mode} />

                            <div>
                                <label className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Cantidad</label>
                                <input type="number" name="quantity" min="1" autoFocus required className="w-full border p-2 rounded text-center font-mono text-lg outline-none focus:border-blue-500" placeholder="0" />
                            </div>

                            {/* SELECTOR DE PROVEEDOR / CLIENTE */}
                            <div>
                                <label className="block text-[10px] text-gray-400 uppercase font-bold mb-1">
                                    {mode === 'IN' ? 'Proveedor (Origen)' : 'Cliente (Destino)'}
                                </label>
                                <select name="entityId" className="w-full border p-2 rounded text-sm bg-white outline-none">
                                    <option value="">-- Seleccionar --</option>
                                    {filteredEntities.map(ent => (
                                        <option key={ent.id} value={ent.id}>{ent.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button type="button" onClick={() => setIsOpen(false)} className="flex-1 py-2 text-xs text-gray-600 hover:bg-gray-100 rounded font-medium">Cancelar</button>
                                <button type="submit" className={`flex-1 py-2 text-xs text-white rounded font-bold shadow-sm ${mode === 'IN' ? 'bg-blue-600' : 'bg-orange-600'}`}>Confirmar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
