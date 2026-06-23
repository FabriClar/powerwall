# ChargeHub Design System

## 1. Principios de Diseño

1. **Confiabilidad ante todo**: El diseño debe transmitir seguridad y precisión en la información de disponibilidad, ubicación y estado de carga.
2. **Claridad sin fricciones**: Interfaz directa y sin complejidades innecesarias; el usuario debe encontrar y acceder a un punto de carga en máximo 3 pasos.
3. **Accesibilidad inclusiva**: Diseño adaptado para usuarios con diferentes niveles de alfabetización digital y técnica.
4. **Confianza corporativa**: Estética profesional que refleje madurez del sector y solidez operacional.
5. **Espaciosidad respirable**: Uso generoso de whitespace para reducir cognitive load y mejorar la experiencia en dispositivos móviles.

## 2. Paleta de Color (Modo Claro)

### Colores Primarios
- **Primario Principal**: `#0066CC` (Azul corporativo confiable, accesible)
- **Primario Oscuro**: `#004A99` (Para estados activos, hover)
- **Primario Claro**: `#E6F0FF` (Para fondos y estados deshabilitados)

### Colores de Superficies
- **Fondo Principal**: `#FFFFFF`
- **Fondo Secundario**: `#F5F7FA` (Tarjetas, paneles)
- **Fondo Terciario**: `#EAEEF5` (Separadores, bordes sutiles)

### Colores Neutrales
- **Texto Principal**: `#1A1A1A` (Alto contraste)
- **Texto Secundario**: `#616161` (Metadatos, labels)
- **Texto Terciario**: `#9E9E9E` (Hints, estados deshabilitados)
- **Bordes**: `#DCDCE0`

### Colores Semánticos
- **Éxito**: `#00A854` (Recarga activa, disponibilidad)
- **Advertencia**: `#FAAD14` (Batería baja, ocupado pronto)
- **Error**: `#F5222D` (No disponible, fallo de pago)
- **Información**: `#1890FF` (Notificaciones, datos relevantes)

## 3. Tipografía

### Familias Sugeridas
- **Primaria**: Inter, Segoe UI, -apple-system (Sans moderna, clara)
- **Secundaria**: Roboto, Source Sans Pro (Fallback compatible)

### Escala Tipográfica
- **Display (H1)**: 32px / 40px, Weight 700, Letter-spacing -0.5px
- **Heading 2 (H2)**: 24px / 32px, Weight 700
- **Heading 3 (H3)**: 18px / 28px, Weight 600
- **Body Large**: 16px / 24px, Weight 400 (Contenido principal)
- **Body Standard**: 14px / 20px, Weight 400 (Cuerpo estándar)
- **Body Small**: 12px / 16px, Weight 400 (Labels, hints)
- **Button**: 14px / 20px, Weight 600, Text-transform uppercase si aplica

## 4. Densidad de Interfaz (Espaciosa)

### Spacing Scale
- **xs**: 4px
- **sm**: 8px
- **md**: 16px (espaciado estándar)
- **lg**: 24px (secciones principales)
- **xl**: 32px (separadores de contenido)
- **xxl**: 48px (espacios entre bloques mayores)

### Layout & Padding
- **Márgenes de contenedor principal**: 24px (mobile), 32px (tablet/desktop)
- **Padding interno de tarjetas**: 20px
- **Gap entre elementos en grid**: 16px

### Radio de Bordes (Radius Scale)
- **sm**: 4px (inputs pequeños, detalles)
- **md**: 8px (botones, inputs estándar)
- **lg**: 12px (tarjetas, paneles)
- **xl**: 16px (modal, elementos destacados)
- **full**: 9999px (pills, avatares)

## 5. Design Tokens Esenciales

### Sombras (Elevación)
- **Nivel 1** (Superficies sutiles): `0 1px 3px rgba(0,0,0,0.08)`
- **Nivel 2** (Tarjetas, dropdowns): `0 4px 8px rgba(0,0,0,0.12)`
- **Nivel 3** (Modales, popups): `0 12px 24px rgba(0,0,0,0.16)`

### Componentes Principales

#### Botones
- **Primary Button**: bg-0066CC, text-white, padding 12px 24px, radius-md, height 44px (touch target)
- **Secondary Button**: bg-F5F7FA, text-0066CC, border 1px #DCDCE0, padding 12px 24px, radius-md
- **Tertiary Button**: text-0066CC, no background, no border
- **Disabled State**: opacity 50%, cursor not-allowed

#### Inputs
- **Height**: 44px (mobile friendly)
- **Padding**: 12px 16px
- **Border**: 1px #DCDCE0
- **Border Radius**: 8px
- **Focus**: border-color #0066CC, box-shadow 0 0 0 3px #E6F0FF
- **Placeholder**: color #9E9E9E

#### Tarjetas de Punto de Carga
- **Padding**: 20px
- **Margin Bottom**: 16px
- **Background**: #FFFFFF
- **Border**: 1px #EAEEF5
- **Border Radius**: 12px
- **Shadow**: Nivel 1
- **Hover State**: Shadow Nivel 2, bg-F5F7FA sutil

#### Estados de Disponibilidad
- **Disponible**: Indicador #00A854, ícono checkmark
- **En carga**: Indicador #1890FF, ícono cargando
- **No disponible**: Indicador #F5222D, ícono bloqueo
- **Pronto ocupado**: Indicador #FAAD14, ícono alerta

### Transiciones
- **Duración estándar**: 200ms
- **Easing**: cubic-bezier(0.4, 0, 0.2, 1) (Material Design)
- **Propiedades animadas**: background-color, border-color, box-shadow, opacity

## 6. Espaciado Aplicado a Layouts

### Pantalla Principal (Búsqueda + Mapa)
- Header: padding 16px, spacing 16px
- Barra de búsqueda: margin-bottom 24px
- Listado de tarjetas: gap 16px, margin 0 0 32px 0

### Detalles de Punto de Carga
- Imagen principal: full width, margin-bottom 24px
- Nombre y dirección: padding 20px, spacing 12px entre elementos
- Información técnica: padding 16px, background #F5F7FA, radius 12px, spacing 16px
- Botón de acción: full width, margin-top 24px, margin-bottom 16px

## 7. Modo Oscuro (Futuro, no implementado en esta versión)
- Placeholder para escalabilidad futura

---

**Nota**: Este design system está optimizado para consumidor general (B2C), modo claro, estética corporativa moderna con énfasis en confiabilidad y accesibilidad. Todos los valores de spacing están diseñados con interfaz espaciosa en mente, garantizando legibilidad y reduciendo fricción de interacción.