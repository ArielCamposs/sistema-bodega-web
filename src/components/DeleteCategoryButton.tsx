'use client';

import { deleteCategory } from '@/app/action'; // ⚠️ Ajusta esta ruta si tu action está en otro lado
import { useFormStatus } from 'react-dom';

export default function DeleteCategoryButton({ id }: { id: string }) {
    const { pending } = useFormStatus();

    const handleSubmit = (e: React.FormEvent) => {
        // Aquí interceptamos el envío para mostrar la alerta
        if (!confirm('¿Estás seguro? Los productos de esta categoría quedarán sin clasificar.')) {
            e.preventDefault(); // Cancela el envío si el usuario dice "No"
        }
    };

    return (
        <form
            action={deleteCategory}
            onSubmit={handleSubmit} // Usamos onSubmit en lugar de onClick en el botón
        >
            <input type="hidden" name="id" value={id} />

            <button
                type="submit"
                disabled={pending}
                className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 disabled:opacity-50"
                title="Eliminar categoría"
            >
                {pending ? '...' : '🗑️'}
            </button>
        </form>
    );
}
