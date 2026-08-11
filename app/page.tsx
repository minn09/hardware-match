import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import HardwareCard, { HardwareItem } from "@/components/HardwareCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function getData(endpoint: string): Promise<HardwareItem[]> {
  const res = await fetch(`${API_URL}/${endpoint}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Error al obtener ${endpoint}`);
  return res.json();
}

export default async function Page() {
  // Cargar todos los datos en paralelo
  const [cpus, motherboards, gpus, psus] = await Promise.all([
    getData('cpus'),
    getData('motherboards'),
    getData('gpus'),
    getData('psus')
  ]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6">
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
              <HardwareCard key={item.id} item={item} />
            ))}
          </TabsContent>

          <TabsContent value="motherboard" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {motherboards.map((item) => (
              <HardwareCard key={item.id} item={item} />
            ))}
          </TabsContent>

          <TabsContent value="gpu" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {gpus.map((item) => (
              <HardwareCard key={item.id} item={item} />
            ))}
          </TabsContent>

          <TabsContent value="psu" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {psus.map((item) => (
              <HardwareCard key={item.id} item={item} />
            ))}
          </TabsContent>
        </Tabs>
      </div>

      <div className="md:col-span-5">
        <h1 className="text-2xl font-bold mb-4">Build Actual</h1>
        {/* Aquí va el resumen del ensamble */}
      </div>
    </div>
  );
}
