export type SortOrder = "asc" | "desc";

export interface Device {
  id: string;
  device_id: string;
  name: string | null;
  nominal_voltage: 220;
  is_active: boolean;
  api_key_prefix: string | null;
  api_key_created_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DevicePage {
  items: Device[];
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface DeviceCreate {
  device_id: string;
  name: string | null;
  nominal_voltage: 220;
}

export interface DeviceCredentials extends Device {
  api_key: string;
}

export interface DeviceUpdate {
  name?: string | null;
  nominal_voltage?: 220;
  is_active?: boolean;
}

export interface DeviceQuery {
  search?: string;
  is_active?: boolean;
  page?: number;
  page_size?: number;
  sort_order?: SortOrder;
}
