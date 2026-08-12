import { DeviceDetails } from "@/features/devices/components/DeviceDetails";

interface DevicePageProps {
  params: Promise<{ deviceId: string }>;
}

export default async function DevicePage({ params }: DevicePageProps) {
  const { deviceId } = await params;
  return <DeviceDetails deviceId={deviceId} />;
}
