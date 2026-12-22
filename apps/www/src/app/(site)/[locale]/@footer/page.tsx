import { getStatus } from "@zfs/api-client/server";
import { Connection } from "../../../Connection";
export default async function Footer() {
  const state = await getStatus("www").catch(() => null);
  return (
    <footer className="w-full mx-auto max-w-5xl px-6 pb-8">
      <Connection initial={!!state} />
    </footer>
  );
}
