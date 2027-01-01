import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";
import { ac, userRole, managerRole, adminRole, superadminRole } from "@/lib/permissions";

export const authClient = createAuthClient({ plugins: [adminClient({ ac, roles: { user: userRole, manager: managerRole, admin: adminRole, superadmin: superadminRole } })] });
