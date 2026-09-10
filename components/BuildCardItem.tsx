'use client';

import { BuildItem } from "@/types/hardware";
import { Trash } from 'lucide-react';
import { Button } from "./ui/button";

interface BuildItemProps {
  item: BuildItem;
  onRemove: (id: string) => void;
}

export default function BuildCardItem({ item, onRemove }: BuildItemProps) {
  return (
    <div>
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
        {item.type}
      </span>
      <div className='flex items-center justify-between gap-2'>
        <span className="text-lg font-bold leading-tight">
          {item.marca ? `${item.marca} | ${item.nombre}` : item.nombre}
        </span>
        <span>
          x{item.quantity}
        </span>
        <span>
          subtotal: {(item.precio * item.quantity).toFixed(2)}
        </span>
        <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
          ${item.precio.toFixed(2)}
        </span>
        <Button className='bg-accent-foreground' onClick={() => onRemove(item.id)}>
          <Trash />
        </Button>
      </div>
    </div>
  )
}
