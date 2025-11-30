'use client'
import React from 'react'

interface CategoryBadgeProps {
    name: string
    color?: string
    icon?: string
    size?: 'sm' | 'md'
}

export default function CategoryBadge({ name, color = '#6b7280', icon = '📦', size = 'md' }: CategoryBadgeProps) {
    // Generamos un color de fondo con transparencia basado en el color principal
    const bgColor = `${color}20` // 20 es hex para ~12% de opacidad
    const borderColor = `${color}40` // 40 es hex para ~25% de opacidad

    const sizeClasses = size === 'sm'
        ? 'text-[10px] px-1.5 py-0.5 gap-1'
        : 'text-xs px-2.5 py-1 gap-1.5'

    return (
        <span
            className={`inline-flex items-center font-medium rounded-full border ${sizeClasses}`}
            style={{
                backgroundColor: bgColor,
                color: color,
                borderColor: borderColor
            }}
        >
            <span>{icon}</span>
            <span>{name}</span>
        </span>
    )
}
