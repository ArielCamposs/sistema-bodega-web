import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'
import CategoryForm from '../../src/components/CategoryForm'
import CategoryBadge from '../../src/components/CategoryBadge'
import LogoutButton from '../../src/components/LogoutButton'
import BotonCategoria from '@/src/components/BotonCategoria';
import DeleteCategoryButton from '@/src/components/DeleteCategoryButton'; // <--- Importa el nuevo componente

async function getCategories() {
    const cookieStore = await cookies()
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) { return cookieStore.get(name)?.value },
            },
        }
    )

    const { data: categories } = await supabase
        .from('categories')
        .select(`
            *,
            products:products(count)
        `)
        .order('name')

    return categories
}

export default async function CategoriesPage() {
    const categories = await getCategories()

    return (
        <div className="min-h-screen bg-slate-200 font-sans text-slate-900 pb-20 relative overflow-hidden">
            {/* ... (FONDO y NAVBAR igual que antes) ... */}

            {/* NAVBAR se mantiene igual... */}
            <div className="fixed inset-0 z-0" style={{ backgroundImage: `url('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/b15dba28fb852e89ba252f5c6e2a84f3/4e01036e-cbd5-4eee-b219-0a9a1cedfb6d/c43a4c51.png')`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-[2px]"></div>
            </div>

            <div className="relative z-10">
                <nav className="bg-white/90 dark:bg-slate-900/90 border-b border-slate-200/50 dark:border-slate-700/50 sticky top-0 z-30 shadow-sm backdrop-blur-md">
                    {/* ... Contenido del nav igual ... */}
                    <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Link href="/" className="flex items-center gap-2 group">
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md group-hover:scale-105 transition-transform">B</div>
                                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300">Bodega Master</span>
                            </Link>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link href="/" className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-900 rounded-full transition-all border border-slate-200 dark:border-slate-700 hover:border-indigo-200">
                                <span>📦</span> Inventario
                            </Link>
                            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
                            <LogoutButton />
                        </div>
                    </div>
                </nav>

                <main className="max-w-5xl mx-auto px-6 py-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-white mb-1">Categorías</h1>
                            <p className="text-slate-300 text-sm">Gestiona las categorías para organizar tus productos</p>
                            <BotonCategoria />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1">
                            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 sticky top-24">
                                <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Nueva Categoría</h2>
                                <CategoryForm />
                            </div>
                        </div>

                        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                            {categories?.map((cat) => (
                                <div key={cat.id} className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-slate-200/50 dark:border-slate-700/50 hover:shadow-md transition-shadow group relative">
                                    <div className="flex justify-between items-start mb-3">
                                        <CategoryBadge name={cat.name} color={cat.color} icon={cat.icon} size="md" />

                                        {/* AQUÍ USAMOS EL NUEVO COMPONENTE */}
                                        <DeleteCategoryButton id={cat.id} />

                                    </div>

                                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2 min-h-[2.5em]">
                                        {cat.description || 'Sin descripción'}
                                    </p>

                                    <div className="flex items-center justify-between text-xs font-medium text-slate-400 dark:text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-800">
                                        <span>ID: {cat.id}</span>
                                        <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-600 dark:text-slate-300">
                                            {cat.products?.[0]?.count || 0} productos
                                        </span>
                                    </div>
                                </div>
                            ))}

                            {(!categories || categories.length === 0) && (
                                <div className="col-span-full py-12 text-center text-slate-400 bg-white/50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-300">
                                    <div className="text-4xl mb-2">📂</div>
                                    <p>No hay categorías creadas aún.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}
