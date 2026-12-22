import "client-only";
import { status } from "./request";
export const getStatus = status.bind(null, "/_api_");
