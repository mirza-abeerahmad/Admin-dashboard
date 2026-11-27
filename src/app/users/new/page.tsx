import { UserForm } from "@/app/users/_components/user-form";
import { cameras, defaultRolePermissions, userPermissionDefinitions } from "@/data/mock";

export default function NewUserPage() {
  return (
    <UserForm
      cameras={cameras}
      initialCameraCodes={[]}
      permissionDefaults={defaultRolePermissions}
      permissionDefinitions={userPermissionDefinitions}
    />
  );
}
