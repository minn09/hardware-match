'use client';

import BuildCard from "@/components/BuildCard";
import HardwareCard from "@/components/HardwareCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BuildItem, HardwareItem } from '@/types/hardware';
import { useEffect, useState } from 'react';

interface HardwareBuilderClientProps {
  cpus: HardwareItem[];
  motherboards: HardwareItem[];
  gpus: HardwareItem[];
  psus: HardwareItem[];
}
const STORAGE_KEY = 'hardware-builder-build';

export default function HardwareBuilderClient({
  cpus,
  motherboards,
  gpus,
  psus
}: HardwareBuilderClientProps) {
  const [buildItems, setBuildItems] = useState<BuildItem[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(buildItems));
  }, [buildItems]);

  const totalPrice = buildItems.reduce((acc, item) => acc + item.precio * item.quantity, 0)
  const totalWattsConsumed = buildItems.reduce((acc, item) => {
    return acc + (item.consumo ? item.consumo * item.quantity : 0);
  }, 0)
  const psuItem = buildItems.find((item) => item.type === 'psu' || item.capacidad)
  const maxPsuWatts = psuItem ? Number(psuItem.capacidad) : Infinity
  const cpuItem = buildItems.find((item) => item.type === 'cpu')
  const motherboardItem = buildItems.find((item) => item.type === 'motherboard')

  function isCompatible(itemA: HardwareItem | undefined, itemB: HardwareItem | undefined): boolean {
    if ((itemA === undefined) || (itemB === undefined)) {
      return true
    }
    return itemA.socket === itemB.socket
  }

  function isTotalPowerExceeded(): boolean {
    return totalWattsConsumed > maxPsuWatts
  }

  const handleAddItem = (newItem: HardwareItem) => {
    setBuildItems((prev) => {
      const existingItem = prev.find((item) => item.id === newItem.id);
      if (existingItem) {
        return prev.map((item) => item.id === newItem.id ? { ...item, quantity: item.quantity + 1 } : item)
      }
      return [...prev, { ...newItem, quantity: 1 }]
    });
  };

  const handleRemoveItem = (id: string) => {
    setBuildItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      <div className="md:col-span-7">
        <h1 className="text-2xl font-bold mb-4">Catálogo de Componentes</h1>

        <Tabs defaultValue="cpu" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="cpu">CPU</TabsTrigger>
            <TabsTrigger value="motherboard">Motherboards</TabsTrigger>
            <TabsTrigger value="gpu">GPU</TabsTrigger>
            <TabsTrigger value="psu">PSU</TabsTrigger>
          </TabsList>

          <TabsContent value="cpu" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {cpus.map((item) => (
              <HardwareCard key={item.id} item={item} onAdd={handleAddItem} disabled={!isCompatible(item, motherboardItem)} disabledReason={`Socket no compatible, necesitas: ${motherboardItem?.socket}`} />
            ))}
          </TabsContent>

          <TabsContent value="motherboard" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {motherboards.map((item) => (
              <HardwareCard key={item.id} item={item} onAdd={handleAddItem} disabled={!isCompatible(item, cpuItem)} disabledReason={`Socket no compatible, necesitas: ${cpuItem?.socket}`} />
            ))}
          </TabsContent>

          <TabsContent value="gpu" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {gpus.map((item) => (
              <HardwareCard key={item.id} item={item} onAdd={handleAddItem} disabled={maxPsuWatts !== Infinity && (totalWattsConsumed + (item.consumo || 0)) > maxPsuWatts} disabledReason="Exceso de watts" />
            ))}
          </TabsContent>

          <TabsContent value="psu" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {psus.map((item) => (
              <HardwareCard key={item.id} item={item} onAdd={handleAddItem} />
            ))}
          </TabsContent>
        </Tabs>
      </div>

      <div className="md:col-span-5">
        <h1 className="text-2xl font-bold mb-4">Build Actual</h1>
        {buildItems.length === 0 ? (
          <p className="text-gray-500">No hay componentes en tu build.</p>
        ) : (
          <BuildCard items={buildItems} onRemove={handleRemoveItem} totalPrice={totalPrice} isTotalPowerExceeded={isTotalPowerExceeded()} />
        )}
      </div>
    </div>
  );
}
