'use client';

import BuildCard from "@/components/BuildCard";
import HardwareCard from "@/components/HardwareCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from 'react';
import { BuildItem } from './BuildCardItem';

interface HardwareBuilderClientProps {
  cpus: BuildItem[];
  motherboards: BuildItem[];
  gpus: BuildItem[];
  psus: BuildItem[];
}

export default function HardwareBuilderClient({
  cpus,
  motherboards,
  gpus,
  psus
}: HardwareBuilderClientProps) {
  const [buildItems, setBuildItems] = useState<BuildItem[]>([]);
  const totalPrice = buildItems.reduce((acc, item) => acc + item.precio, 0)

  const handleAddItem = (newItem: BuildItem) => {
    setBuildItems((prev) => [...prev, newItem]);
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
              <HardwareCard key={item.id} item={item} onAdd={handleAddItem} />
            ))}
          </TabsContent>

          <TabsContent value="motherboard" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {motherboards.map((item) => (
              <HardwareCard key={item.id} item={item} onAdd={handleAddItem} />
            ))}
          </TabsContent>

          <TabsContent value="gpu" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {gpus.map((item) => (
              <HardwareCard key={item.id} item={item} onAdd={handleAddItem} />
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
        <BuildCard items={buildItems} onRemove={handleRemoveItem} totalPrice={totalPrice} />
      </div>
    </div>
  );
}
