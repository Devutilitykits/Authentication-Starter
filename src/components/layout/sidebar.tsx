"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { LayoutDashboard, Users, Shield, Settings, LogOut, ShieldCheck, ChevronRight } from "lucide-react";
const items = [{href:"/dashboard",label:"Overview",icon:LayoutDashboard},{href:"/users",label:"Users",icon:Users},{href:"/roles",label:"Roles & permissions",icon:Shield},{href:"/settings",label:"Settings",icon:Settings}];
export function Sidebar({name,email,role}:{name:string;email:string;role:string}) {
 const path=usePathname(); const router=useRouter();
 async function logout(){await authClient.signOut();router.push("/login");router.refresh();}
 return <aside className="sidebar"><Link href="/dashboard" className="side-brand"><span className="brand-mark"><ShieldCheck size={20}/></span><span>Auth<span className="brand-light">Flow</span><small>STARTER KIT</small></span></Link><div className="workspace-label">WORKSPACE</div><nav>{items.map(item=><Link key={item.href} href={item.href} className={`nav-item ${path===item.href?"active":""}`}><item.icon size={18}/>{item.label}{path===item.href&&<ChevronRight size={15} className="nav-chevron"/>}</Link>)}</nav><div className="sidebar-bottom"><div className="profile-mini"><div className="avatar">{(name||email).slice(0,1).toUpperCase()}</div><div className="profile-copy"><strong>{name||"Account"}</strong><span>{role}</span></div><button onClick={logout} className="icon-button" title="Sign out"><LogOut size={17}/></button></div></div></aside>
}
