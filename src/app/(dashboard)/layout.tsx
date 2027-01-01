import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
export default async function ProtectedLayout({children}:{children:React.ReactNode}){
 const session=await auth.api.getSession({headers:await headers()});
 if(!session) redirect("/login");
 return <DashboardShell user={{name:session.user.name,email:session.user.email,role:(session.user as {role?:string}).role||"user"}}>{children}</DashboardShell>;
}
