import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      }
    }
  });

  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const redirectTo = (destination: string) => {
    const next = NextResponse.redirect(new URL(destination, request.url));
    response.cookies.getAll().forEach(cookie => next.cookies.set(cookie));
    return next;
  };

  if (user) {
    if (["/", "/properties", "/about", "/contact", "/policies"].includes(path)) {
      return redirectTo(path === "/properties" ? "/account/properties" : "/account");
    }
    if (path === "/login" || path === "/register") return redirectTo("/account");
  } else {
    if (path.startsWith("/properties/")) {
      return redirectTo(`/login?next=${encodeURIComponent(path + request.nextUrl.search)}`);
    }
    if (path === "/properties") return redirectTo("/login?next=%2Faccount%2Fproperties");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};
