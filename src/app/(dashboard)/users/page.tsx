import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Users } from "lucide-react";
import { UsersManager } from "@/components/auth/users-manager";
export default async function UsersPage(){
 const session=await auth.api.getSession({headers:await headers()});
 const role=(session?.user as {role?:string}|undefined)?.role;
 if(!session || !["admin","superadmin"].includes(role||"")) redirect("/dashboard");
 return <><div className="page-heading"><div><div className="eyebrow">ADMINISTRATION</div><h1>User management</h1><p>Review accounts, assign roles and manage access status.</p></div><span className="date-chip"><Users size={15}/> Directory</span></div><UsersManager/></>;
}
