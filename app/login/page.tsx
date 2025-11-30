import { login, signup } from '../action'

export default function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden font-sans">

            {/* 1. IMAGEN DE FONDO GENERADA */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: `url('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/b15dba28fb852e89ba252f5c6e2a84f3/4e01036e-cbd5-4eee-b219-0a9a1cedfb6d/c43a4c51.png')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                {/* Capa oscura para asegurar que el texto se lea bien (Overlay) */}
                <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-[2px]"></div>
            </div>

            {/* 2. TARJETA DE LOGIN */}
            <div className="relative z-10 bg-white/90 dark:bg-slate-900/90 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-md">

                {/* Cabecera */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-slate-700 rounded-2xl shadow-lg mb-4 transform rotate-3 hover:rotate-0 transition-transform duration-300">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">Bodega Master</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 font-medium">Gestión inteligente de inventario</p>
                </div>

                {/* Formulario */}
                <form className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5 ml-1">Correo</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            placeholder="admin@bodega.cl"
                            className="block w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white/50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all shadow-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5 ml-1">Contraseña</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            placeholder="••••••••"
                            className="block w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white/50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all shadow-sm"
                        />
                    </div>

                    <div className="pt-4 flex flex-col gap-3">
                        <button
                            type="submit"
                            formAction={login}
                            className="w-full py-3 px-4 rounded-xl shadow-lg shadow-blue-600/20 text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-slate-700 hover:from-blue-700 hover:to-slate-800 transform hover:-translate-y-0.5 transition-all duration-200"
                        >
                            Ingresar al Sistema
                        </button>

                        <button
                            type="submit"
                            formAction={signup}
                            className="w-full py-3 px-4 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-600 transition-all"
                        >
                            Crear Cuenta
                        </button>
                    </div>
                </form>

                <div className="mt-8 text-center border-t border-slate-200 dark:border-slate-700 pt-4">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">Sistema Seguro v1.0</p>
                </div>
            </div>
        </div>
    )
}
