// Solo para catalogo
export interface HardwareItem {
  id: string
  nombre: string
  precio: number
  type: "cpu" | "gpu" | "motherboard" | "psu"
  marca?: string // CPUs
  socket?: string // CPUs, Motherboards
  tdp?: string // CPUs
  consumo?: number // GPUs
  capacidad?: number // PSUs
}

// Solo para build
export interface BuildItem extends HardwareItem {
  quantity: number
}
