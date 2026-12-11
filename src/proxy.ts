import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/login") {
    const coursesUrl = request.nextUrl.clone();
    coursesUrl.pathname = "/courses";
    coursesUrl.search = "";
    return NextResponse.redirect(coursesUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login"],
};
