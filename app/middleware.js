import { NextResponse } from "next/server";
export function middleware(request) {
    // Add your admin route protection logic here
    const isAdminRoute = request.nextUrl.pathname.startsWith('/admin');
    if (isAdminRoute) {
        // Redirect to admin login if not authenticated
        // Full auth check happens inside the page using Firestore role
    }
    return NextResponse.next();
}
export const config = {
    matcher: ["/admin/:path*"],
};
