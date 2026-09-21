'use client';
import { Card, CardFooter, CardHeader } from '@/components/ui/card';
import { BuildItem } from '@/types/hardware';
import BuildCardItem from './BuildCardItem';
interface BuildItemProps {
  items: BuildItem[];
  onRemove: (id: string) => void;
  totalPrice: number
  isTotalPowerExceeded: boolean
}
export default function BuildCard({ items, onRemove, totalPrice, isTotalPowerExceeded }: BuildItemProps) {
  return (
    <Card className="border p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="p-0">
        <div className="flex flex-col gap-5">
          {items.map((item) =>
            <BuildCardItem key={item.id} item={item} onRemove={onRemove} />
          )}
          {isTotalPowerExceeded && (
            <span className='text-red-500'>Alerta, Watts maximos excedidos</span>
          )}
        </div>
      </CardHeader>
      <CardFooter className="p-0 flex justify-between items-center border-t">
        <div>
          <div>
            <span className="text-xl text-muted-foreground">Precio total</span>
            <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
              ${totalPrice.toFixed(2)}
            </span>
          </div>
          <div>
            <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
              {items.reduce((acc, item) => acc + (item.consumo ? item.consumo * item.quantity : 0), 0)} W
            </span>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
