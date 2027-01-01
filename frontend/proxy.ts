import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const hostname = request.nextUrl.hostname.toLowerCase();
  const platformHost = new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ).hostname.toLowerCase();
  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === platformHost ||
    request.nextUrl.pathname.startsWith("/dashboard") ||
    request.nextUrl.pathname.startsWith("/api") ||
    request.nextUrl.pathname.startsWith("/u/")
  ) {
    return NextResponse.next();
  }

  const apiBase =
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

  try {
    const response = await fetch(
      `${apiBase}/portfolio/domain/resolve?hostname=${encodeURIComponent(hostname)}`,
      { cache: "no-store" },
    );
    if (!response.ok) return NextResponse.next();
    const json = await response.json() as {
      success: boolean;
      data?: { username: string };
    };
    if (!json.data?.username) return NextResponse.next();

    const destination = request.nextUrl.clone();
    destination.pathname =
      destination.pathname === "/"
        ? `/u/${encodeURIComponent(json.data.username)}`
        : `/u/${encodeURIComponent(json.data.username)}${destination.pathname}`;
    return NextResponse.rewrite(destination);
  } catch {
    return NextResponse.next();
  }
}
