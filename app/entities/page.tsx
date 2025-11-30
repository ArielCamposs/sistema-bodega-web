import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { deleteEntity } from '@/app/action'
import NewEntityForm from '@/src/components/NewEntityForm'

export default async function EntitiesPage() {
    const cookieStore = await cookies()
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { cookies: { get(name: string) { return cookieStore.get(name)?.value } } }
    )

    const { data: entities } = await supabase
        .from('entities')
        .select('*')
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
            <div className="max-w-4xl mx-auto relative z-10">

                {/* HEADER */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-white">Gestión de Empresas</h1>
                    <Link href="/" className="text-blue-400 hover:text-blue-300 text-sm font-medium bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                        ← Volver al inicio
                    </Link>
                </div>

                {/* FORMULARIO */}
                <NewEntityForm />

                {/* LISTADO */}
                <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50/50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 uppercase text-xs font-bold border-b border-slate-100 dark:border-slate-800">
                            <tr>
                                <th className="px-6 py-4">Nombre</th>
                                <th className="px-6 py-4">Tipo</th>
                                <th className="px-6 py-4">RUT</th>
                                <th className="px-6 py-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {entities?.map((ent) => (
                                <tr key={ent.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                                        {ent.name}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${ent.type === 'SUPPLIER'
                                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                                            : 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400'
                                            }`}>
                                            {ent.type === 'SUPPLIER' ? 'PROVEEDOR' : 'CLIENTE'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-mono text-xs">
                                        {ent.rut || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <form action={deleteEntity}>
                                            <input type="hidden" name="id" value={ent.id} />
                                            <button className="text-red-400 hover:text-red-600 text-xs font-bold underline">
                                                Eliminar
                                            </button>
                                        </form>
                                    </td>
                                </tr>
                            ))}

                            {(!entities || entities.length === 0) && (
                                <tr>
                                    <td colSpan={4} className="p-8 text-center text-slate-400">
                                        No hay empresas registradas.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

            </div>
        </div>
    )
}
