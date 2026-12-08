import { type NextRequest, NextResponse } from "next/server";

export const proxy = (request: NextRequest) => NextResponse.next();
