import { createApiProxy } from "@zfs/api-client/server";

// Next.js exposes the encoded folder as /_api_/.
const forward = createApiProxy("www");

export {
  forward as GET,
  forward as POST,
  forward as PUT,
  forward as PATCH,
  forward as DELETE,
  forward as OPTIONS,
  forward as HEAD,
};
