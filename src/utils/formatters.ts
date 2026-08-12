export function formatDateTimeBR(value: string | Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Araguaina",
  }).format(new Date(value));
}

export function formatNullableValue(
  value: number | null | undefined,
  unit = "",
  digits = 2,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Indisponível";
  }

  const formattedValue = value.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${formattedValue}${unit ? ` ${unit}` : ""}`;
}

export const formatVoltage = (value: number | null) => formatNullableValue(value, "V");
export const formatCurrent = (value: number | null) => formatNullableValue(value, "A");
export const formatFrequency = (value: number | null) => formatNullableValue(value, "Hz");
export const formatPower = (value: number | null) => formatNullableValue(value, "W");
export const formatPowerFactor = (value: number | null) => formatNullableValue(value, "", 3);

export function toIsoWithTimezone(date: string): string {
  if (!date) {
    return "";
  }
  return new Date(`${date}T00:00:00-03:00`).toISOString();
}
