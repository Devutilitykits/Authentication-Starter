import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, userAc, defaultStatements } from "better-auth/plugins/admin/access";

const statement = {
  ...defaultStatements,
  project: ["create", "read", "update", "delete"]
} as const;
export const ac = createAccessControl(statement);
export const userRole = ac.newRole({ ...userAc.statements });
export const managerRole = ac.newRole({
  project: ["read", "update"],
  user: ["list", "get"],
  session: ["list"]
});
export const adminRole = ac.newRole({ ...adminAc.statements, project: ["create", "read", "update", "delete"] });
export const superadminRole = ac.newRole({ ...adminAc.statements, user: ["impersonate-admins", ...adminAc.statements.user], project: ["create", "read", "update", "delete"] });
