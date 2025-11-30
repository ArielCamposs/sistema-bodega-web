
export default function StatsCards({ products }: { products: any[] }) {
    // 1. Cálculos Matemáticos
    const totalSKUs = products.length

    // Sumamos la cantidad de todas las bodegas
    const totalUnits = products.reduce((acc, p) => {
        const stock = p.inventory?.[0]?.quantity || 0
        return acc + stock
    }, 0)

    // Valorización: Precio Neto * Cantidad
    const totalValueNeto = products.reduce((acc, p) => {
        const stock = p.inventory?.[0]?.quantity || 0
        return acc + (p.net_price * stock)
    }, 0)

    // Valorización con IVA (Neto * 1.19)
    const totalValueBruto = totalValueNeto * 1.19

    // Formateador rápido
    const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {/* Tarjeta 1: Productos Unicos */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <p className="text-xs text-gray-500 font-bold uppercase">Total SKUs</p>
                <p className="text-2xl font-bold text-gray-800">{totalSKUs}</p>
            </div>

            {/* Tarjeta 2: Unidades Físicas */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <p className="text-xs text-gray-500 font-bold uppercase">Unidades en Bodega</p>
                <p className="text-2xl font-bold text-blue-600">{totalUnits}</p>
            </div>

            {/* Tarjeta 3: Valor Neto (Contable) */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <p className="text-xs text-gray-500 font-bold uppercase">Valor Neto (Costo)</p>
                <p className="text-2xl font-bold text-gray-800">{clp.format(totalValueNeto)}</p>
            </div>

            {/* Tarjeta 4: Valor Venta (Estimado con IVA) */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-blue-100 bg-blue-50">
                <p className="text-xs text-blue-600 font-bold uppercase">Valorización (+IVA)</p>
                <p className="text-2xl font-bold text-blue-800">{clp.format(totalValueBruto)}</p>
            </div>
        </div>
    )
}
