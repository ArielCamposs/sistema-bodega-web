'use client'

import * as XLSX from 'xlsx'

export default function ExportButton({ products }: { products: any[] }) {
    const handleDownload = () => {
        // 1. Prepara los datos para el Excel (Formato plano)
        const dataToExport = products.map(p => ({
            SKU: p.sku,
            Producto: p.name,
            'Precio Neto': p.net_price,
            'IVA (19%)': p.net_price * 0.19,
            'Precio Venta': p.net_price * 1.19,
            'Stock Actual': p.inventory?.[0]?.quantity || 0,
            'Valor Total Neto': (p.inventory?.[0]?.quantity || 0) * p.net_price,
            'Estado': (p.inventory?.[0]?.quantity || 0) <= p.min_stock ? 'CRÍTICO' : 'Normal'
        }))

        // 2. Crea una hoja de trabajo (Worksheet)
        const worksheet = XLSX.utils.json_to_sheet(dataToExport)

        // 3. Crea un libro (Workbook)
        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, worksheet, "Inventario Actual")

        // 4. Descarga el archivo
        XLSX.writeFile(workbook, `Inventario_${new Date().toISOString().split('T')[0]}.xlsx`)
    }

    return (
        <button
            onClick={handleDownload}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded shadow-sm text-sm font-bold transition-colors"
        >
            <span>📊</span> Descargar Excel
        </button>
    )
}
