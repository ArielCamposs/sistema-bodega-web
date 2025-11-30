'use client'

import { useSearchParams, usePathname, useRouter } from 'next/navigation'

export default function Search() {
    const searchParams = useSearchParams()
    const pathname = usePathname()
    const { replace } = useRouter()

    function handleSearch(term: string) {
        const params = new URLSearchParams(searchParams)
        if (term) {
            params.set('q', term)
        } else {
            params.delete('q')
        }
        replace(`${pathname}?${params.toString()}`)
    }

    return (
        <div className="mb-4">
            <label className="sr-only">Buscar</label>
            <input
                className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-4 text-sm outline-2 placeholder:text-gray-500"
                placeholder="Buscar por nombre o ID"
                onChange={(e) => {
                    handleSearch(e.target.value)
                }}
                defaultValue={searchParams.get('q')?.toString()}
            />
        </div>
    )
}
