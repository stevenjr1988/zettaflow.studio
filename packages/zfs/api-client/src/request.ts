import { type Audience, statusSchema } from "@zfs/contracts";
export async function status(base: string, name: Audience) {
  const response = await fetch(`${base}/${name}/v1/status`, {
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) throw new Error(`API returned ${response.status}`);
  const result = statusSchema.parse(await response.json());
  if (result.app !== name) throw new Error("Unexpected API response");
  return result;
}
