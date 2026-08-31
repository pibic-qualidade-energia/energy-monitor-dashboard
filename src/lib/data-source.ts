export type DataSource = "mock" | "remote";

export function resolveDataSource(value?: string): DataSource {
  return value?.trim().toLowerCase() === "remote" ? "remote" : "mock";
}

export const DATA_SOURCE = resolveDataSource(process.env.NEXT_PUBLIC_DATA_SOURCE);

export const isRemoteDataSource = DATA_SOURCE === "remote";

export function selectDataService<T>(mockService: T, remoteService: T): T {
  return isRemoteDataSource ? remoteService : mockService;
}
