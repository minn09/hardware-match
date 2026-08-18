'use client';
import { Card, CardFooter, CardHeader } from '@/components/ui/card';
import BuildCardItem from './BuildCardItem';
interface BuildItem {
  id: string;
  nombre: string;
  precio: number;
  type: 'cpu' | 'gpu' | 'motherboard' | 'psu';
  marca?: string;     // CPUs
  socket?: string;    // CPUs, Motherboards
  tdp?: string;       // CPUs
  consumo?: string;   // GPUs
  capacidad?: string; // PSUs
}
interface BuildItemProps {
  items: BuildItem[];
  onRemove: (id: string) => void;
  totalPrice: number
}
export default function BuildCard({ items, onRemove, totalPrice }: BuildItemProps) {
  return (
    <Card className="border p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="p-0">
        <div className="flex flex-col gap-5">
          {items.map((item) =>
            <BuildCardItem key={item.id} item={item} onRemove={onRemove} />
          )}
        </div>
      </CardHeader>
      <CardFooter className="p-0 flex justify-between items-center border-t">
        <span className="text-xs text-muted-foreground">Precio total</span>
        <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
          ${totalPrice.toFixed(2)}
        </span>
      </CardFooter>
    </Card>
  );
}
