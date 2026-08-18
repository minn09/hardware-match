# Arquitectura de Hardware Match

> Análisis de alto nivel de la estructura real del proyecto, generada a partir de la lectura directa del código fuente.

## Stack

| Capa | Tecnología | Versión |
|---|---|---|
| Framework | Next.js (App Router) | 16.2.6 |
| Lenguaje | TypeScript | 5 (strict) |
| UI | React | 19.2.4 |
| Estilos | Tailwind CSS | v4 |
| Componentes | shadcn/ui (base-vega) | v4.13.0 |
| API Mock | json-server | 1.0.0-beta.15 |
| Package Manager | pnpm | - |

---

## Diagrama 1: Módulos y Dependencias

```mermaid
graph TD
    subgraph "Data Layer"
        JSSERVER["json-server<br/>localhost:4000"]
        DB["db.json<br/>cpus, motherboards, gpus, psus"]
    end

    subgraph "Next.js Server Boundary"
        PAGE["app/page.tsx<br/>(Server Component)<br/>Fetch paralelo de 4 colecciones"]
    end

    subgraph "Client Boundary"
        HBC["HardwareBuilderClient.tsx<br/>Estado: buildItems[]<br/>Orquestador principal"]
    end

    subgraph "Feature Components"
        HC["HardwareCard.tsx<br/>Catálogo de componentes"]
        BC["BuildCard.tsx<br/>Panel resumen del build"]
        BCI["BuildCardItem.tsx<br/>Item individual + interfaz BuildItem"]
    end

    subgraph "UI Primitives (shadcn/ui)"
        BTN["button.tsx"]
        CARD["card.tsx"]
        TABS["tabs.tsx"]
    end

    subgraph "Cross-Cutting"
        TP["theme-provider.tsx<br/>next-themes + hotkey D"]
        UTILS["lib/utils.ts<br/>cn()"]
        GCSS["globals.css<br/>Tailwind v4 + tokens"]
    end

    JSSERVER -->|"API REST"| PAGE
    DB -.->|"json-server lee"| JSSERVER
    PAGE -->|"props: cpus[], motherboards[], gpus[], psus[]"| HBC
    HBC -->|"render por tab"| HC
    HBC -->|"render build"| BC
    BC -->|"items.map()"| BCI

    HC -->|"usa"| BTN
    HC -->|"usa"| CARD
    HBC -->|"usa"| TABS
    BC -->|"usa"| CARD
    BCI -->|"usa"| BTN

    HC -.->|"onAdd(item)"| HBC
    BCI -.->|"onRemove(id)"| HBC

    HC -.->|"type: BuildItem"| BCI
    BC -.->|"type: BuildItem"| BCI

    HBC -->|"clase CSS"| UTILS
    PAGE -->|"clase CSS"| UTILS
    TP -->|"envuelve app"| PAGE
    GCSS -->|"tokens de color"| TP
```

### Qué hace cada capa

- **Data Layer**: `db.json` es un JSON plano con 4 colecciones (cpus, motherboards, gpus, psus). `json-server` lo expone como REST API en el puerto 4000. No hay base de datos real — es un mock para prototipar.

- **Server Boundary** (`page.tsx`): Server Component que hace `Promise.all` con 4 fetchs paralelos a json-server. Separa el acceso a datos del resto de la app. Recibe los datos crudos y los pasa como props hacia abajo.

- **Client Boundary** (`HardwareBuilderClient.tsx`): Donde empieza el mundo client-side. Recibe todo como props, maneja el estado de la build (`useState`), y orquesta qué se renderiza. Acá vive la lógica de negocio: agregar/quitar items, calcular el precio total.

- **Feature Components**: `HardwareCard` renderiza un item del catálogo. `BuildCard` es el panel lateral con el resumen. `BuildCardItem` es un item individual del build Y es donde se define la interfaz `BuildItem` (la moneda del sistema).

- **UI Primitives**: shadcn/ui — componentes genéricos reutilizables (botón, card, tabs). Sin lógica de negocio.

- **Cross-Cutting**: Theme provider con hotkey `D` para toggle dark/light. `cn()` es el helper estándar de shadcn para merge de clases Tailwind.

### Dependencias que rompen la dirección esperada

Las flechas punteadas de tipo (`HC -.-> BCI` y `BC -.-> BCI`) muestran que los feature components importan la interfaz `BuildItem` desde `BuildCardItem.tsx`. La interfaz vive en un componente específico pero la necesitan componentes hermanos. No es un anti-patrón grave, pero idealmente las interfaces compartidas deberían vivir en un archivo `types/` dedicado, no atadas a un componente.

### Cosas raras

1. **`HardwareItem` muerto** en `HardwareCard.tsx`: Se exporta una interfaz `HardwareItem` que nadie importa. Es código muerto.

2. **`BuildItem` duplicado**: Se define en `BuildCardItem.tsx` (la canónica, exportada) Y en `BuildCard.tsx` (redeclaración local). Si mañana cambiás un campo en uno y no en el otro, tenés un tipo fantasma.

3. **Sin protección de duplicados**: Puedes agregar el mismo componente 2 veces a la build.

4. **Directorios vacíos**: `hooks/` y `public/` existen pero están vacíos.

---

## Diagrama 2: Flujo de la Operación Principal

La operación más representativa de esta app es **agregar un componente al build**.

```mermaid
sequenceDiagram
    participant User
    participant HC as HardwareCard
    participant HBC as HardwareBuilderClient
    participant BC as BuildCard
    participant BCI as BuildCardItem
    participant SERVER as json-server
    participant DB as db.json

    Note over SERVER,DB: Startup (ya ocurrió antes)
    SERVER->>DB: Lee cpus, motherboards, gpus, psus

    Note over HBC: page.tsx (Server) ya fetchió<br/>y pasó props a HardwareBuilderClient

    User->>HC: Click "Agregar" en una CPU
    HC->>HBC: onAdd(item) → setBuildItems([...prev, item])
    HBC->>BC: re-render con items actualizados
    BC->>BCI: items.map() → renderiza cada item
    BCI-->>User: Muestra item con nombre, precio, trash button

    Note over HBC: totalPrice se recalcula<br/>buildItems.reduce((sum, i) => sum + i.precio, 0)

    User->>BCI: Click trash button
    BCI->>HBC: onRemove(id) → setBuildItems(prev.filter(...))
    HBC->>BC: re-render con item eliminado
    BC-->>User: Item desaparece, total se actualiza
```

### Explicación del flujo

1. **Startup**: json-server lee `db.json` y queda escuchando en `:4000`. Cuando llega la primera request, Next.js (Server Component) hace 4 fetchs paralelos y pasa todo como props al client component.

2. **Agregar**: El usuario hace click en "Agregar" → `HardwareCard` invoca `onAdd(item)` que es un callback que viene de `HardwareBuilderClient`. El padre actualiza su estado con `setBuildItems`, lo que provoca re-render de todo el árbol hijo. `BuildCard` recibe los items actualizados y `BuildCardItem` los renderiza.

3. **Quitar**: Misma mecánica pero al revés — `BuildCardItem` invoca `onRemove(id)` → el padre filtra el item del array → re-render.

4. **Precio total**: No es un state separado, se calcula inline en cada render con `.reduce()`. Simple pero eficiente para este tamaño.

### Lo que NO está en el flujo

No hay validación de compatibilidad. Podés agregar un Intel CPU con socket LGA1700 y una motherboard AM5 sin que la app diga nada. `today.md` tiene esto como TODO pendiente.

---

## Resumen

Estructura correcta para un prototipo Next.js 16 con App Router: Server Component para data fetching → Client Component para estado → componentes de presentación.

Cosas a arreglar ya:
- Mover `BuildItem` a un archivo `types/build.ts` y eliminar las duplicaciones
- Eliminar `HardwareItem` muerto de `HardwareCard.tsx`
- Agregar dedup al agregar un componente que ya está en la build
