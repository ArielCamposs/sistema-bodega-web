import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'
import NewProductForm from '@/src/components/NewProductForm'
import Search from '@/src/components/Search'
import LogoutButton from '@/src/components/LogoutButton'
import ProductActions from '@/src/components/ProductActions'
import StockAdjustForm from '@/src/components/StockAdjustForm'
import ExportButton from '@/src/components/ExportButton'
import AlertBanner from '@/src/components/AlertBanner'
import MovementsChart from '@/src/components/MovementsChart'
import CategoryFilter from '@/src/components/CategoryFilter'

// --- NUEVO DISEÑO: TARJETAS DE ESTADÍSTICAS CON ICONOS ---
function StatsCards({ products }: { products: any[] }) {
  const totalSKUs = products.length

  const totalUnits = products.reduce((acc, p) => acc + (p.inventory?.[0]?.quantity || 0), 0)

  const totalValueNeto = products.reduce((acc, p) => {
    const stock = p.inventory?.[0]?.quantity || 0
    return acc + (p.net_price * stock)
  }, 0)

  const totalValueBruto = totalValueNeto * 1.19
  const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })

  // Helper de diseño para tarjetas
  const Card = ({ title, value, icon, colorClass, subtext }: any) => (
    <div className="bg-slate-50 p-5 rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 flex items-center gap-4 transition-transform hover:-translate-y-1 duration-300">
      <div className={`p-3 rounded-xl ${colorClass} bg-opacity-10 text-2xl`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</p>
        <h3 className="text-xl font-bold text-slate-800 mt-0.5">{value}</h3>
        {subtext && <p className="text-[10px] text-slate-400 mt-1">{subtext}</p>}
      </div>
    </div>
  )

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
      <Card
        title="Total Productos"
        value={totalSKUs}
        icon="📦"
        colorClass="bg-indigo-100 text-indigo-600"
        subtext="SKUs Activos"
      />
      <Card
        title="Stock Total"
        value={totalUnits}
        icon="📊"
        colorClass="bg-blue-100 text-blue-600"
        subtext="Unidades Físicas"
      />
      <Card
        title="Valor Neto"
        value={clp.format(totalValueNeto)}
        icon="💰"
        colorClass="bg-emerald-100 text-emerald-600"
        subtext="Costo Inversión"
      />
      <Card
        title="Venta Estimada"
        value={clp.format(totalValueBruto)}
        icon="💎"
        colorClass="bg-violet-100 text-violet-600"
        subtext="Valor con IVA"
      />
    </div>
  )
}

// --- DASHBOARD PRINCIPAL ---
export default async function Dashboard(props: {
  searchParams?: Promise<{ q?: string; category?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams?.q || '';
  const categoryId = searchParams?.category || '';

  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get(name: string) { return cookieStore.get(name)?.value } } }
  )

  // 1. Query de Productos
  let supabaseQuery = supabase
    .from('products')
    .select(`*, inventory(quantity)`)
    .order('created_at', { ascending: false })

  if (query) {
    supabaseQuery = supabaseQuery.or(`name.ilike.%${query}%,sku.ilike.%${query}%`)
  }

  if (categoryId) {
    supabaseQuery = supabaseQuery.eq('category_id', categoryId)
  }

  const { data: products } = await supabaseQuery

  // 2. Query de Entidades
  const { data: entities } = await supabase
    .from('entities')
    .select('*')
    .order('name')

  // 3. Query de Categorías (NUEVO)
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })

  // 4. NUEVA QUERY: Movimientos de los últimos 7 días para el gráfico
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const { data: recentMovements } = await supabase
    .from('movements')
    .select('created_at, type, quantity')
    .gte('created_at', sevenDaysAgo.toISOString())
    .order('created_at', { ascending: true })

  return (
    <div className="min-h-screen bg-slate-200 font-sans text-slate-900 pb-20 relative overflow-hidden">

      {/* FONDO CON IMAGEN (igual que login) */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: `url('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/b15dba28fb852e89ba252f5c6e2a84f3/4e01036e-cbd5-4eee-b219-0a9a1cedfb6d/c43a4c51.png')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Overlay oscuro */}
        <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-[2px]"></div>
      </div>

      {/* Contenido con z-index superior */}
      <div className="relative z-10">

        {/* --- NAVBAR SUPERIOR --- */}
        <nav className="bg-white/90 dark:bg-slate-900/90 border-b border-slate-200/50 dark:border-slate-700/50 sticky top-0 z-30 shadow-sm backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
                B
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300">
                Bodega Master
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/categories"
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-900 rounded-full transition-all border border-slate-200 dark:border-slate-700 hover:border-emerald-200"
              >
                <span>🏷️</span> Categorías
              </Link>
              <Link
                href="/kardex"
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-900 rounded-full transition-all border border-slate-200 dark:border-slate-700 hover:border-indigo-200"
              >
                <span>📋</span> Historial
              </Link>
              <Link
                href="/entities"
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-purple-50 hover:text-purple-600 dark:hover:bg-purple-900 rounded-full transition-all border border-slate-200 dark:border-slate-700 hover:border-purple-200"
              >
                <span>🏢</span> Empresas
              </Link>

              <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>

              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                <div className="w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-600 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  A
                </div>
                <LogoutButton />
              </div>
            </div>
          </div>
        </nav>


        <main className="max-w-7xl mx-auto px-6 py-8">

          {/* ALERTA INTELIGENTE */}
          {products && <div className="animate-in slide-in-from-top-4 duration-500"><AlertBanner products={products} /></div>}

          {/* TARJETAS DE ESTADÍSTICAS */}
          {products && products.length > 0 && <StatsCards products={products} />}

          {/* 👇 NUEVO: GRÁFICO DE MOVIMIENTOS */}
          {recentMovements && recentMovements.length > 0 && (
            <MovementsChart movements={recentMovements} />
          )}

          {/* BARRA DE ACCIONES PRINCIPAL */}
          <div className="flex flex-col lg:flex-row justify-between items-end lg:items-center gap-4 mb-8 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-slate-100/50 dark:border-slate-700/50">
            <div className="w-full lg:w-1/2 flex gap-4">
              <div className="flex-1">
                <h2 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase mb-2 tracking-wide">Buscar</h2>
                <Search />
              </div>
              <div className="w-48">
                <h2 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase mb-2 tracking-wide">Filtrar</h2>
                <CategoryFilter categories={categories || []} />
              </div>
            </div>

            <div className="flex gap-3">
              {/* Botón Exportar (solo si hay datos) */}
              {products && products.length > 0 && (
                <ExportButton products={products} />
              )}
            </div>
          </div>

          {/* SECCIÓN: AGREGAR PRODUCTO (Mejorada visualmente) */}
          <div className="mb-8">
            <NewProductForm categories={categories || []} />
          </div>

          {/* TABLA PRINCIPAL (Glassmorphic & Clean) */}
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">

            {/* Header de la Tabla */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex justify-between items-center">
              <h3 className="font-bold text-slate-700 dark:text-slate-300">Inventario Actual</h3>
              <span className="text-xs font-medium bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-md">
                {products?.length || 0} items
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">

                <thead className="bg-slate-50/50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">Img</th>
                    <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">Producto / SKU</th>
                    <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">Categoría</th>
                    <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 text-right">Precio Neto</th>
                    <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 text-right text-indigo-600 dark:text-indigo-400">P. Venta (+IVA)</th>
                    <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 text-center">Stock</th>
                    <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 text-center">Gestión</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  {products?.map((product) => {
                    const neto = product.net_price
                    const conIva = neto * 1.19
                    const stock = product.inventory?.[0]?.quantity || 0
                    const isCritical = stock <= product.min_stock
                    const isZero = stock === 0

                    // Encontrar categoría del producto
                    const category = categories?.find(c => c.id === product.category_id)

                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-indigo-50/30 dark:hover:bg-indigo-900/20 transition-colors duration-200 group"
                      >
                        {/* NUEVA CELDA DE IMAGEN */}
                        <td className="px-6 py-4 align-middle">
                          <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-2xl text-slate-300 dark:text-slate-600">📦</span> // Icono por defecto
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 align-middle">
                          <div className="flex flex-col">
                            <span className={`font-bold text-base ${isZero ? 'text-slate-400 line-through decoration-slate-300' : 'text-slate-800 dark:text-slate-200'}`}>
                              {product.name}
                            </span>
                            <span className="inline-flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                                {product.sku}
                              </span>
                              {isCritical && !isZero && (
                                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" title="Stock Crítico"></span>
                              )}
                            </span>
                          </div>
                        </td>

                        {/* CELDA DE CATEGORÍA */}
                        <td className="px-6 py-4 align-middle">
                          {category ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border"
                              style={{
                                backgroundColor: `${category.color}20`,
                                color: category.color,
                                borderColor: `${category.color}40`
                              }}>
                              <span>{category.icon}</span>
                              <span>{category.name}</span>
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 italic">Sin categoría</span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-right text-slate-500 dark:text-slate-400 font-mono text-sm align-middle">
                          {clp.format(neto)}
                        </td>

                        <td className="px-6 py-4 text-right font-bold text-slate-700 dark:text-slate-300 font-mono text-sm align-middle">
                          {clp.format(conIva)}
                        </td>

                        <td className="px-6 py-4 text-center align-middle">
                          <div className="flex justify-center">
                            <span className={`px-4 py-1.5 rounded-full text-sm font-bold shadow-sm border ${isZero
                              ? 'bg-red-50 text-red-600 border-red-100 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800'
                              : isCritical
                                ? 'bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800'
                                : 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800'
                              }`}>
                              {stock} u.
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 align-middle">
                          <div className="flex flex-col items-center gap-3 opacity-80 group-hover:opacity-100 transition-opacity">
                            {/* Controles de Stock */}
                            <div className="bg-white dark:bg-slate-800 p-1 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                              <StockAdjustForm productId={product.id} entities={entities || []} />
                            </div>

                            {/* Acciones CRUD */}
                            <ProductActions product={product} categories={categories || []} />
                          </div>
                        </td>
                      </tr>
                    )
                  })}

                  {(!products || products.length === 0) && (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-3xl">
                            🔍
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No se encontraron productos</h3>
                            <p className="text-slate-400">Intenta ajustar tu búsqueda o crea uno nuevo.</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>

      </div>
    </div>
  )
}
