import type { Device } from "../types";

export const mockDevices: Device[] = [
  {
    id: "72ac86ef-6a14-4fa8-bd96-9f2f625a0c01",
    device_id: "esp32-s3-001",
    name: "Bancada Laboratório",
    nominal_voltage: 220,
    is_active: true,
    api_key_prefix: "em_K8p4Wz12",
    api_key_created_at: "2026-06-28T10:00:00-03:00",
    created_at: "2026-06-28T10:00:00-03:00",
    updated_at: "2026-07-21T14:35:00-03:00",
  },
  {
    id: "72ac86ef-6a14-4fa8-bd96-9f2f625a0c02",
    device_id: "esp32-s3-002",
    name: "Quadro Administrativo",
    nominal_voltage: 220,
    is_active: true,
    api_key_prefix: "em_P9d2Lm77",
    api_key_created_at: "2026-06-29T09:00:00-03:00",
    created_at: "2026-06-29T09:00:00-03:00",
    updated_at: "2026-07-21T14:32:00-03:00",
  },
  {
    id: "72ac86ef-6a14-4fa8-bd96-9f2f625a0c03",
    device_id: "esp32-s3-003",
    name: "Área de Produção",
    nominal_voltage: 220,
    is_active: false,
    api_key_prefix: "em_R2n8Tc43",
    api_key_created_at: "2026-07-01T08:30:00-03:00",
    created_at: "2026-07-01T08:30:00-03:00",
    updated_at: "2026-07-21T11:10:00-03:00",
  },
];
