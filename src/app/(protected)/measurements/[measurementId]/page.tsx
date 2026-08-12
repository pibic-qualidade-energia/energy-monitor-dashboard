import { MeasurementDetails } from "@/features/measurements/components/MeasurementDetails";

interface MeasurementPageProps {
  params: Promise<{ measurementId: string }>;
}

export default async function MeasurementPage({ params }: MeasurementPageProps) {
  const { measurementId } = await params;
  return <MeasurementDetails measurementId={measurementId} />;
}
