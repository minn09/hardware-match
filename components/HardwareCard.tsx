'use client';
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { HardwareItem } from '@/types/hardware';
interface HardwareCardProps {
  item: HardwareItem;
  onAdd?: (item: HardwareItem) => void;
  disabled?: boolean
  disabledReason?: string
}
export default function HardwareCard({ item, onAdd, disabled, disabledReason }: HardwareCardProps) {
  // Construimos las especificaciones dinámicamente según las propiedades del objeto
  const specs: { label: string; value: string | number }[] = [];

  if (item.socket) specs.push({ label: 'Socket', value: item.socket });
  if (item.tdp) specs.push({ label: 'TDP', value: item.tdp });
  if (item.consumo) specs.push({ label: 'Consumo', value: item.consumo });
  if (item.capacidad) specs.push({ label: 'Capacidad', value: item.capacidad });

  return (
    <Card className="border p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="p-0">
        <div className="flex justify-between items-start gap-2">
          <div>
            {item.marca && (
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                {item.marca}
              </span>
            )}
            <CardTitle className="text-lg font-bold leading-tight">
              {item.nombre}
            </CardTitle>
          </div>
          <CardAction>
            <button
              onClick={() => onAdd?.(item)}
              disabled={disabled}
              className={`text-xs font-medium px-3 py-1.5 rounded-md transition-colors ${disabled
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer'
                }`}
            >
              {disabled ? (disabledReason ?? "No compatible") : "Agregar"}
            </button>
          </CardAction>
        </div>
      </CardHeader>

      {specs.length > 0 && (
        <CardContent className="p-0 py-2">
          <div className="flex flex-wrap text-sm text-muted-foreground">
            {specs.map((spec, index) => (
              <div key={index}>
                <span className="font-medium text-foreground">{spec.label}:</span>{' '}
                {spec.value}
              </div>
            ))}
          </div>
        </CardContent>
      )}

      <CardFooter className="p-0 flex justify-between items-center border-t">
        <span className="text-xs text-muted-foreground">Precio sugerido</span>
        <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
          ${item.precio.toFixed(2)}
        </span>
      </CardFooter>
    </Card>
  );
}
