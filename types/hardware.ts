// Solo para catalogo
export interface HardwareItem {
  id: string
  nombre: string
  precio: number
  type: "cpu" | "gpu" | "motherboard" | "psu"
  marca?: string // CPUs
  socket?: string // CPUs, Motherboards
  tdp?: string // CPUs
  consumo?: string // GPUs
  capacidad?: string // PSUs
}

// Solo para build
export interface BuildItem extends HardwareItem {
  quantity: number
}
