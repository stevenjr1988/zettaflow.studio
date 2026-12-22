import { getStatus } from "@zfs/api-client/server";
import { ConnectionPanel } from "../../../Status";

const Footer = async () => {
  const state = await getStatus("www").catch(() => {
    return null;
  });
  return (
    <footer className="mx-auto w-full max-w-5xl px-6 pb-8">
      <ConnectionPanel initial={!!state} />
    </footer>
  );
};
export default Footer;
