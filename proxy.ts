import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decryptAdminSessionEdge } from "@/lib/admin-session-edge";

export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;

  if (!path.startsWith("/admin")) return NextResponse.next();
  if (path === "/admin/login") return NextResponse.next();

  const token = req.cookies.get("admin_session")?.value;
  const session = await decryptAdminSessionEdge(token);

  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", req.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
