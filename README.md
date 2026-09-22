# Hardware Match

Configurador de builds de PC: armá tu equipo eligiendo componentes del catálogo (CPU, motherboard, GPU, PSU) con validación de compatibilidad, consumo de energía y precio total en tiempo real.

## Características

- **Catálogo de componentes** por tipo (CPU, Motherboard, GPU, PSU) servido por una API REST mock.
- **Compatibilidad de socket**: CPUs y motherboards incompatibles se deshabilitan automáticamente mostrando el motivo.
- **Cálculo de consumo**: suma total de watts comparada contra la capacidad de la fuente, con alerta visual y bloqueo de GPUs que excedan el límite.
- **Cantidades**: agregar un componente que ya está en el build incrementa su cantidad (sin duplicados).
- **Precio total** recalculado en tiempo real.
- **Persistencia local**: tu build se guarda en `localStorage` y sobrevive al recargar la página.
- **Tema claro/oscuro** con `next-themes` y atajo de teclado `D`.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router) |
| Lenguaje | TypeScript (strict) |
| UI | React 19 + Tailwind CSS v4 |
| Componentes | shadcn/ui |
| API (mock) | json-server |
| Package manager | pnpm |

## Puesta en marcha

```bash
# instalar dependencias
pnpm install

# levantar la API mock (puerto 4000)
pnpm api

# en otra terminal, levantar la app (http://localhost:3000)
pnpm dev
```

La URL de la API se puede cambiar con la variable de entorno `NEXT_PUBLIC_API_URL` (por defecto apunta a `http://localhost:4000`).

## Scripts

| Script | Descripción |
|---|---|
| `pnpm dev` | Servidor de desarrollo de Next.js |
| `pnpm api` | json-server sobre `db.json` en el puerto 4000 |
| `pnpm build` | Build de producción |
| `pnpm start` | Sirve el build de producción |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript sin emitir (`tsc --noEmit`) |
| `pnpm format` | Prettier sobre archivos TS/TSX |

## Estructura

```
app/                 # Server Component que fetchea las 4 colecciones
components/          # HardwareBuilderClient (orquestador cliente), catálogo, build
types/hardware.ts    # Modelos HardwareItem y BuildItem
db.json              # Catálogo mock (cpus, motherboards, gpus, psus)
docs/architecture.md # Documentación de arquitectura
```

## Arquitectura

Para el detalle de módulos, dependencias y el flujo de la operación principal, ver [docs/architecture.md](docs/architecture.md).

## Roadmap

- [ ] Validar datos del catálogo mock (hay un duplicado inconsistente en `gpus`).
- [ ] Agregar compatibilidad para más familias de componentes (RAM, almacenamiento).
- [ ] Definir límites y reglas de la build (máximo de items, 1 CPU, etc.).
- [ ] Opción de guardar/compartir builds (URLs o export).

## Licencia

MIT — ver [LICENSE](LICENSE).