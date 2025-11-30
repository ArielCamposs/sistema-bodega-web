'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// Helper para conectar a Supabase desde el servidor
async function createServerSupabase() {
    const cookieStore = await cookies()
    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
                set(name: string, value: string, options: any) {
                    try {
                        cookieStore.set(name, value, options)
                    } catch (error) {
                        // Ignorar errores de cookies en Server Actions
                    }
                },
                remove(name: string, options: any) {
                    try {
                        cookieStore.set(name, '', options)
                    } catch (error) {
                        // Ignorar errores de cookies en Server Actions
                    }
                },
            },
        }
    )
}

// --- FUNCIÓN CORREGIDA DE STOCK (Ahora soporta Entity ID) ---
export async function updateStock(formData: FormData) {
    const supabase = await createServerSupabase()

    const productId = formData.get('productId')
    const quantity = parseInt(formData.get('quantity') as string)
    const type = formData.get('type') as 'IN' | 'OUT' // IN = Comprar, OUT = Vender

    // Capturamos el ID de la entidad (Proveedor/Cliente) si viene en el form
    const rawEntityId = formData.get('entityId')
    const entityId = rawEntityId && rawEntityId !== '' ? parseInt(rawEntityId as string) : null

    // 1. Auth Check: Asegurar que hay usuario
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuario no autenticado')

    // 2. Registrar Movimiento (Kardex)
    // Si hay entityId, asumimos que es una operación formal. Si no, es manual rápida.
    let description = type === 'IN' ? 'Ingreso Manual Rápido' : 'Venta Manual Rápida'

    if (entityId) {
        description = type === 'IN' ? 'Compra a Proveedor' : 'Venta a Cliente'
    }

    const { error: movError } = await supabase.from('movements').insert({
        product_id: productId,
        warehouse_id: 1, // Hardcodeado a Bodega Central
        quantity: quantity,
        type: type,
        user_id: user.id,
        description: description,
        entity_id: entityId // <--- GUARDAMOS LA RELACIÓN CON PROVEEDOR/CLIENTE
    })

    if (movError) throw new Error('Error al registrar movimiento: ' + movError.message)

    // 3. ACTUALIZACIÓN DE INVENTARIO (Lógica explicita Update/Insert)

    // Paso A: Buscar si ya existe stock para este producto en esta bodega
    const { data: existingStock, error: fetchError } = await supabase
        .from('inventory')
        .select('id, quantity')
        .eq('product_id', productId)
        .eq('warehouse_id', 1)
        .maybeSingle()

    if (fetchError) throw new Error('Error al leer inventario')

    const adjustment = type === 'IN' ? quantity : -quantity
    const currentQuantity = existingStock ? existingStock.quantity : 0
    const newQuantity = currentQuantity + adjustment

    if (newQuantity < 0) return { error: "No hay suficiente stock para esta salida" }

    if (existingStock) {
        // Si existe, hacemos UPDATE usando su ID único de inventario
        const { error: updateError } = await supabase
            .from('inventory')
            .update({ quantity: newQuantity })
            .eq('id', existingStock.id)

        if (updateError) throw new Error('Error al actualizar stock: ' + updateError.message)
    } else {
        // Si no existe, hacemos INSERT
        const { error: insertError } = await supabase
            .from('inventory')
            .insert({
                product_id: productId,
                warehouse_id: 1,
                quantity: newQuantity
            })

        if (insertError) throw new Error('Error al inicializar stock: ' + insertError.message)
    }

    revalidatePath('/')
    return { success: true }
}

// --- CREAR PRODUCTO ---
// ... (imports anteriores)

export async function createProduct(formData: FormData) {
    const supabase = await createServerSupabase()

    const name = formData.get('name') as string
    const sku = formData.get('sku') as string
    const net_price = parseFloat(formData.get('net_price') as string)
    const imageFile = formData.get('image') as File // <--- CAPTURAMOS EL ARCHIVO

    // Capturamos categoría
    const rawCategoryId = formData.get('category_id')
    const category_id = rawCategoryId && rawCategoryId !== '' ? parseInt(rawCategoryId as string) : null

    if (!name || !sku || !net_price) {
        return { error: 'Faltan datos obligatorios' }
    }

    // 0. VERIFICAR SI EL SKU YA EXISTE
    const { data: existingSku } = await supabase
        .from('products')
        .select('id')
        .eq('sku', sku)
        .maybeSingle()

    if (existingSku) {
        return { error: `El SKU "${sku}" ya existe en el sistema.` }
    }

    // 1. LOGICA DE SUBIDA DE IMAGEN
    let finalImageUrl = null

    if (imageFile && imageFile.size > 0) {
        // Crear nombre único: timestamp-nombrearchivo
        const fileName = `${Date.now()}-${imageFile.name.replace(/\s/g, '-')}`

        const { data: uploadData, error: uploadError } = await supabase
            .storage
            .from('products')
            .upload(fileName, imageFile, {
                cacheControl: '3600',
                upsert: false
            })

        if (uploadError) {
            console.error('Error subiendo imagen:', uploadError)
            // No detenemos el proceso, solo no guardamos imagen
        } else {
            // Obtener URL pública
            const { data: { publicUrl } } = supabase
                .storage
                .from('products')
                .getPublicUrl(fileName)

            finalImageUrl = publicUrl
        }
    }

    // 2. Insertar Producto (Ahora con image_url)
    const { data: product, error: prodError } = await supabase
        .from('products')
        .insert({
            name,
            sku,
            net_price,
            tax_rate: 19.00,
            image_url: finalImageUrl, // <--- GUARDAMOS LA URL
            category_id // <--- GUARDAMOS LA CATEGORÍA
        })
        .select()
        .single()

    if (prodError) return { error: `Error al crear producto: ${prodError.message}` }

    // 3. Inicializar inventario en 0
    await supabase.from('inventory').insert({
        product_id: product.id,
        warehouse_id: 1,
        quantity: 0
    })

    revalidatePath('/')
    return { success: true }
}


// --- BORRAR PRODUCTO ---
export async function deleteProduct(formData: FormData) {
    const supabase = await createServerSupabase()
    const productId = formData.get('productId')

    // Borrado en cascada manual (Inventory -> Movements -> Product)
    await supabase.from('inventory').delete().eq('product_id', productId)
    await supabase.from('movements').delete().eq('product_id', productId)

    const { error } = await supabase.from('products').delete().eq('id', productId)

    if (error) return { error: 'Error al borrar producto' }

    revalidatePath('/')
    return { success: true }
}

// --- EDITAR PRODUCTO ---
export async function editProduct(formData: FormData) {
    const supabase = await createServerSupabase()

    const id = formData.get('id')
    const name = formData.get('name') as string
    const sku = formData.get('sku') as string
    const net_price = parseFloat(formData.get('net_price') as string)
    const imageFile = formData.get('image') as File // <--- Capturamos archivo

    // Capturamos categoría
    const rawCategoryId = formData.get('category_id')
    const category_id = rawCategoryId && rawCategoryId !== '' ? parseInt(rawCategoryId as string) : null

    // Objeto base de actualización
    let updateData: any = { name, sku, net_price, category_id }

    // LOGICA DE SUBIDA (Solo si el usuario seleccionó una nueva foto)
    if (imageFile && imageFile.size > 0) {
        const fileName = `${Date.now()}-EDIT-${imageFile.name.replace(/\s/g, '-')}`

        const { error: uploadError } = await supabase
            .storage
            .from('products')
            .upload(fileName, imageFile, { upsert: false })

        if (!uploadError) {
            const { data: { publicUrl } } = supabase
                .storage
                .from('products')
                .getPublicUrl(fileName)

            // Agregamos la URL al objeto de actualización
            updateData.image_url = publicUrl
        }
    }

    // Ejecutamos el UPDATE con los datos (nombre, precio y quizás foto nueva)
    const { error } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', id)

    if (error) return { error: 'Error al actualizar' }

    revalidatePath('/')
    return { success: true }
}

// --- GESTIÓN DE ENTIDADES (Proveedores / Clientes) ---

export async function createEntity(formData: FormData) {
    const supabase = await createServerSupabase()

    const name = formData.get('name') as string
    const type = formData.get('type') as 'SUPPLIER' | 'CUSTOMER'
    const rut = formData.get('rut') as string // Opcional

    if (!name || !type) return { error: 'Faltan datos' }

    const { error } = await supabase
        .from('entities')
        .insert({ name, type, rut })

    if (error) return { error: 'Error al crear entidad: ' + error.message }

    revalidatePath('/entities') // Recargar la página de entidades
    revalidatePath('/')         // Recargar el dashboard (por el selector)
    return { success: true }
}

export async function deleteEntity(formData: FormData) {
    const supabase = await createServerSupabase()
    const id = formData.get('id')

    // OJO: Si borras un proveedor que ya tiene movimientos, Supabase te dará error por FK.
    // Lo correcto sería marcarlo como inactivo, pero para este MVP intentaremos borrar.
    const { error } = await supabase
        .from('entities')
        .delete()
        .eq('id', id)

    if (error) return { error: 'No se puede borrar (quizás tiene historial asociado)' }

    revalidatePath('/entities')
    revalidatePath('/')
    return { success: true }
}

// --- AUTENTICACIÓN ---

export async function login(formData: FormData) {
    const supabase = await createServerSupabase()
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        // Si falla, redirige al login con error
        return redirect('/login?message=Credenciales incorrectas')
    }

    revalidatePath('/', 'layout')
    redirect('/')
}

export async function signup(formData: FormData) {
    const supabase = await createServerSupabase()
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const { error } = await supabase.auth.signUp({
        email,
        password,
    })

    if (error) {
        return redirect('/login?message=Error al registrarse')
    }

    revalidatePath('/', 'layout')
    redirect('/')
}

// --- GESTIÓN DE CATEGORÍAS ---

export async function createCategory(formData: FormData) {
    const supabase = await createServerSupabase()

    const name = formData.get('name') as string
    const description = formData.get('description') as string
    const color = formData.get('color') as string
    const icon = formData.get('icon') as string

    if (!name) return { error: 'El nombre es obligatorio' }

    const { error } = await supabase
        .from('categories')
        .insert({ name, description, color, icon })

    if (error) return { error: 'Error al crear categoría: ' + error.message }

    revalidatePath('/')
    revalidatePath('/categories')
    return { success: true }
}

export async function updateCategory(formData: FormData) {
    const supabase = await createServerSupabase()

    const id = formData.get('id')
    const name = formData.get('name') as string
    const description = formData.get('description') as string
    const color = formData.get('color') as string
    const icon = formData.get('icon') as string

    if (!name) return { error: 'El nombre es obligatorio' }

    const { error } = await supabase
        .from('categories')
        .update({ name, description, color, icon })
        .eq('id', id)

    if (error) return { error: 'Error al actualizar categoría' }

    revalidatePath('/')
    revalidatePath('/categories')
    return { success: true }
}

export async function deleteCategory(formData: FormData) {
    const supabase = await createServerSupabase()
    const id = formData.get('id')

    // Los productos con esta categoría quedarán con category_id = NULL
    const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)

    if (error) return { error: 'Error al eliminar categoría' }

    revalidatePath('/')
    revalidatePath('/categories')
    return { success: true }
}
