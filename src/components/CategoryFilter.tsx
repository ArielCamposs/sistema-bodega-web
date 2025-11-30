'use client'

import { useRouter, useSearchParams } from 'next/navigation'

interface CategoryFilterProps {
    categories: any[]
}

export default function CategoryFilter({ categories }: CategoryFilterProps) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const currentCategory = searchParams.get('category') || ''

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const categoryId = e.target.value
        const params = new URLSearchParams(searchParams.toString())

        if (categoryId) {
            params.set('category', categoryId)
        } else {
            params.delete('category')
        }

        router.push(`/?${params.toString()}`)
    }

    return (
        <div className="relative">
            <select
                value={currentCategory}
                onChange={handleChange}
                className="appearance-none w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 py-2 pl-3 pr-8 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-sm"
            >
                <option value="">Todas las Categorías</option>
                {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.name}
                    </option>
                ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
            </div>
        </div>
    )
}
