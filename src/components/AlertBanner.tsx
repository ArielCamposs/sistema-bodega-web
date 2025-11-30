'use client'

import { useState } from 'react'

export default function AlertBanner({ products }: { products: any[] }) {
    const [isExpanded, setIsExpanded] = useState(false)

    // 1. Filtramos los problemas
    const criticalItems = products.filter(p => {
        const stock = p.inventory?.[0]?.quantity || 0
        return stock <= p.min_stock && stock > 0 // Crítico pero con algo de stock
    })

    const outOfStockItems = products.filter(p => {
        const stock = p.inventory?.[0]?.quantity || 0
        return stock === 0 // Agotado total
    })

    const totalAlerts = criticalItems.length + outOfStockItems.length

    // Si no hay problemas, no mostramos nada (retorno null)
    if (totalAlerts === 0) return null

    return (
        <div className="mb-6 border-l-4 border-orange-500 bg-orange-50 rounded-r-lg shadow-sm overflow-hidden">
            {/* CABECERA DEL AVISO */}
            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-orange-100 p-2 rounded-full text-orange-600">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-gray-800">
                            Atención necesaria en Inventario
                        </h3>
                        <p className="text-xs text-gray-600">
                            Tienes <strong className="text-red-600">{outOfStockItems.length} agotados</strong> y <strong className="text-orange-600">{criticalItems.length} críticos</strong>.
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-xs font-bold text-orange-700 hover:bg-orange-100 px-3 py-1 rounded transition"
                >
                    {isExpanded ? 'Ocultar Detalle ▲' : 'Ver Detalle ▼'}
                </button>
            </div>

            {/* DETALLE DESPLEGABLE */}
            {isExpanded && (
                <div className="border-t border-orange-100 bg-white/50 p-4 animate-in slide-in-from-top-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        {/* LISTA DE AGOTADOS */}
                        {outOfStockItems.length > 0 && (
                            <div>
                                <h4 className="text-[10px] font-bold uppercase text-red-500 mb-2 tracking-wider">⛔ Agotados (Stock 0)</h4>
                                <ul className="space-y-1">
                                    {outOfStockItems.map(p => (
                                        <li key={p.id} className="text-xs flex justify-between items-center bg-red-50 px-2 py-1 rounded border border-red-100 text-red-900">
                                            <span>{p.name}</span>
                                            <span className="font-mono font-bold">{p.sku}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* LISTA DE CRÍTICOS */}
                        {criticalItems.length > 0 && (
                            <div>
                                <h4 className="text-[10px] font-bold uppercase text-orange-500 mb-2 tracking-wider">⚠️ Stock Bajo</h4>
                                <ul className="space-y-1">
                                    {criticalItems.map(p => (
                                        <li key={p.id} className="text-xs flex justify-between items-center bg-orange-50 px-2 py-1 rounded border border-orange-100 text-orange-900">
                                            <span>{p.name}</span>
                                            <span className="font-mono font-bold bg-white px-1 rounded text-[10px]">
                                                Quedan: {p.inventory?.[0]?.quantity}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                    </div>
                </div>
            )}
        </div>
    )
}
