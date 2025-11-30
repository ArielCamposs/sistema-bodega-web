import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'

export default async function KardexPage() {
    const cookieStore = await cookies()
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { cookies: { get(name: string) { return cookieStore.get(name)?.value } } }
    )

    const { data: movements } = await supabase
        .from('movements')
        .select(`
      *,
      products (name, sku),
      profiles (full_name, email),
      entities (name, type)
    `)
        .order('created_at', { ascending: false })

    return (
        <div className="min-h-screen bg-slate-200 p-8 font-sans text-slate-900 relative overflow-hidden">

            {/* FONDO CON IMAGEN */}
            <div
                className="fixed inset-0 z-0"
                style={{
                    backgroundImage: `url('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/b15dba28fb852e89ba252f5c6e2a84f3/4e01036e-cbd5-4eee-b219-0a9a1cedfb6d/c43a4c51.png')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-[2px]"></div>
            </div>

            {/* Contenido */}
            <div className="max-w-6xl mx-auto relative z-10">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-white">Kardex (Historial de Movimientos)</h1>
                    <Link href="/" className="text-blue-400 hover:text-blue-300 hover:underline text-sm font-medium bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">← Volver al Inventario</Link>
                </div>

                <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50/50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 font-bold uppercase text-xs">
                            <tr>
                                <th className="px-4 py-3">Fecha</th>
                                <th className="px-4 py-3">Producto</th>
                                <th className="px-4 py-3">Tipo / Razón</th>
                                <th className="px-4 py-3">Empresa (Origen/Destino)</th>
                                <th className="px-4 py-3">Usuario</th>
                                <th className="px-4 py-3 text-right">Cantidad</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{movements?.map((mov) => {
                            const userName = mov.profiles?.full_name || mov.profiles?.email || 'Desconocido'
                            const entityName = mov.entities?.name
                            return (
                                <tr key={mov.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition">
                                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                        {new Date(mov.created_at).toLocaleString('es-CL')}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="font-medium block text-slate-900 dark:text-slate-100">{mov.products?.name}</span>
                                        <span className="text-xs text-slate-400">{mov.products?.sku}</span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-bold inline-block mb-1 ${mov.type === 'IN' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                                            }`}>
                                            {mov.type === 'IN' ? 'ENTRADA' : 'SALIDA'}
                                        </span>
                                        <div className="text-xs text-slate-500 dark:text-slate-400 italic">
                                            {mov.description || '-'}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        {entityName ? (
                                            <div className="flex items-center gap-1">
                                                <span className="text-lg">
                                                    {mov.entities?.type === 'SUPPLIER' ? '🚛' : '🤝'}
                                                </span>
                                                <span className="font-semibold text-slate-700 dark:text-slate-300">{entityName}</span>
                                            </div>
                                        ) : (
                                            <span className="text-slate-400 text-xs">- Interno -</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 text-xs">
                                        {userName}
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono font-bold text-base">
                                        <span className={mov.type === 'IN' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                                            {mov.type === 'IN' ? '+' : '-'}{mov.quantity}
                                        </span>
                                    </td>
                                </tr>
                            )
                        })}
                            {(!movements || movements.length === 0) && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                                        No hay movimientos registrados aún.
                                    </td>
                                </tr>
                            )}</tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
