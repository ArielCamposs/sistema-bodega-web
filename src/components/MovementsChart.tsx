'use client'

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'

export default function MovementsChart({ movements }: { movements: any[] }) {

    // 1. Procesar datos: Agrupar por día
    const dataMap = new Map()

    // Inicializar los últimos 7 días
    for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        // Usamos una clave única real para el mapa
        const dateKey = d.toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit' })

        dataMap.set(dateKey, {
            name: dateKey, // Usamos 'name' para el eje X
            entradas: 0,
            salidas: 0
        })
    }

    // Llenar con datos reales
    movements.forEach(m => {
        const date = new Date(m.created_at).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit' })
        if (dataMap.has(date)) {
            const entry = dataMap.get(date)
            if (m.type === 'IN') {
                entry.entradas += m.quantity
            } else {
                entry.salidas += m.quantity
            }
        }
    })

    const chartData = Array.from(dataMap.values())

    return (
        <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">Tendencia de Movimientos</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500">Flujo de inventario (Últimos 7 días)</p>
                </div>
                <div className="flex gap-3 text-xs font-bold">
                    <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Entradas
                    </div>
                    <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400">
                        <span className="w-2 h-2 rounded-full bg-rose-500"></span> Salidas
                    </div>
                </div>
            </div>

            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />

                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 12 }}
                            dy={10}
                        />

                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#94a3b8', fontSize: 12 }}
                        />

                        <Tooltip
                            cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                            contentStyle={{
                                borderRadius: '12px',
                                border: 'none',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                color: '#1e293b'
                            }}
                        />

                        <Bar
                            dataKey="entradas"
                            fill="#10b981"
                            radius={[4, 4, 0, 0]}
                            barSize={30}
                            name="Entradas"
                            animationDuration={1000}
                        />

                        <Bar
                            dataKey="salidas"
                            fill="#f43f5e"
                            radius={[4, 4, 0, 0]}
                            barSize={30}
                            name="Salidas"
                            animationDuration={1000}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}
