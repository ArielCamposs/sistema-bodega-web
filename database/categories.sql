-- Crear tabla de categorías
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  color VARCHAR(7) DEFAULT '#6366f1',
  icon VARCHAR(50) DEFAULT '📦',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Agregar columna category_id a productos
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL;

-- Insertar categorías predeterminadas
INSERT INTO categories (name, description, color, icon) VALUES
  ('Alimentos', 'Productos alimenticios y comestibles', '#10b981', '🍎'),
  ('Limpieza', 'Productos de limpieza y aseo', '#3b82f6', '🧴'),
  ('Herramientas', 'Herramientas y equipos', '#f59e0b', '🔧'),
  ('Embalaje', 'Materiales de embalaje y empaque', '#8b5cf6', '📦'),
  ('Oficina', 'Artículos de oficina y papelería', '#ec4899', '🏢'),
  ('Otros', 'Productos sin categoría específica', '#6b7280', '🎨')
ON CONFLICT (name) DO NOTHING;
