# Arquitectura de Hardware Match

> Análisis de alto nivel de la estructura real del proyecto, generada a partir de la lectura directa del código fuente.

## Stack

| Capa            | Tecnología           | Versión       |
| --------------- | -------------------- | ------------- |
| Framework       | Next.js (App Router) | 16.2.6        |
| Lenguaje        | TypeScript           | 5 (strict)    |
| UI              | React                | 19.2.4        |
| Estilos         | Tailwind CSS         | v4            |
| Componentes     | shadcn/ui            | v4.13.0       |
| API Mock        | json-server          | 1.0.0-beta.15 |
| Package Manager | pnpm                 | -             |

---

## Diagrama 1: Módulos y Dependencias

```mermaid
graph TD
    subgraph "Data Layer"
        JSSERVER["json-server<br/>localhost:4000"]
        DB["db.json<br/>cpus, motherboards, gpus, psus"]
    end

    subgraph "Shared Types"
        TYPES["types/hardware.ts<br/>HardwareItem + BuildItem"]
    end

    subgraph "Next.js Server Boundary"
        PAGE["app/page.tsx<br/>(Server Component)<br/>Fetch paralelo de 4 colecciones"]
    end

    subgraph "Client Boundary"
        HBC["HardwareBuilderClient.tsx<br/>Estado: buildItems[]<br/>Orquestador principal"]
        LS["localStorage<br/>hardware-builder-build"]
    end

    subgraph "Feature Components"
        HC["HardwareCard.tsx<br/>Catálogo de componentes"]
        BC["BuildCard.tsx<br/>Panel resumen del build"]
        BCI["BuildCardItem.tsx<br/>Item individual del build"]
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

    TYPES --> HC
    TYPES --> HBC
    TYPES --> BC
    TYPES --> BCI

    HBC <-->|"setItem / getItem"| LS

    HC -->|"usa"| BTN
    HC -->|"usa"| CARD
    HBC -->|"usa"| TABS
    BC -->|"usa"| CARD
    BCI -->|"usa"| BTN

    HC -.->|"onAdd(item)"| HBC
    BCI -.->|"onRemove(id)"| HBC

    HBC -->|"clase CSS"| UTILS
    PAGE -->|"clase CSS"| UTILS
    TP -->|"envuelve app"| PAGE
    GCSS -->|"tokens de color"| TP
```

### Qué hace cada capa

- **Data Layer**: `db.json` es un JSON plano con 4 colecciones (cpus, motherboards, gpus, psus). `json-server` lo expone como REST API en el puerto 4000. No hay base de datos real — es un mock para prototipar.

- **Shared Types**: `types/hardware.ts` define las dos interfaces del sistema. `HardwareItem` (catálogo) y `BuildItem` (agrega `quantity`). Es la fuente canónica de tipos: todos los componentes las importan desde acá, sin duplicaciones.

- **Server Boundary** (`page.tsx`): Server Component que hace `Promise.all` con 4 fetchs paralelos a json-server. Separa el acceso a datos del resto de la app. Recibe los datos crudos y los pasa como props hacia abajo.

- **Client Boundary** (`HardwareBuilderClient.tsx`): Donde empieza el mundo client-side. Recibe todo como props, maneja el estado de la build (`useState`), y orquesta qué se renderiza. Acá vive la lógica de negocio: agregar/quitar items (con dedup y cantidad), compatibilidad de socket, cálculo de consumo y precio total. La build se persiste en `localStorage` (`hardware-builder-build`) y se restaura al iniciar.

- **Feature Components**: `HardwareCard` renderiza un item del catálogo (con specs dinámicas según el tipo y botón de agregar). `BuildCard` es el panel lateral con el resumen (total, watts, alerta de exceso). `BuildCardItem` es un item individual del build (nombre, cantidad, subtotal, botón de eliminar).

- **UI Primitives**: shadcn/ui — componentes genéricos reutilizables (botón, card, tabs). Sin lógica de negocio.

- **Cross-Cutting**: Theme provider con hotkey `D` para toggle dark/light. `cn()` es el helper estándar de shadcn para merge de clases Tailwind.

### Reglas de negocio en el cliente

1. **Compatibilidad de socket**: CPU y motherboard deben compartir socket. Si uno de los dos no está en la build, la restricción no aplica (`isCompatible` devuelve `true` con valores `undefined`). Los items incompatibles se renderizan deshabilitados con el motivo.

2. **Consumo de energía**: se calcula `consumo * quantity` por item (solo GPUs tienen `consumo`). Si hay una PSU en la build, agregar una GPU que supere la capacidad queda deshabilitado, y el `BuildCard` muestra una alerta roja cuando el total excede los watts de la fuente. Sin PSU el límite se considera infinito.

3. **Dedup por cantidad**: agregar un item que ya existe incrementa su `quantity` en vez de duplicar la entrada.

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
    participant LS as localStorage
    participant SERVER as json-server
    participant DB as db.json

    Note over SERVER,DB: Startup (ya ocurrió antes)
    SERVER->>DB: Lee cpus, motherboards, gpus, psus

    Note over HBC: page.tsx (Server) ya fetchió<br/>y pasó props a HardwareBuilderClient<br/>HBC restaura la build desde localStorage

    User->>HC: Click "Agregar" en una CPU
    HC->>HBC: onAdd(item)
    HBC->>HBC: ¿item ya existe? → quantity + 1<br/>si no → agrega con quantity: 1
    HBC->>LS: setItem(build actualizada)
    HBC->>BC: re-render con items actualizados
    BC->>BCI: items.map() → renderiza cada item
    BCI-->>User: Muestra item con nombre, xN, subtotal, trash button

    Note over HBC: totalPrice y totalWatts se recalcularon<br/>vía reduce() en cada render<br/>¿totalWatts > capacidad PSU? → alerta roja

    User->>BCI: Click trash button
    BCI->>HBC: onRemove(id) → filter del array
    HBC->>LS: setItem(estado sin el item)
    HBC->>BC: re-render con item eliminado
    BC-->>User: Item desaparece, total se actualiza
```

### Explicación del flujo

1. **Startup**: json-server lee `db.json` y queda escuchando en `:4000`. Cuando llega la primera request, Next.js (Server Component) hace 4 fetchs paralelos y pasa todo como props al client component. En el cliente, `useState` inicializa la build desde `localStorage` si existe.

2. **Agregar**: El usuario hace click en "Agregar" → `HardwareCard` invoca `onAdd(item)`. El padre deduplica por `id`: si ya existe sumo 1 a `quantity`; si no, lo agrega con `quantity: 1`. Eso dispara re-render de todo el árbol hijo y persiste en `localStorage` vía `useEffect`.

3. **Quitar**: Misma mecánica pero al revés — `BuildCardItem` invoca `onRemove(id)` → el padre filtra el item del array → re-render + persist.

4. **Precio y watts totales**: No son estados separados, se calculan inline en cada render con `.reduce()`. Simple pero eficiente para este tamaño.

### Lo que NO está cubierto

- La compatibilidad valida solo **socket CPU ↔ motherboard** y **consumo GPU ↔ PSU**. No hay compatibilidad para RAM, almacenamiento ni otras familias.
- No hay validación de requisitos de la fuente contra CPU (solo se suma consumo de GPUs).
- No se puede guardar/compartir una build fuera del navegador (solo `localStorage`).

---

## Resumen

Estructura correcta para un prototipo Next.js 16 con App Router: Server Component para data fetching → Client Component para estado → componentes de presentación, con tipos compartidos centralizados en `types/hardware.ts`.

De los problemas originales ya resueltos:

- `BuildItem` duplicado → eliminado, única fuente en `types/hardware.ts` ✅
- `HardwareItem` muerto en `HardwareCard` → eliminado ✅
- Sin dedup al agregar → se incrementa `quantity` ✅
- Sin validación de compatibilidad → socket y potencia ✅

Pendiente:

- Mover los datos mock a fuentes reales o al menos limpiar `db.json` (`gpu-003` duplicado).
- Tipar `tdp` como número consistente con los datos.
- Definir límites de build (1 CPU, 1 motherboard, etc.).
- Llenar o eliminar `hooks/` y `public/`.
