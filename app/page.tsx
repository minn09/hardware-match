import { BuildItem } from "@/components/BuildCardItem";
import HardwareBuilderClient from "@/components/HardwareBuilderClient";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function getData(endpoint: string): Promise<BuildItem[]> {
  const res = await fetch(`${API_URL}/${endpoint}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Error al obtener ${endpoint}`);
  return res.json();
}

export default async function Page() {
  const [cpus, motherboards, gpus, psus] = await Promise.all([
    getData('cpus'),
    getData('motherboards'),
    getData('gpus'),
    getData('psus')
  ]);

  return (
    <main className="p-6">
      <HardwareBuilderClient
        cpus={cpus}
        motherboards={motherboards}
        gpus={gpus}
        psus={psus}
      />
    </main>
  );
}
