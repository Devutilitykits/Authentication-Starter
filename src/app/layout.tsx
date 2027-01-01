import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: { default: "AuthFlow — Authentication Starter", template: "%s | AuthFlow" }, description: "A modern Next.js authentication starter with social login, email verification, RBAC and protected routes." };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
