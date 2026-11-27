import { UsersPage } from "@/app/users/_components/users-page";
import {
  cameraAccessAssignments,
  defaultRolePermissions,
  mockUsers,
  userPermissionDefinitions,
} from "@/data/mock";

export default function UsersDirectoryPage() {
  return (
    <UsersPage
      cameraAssignments={cameraAccessAssignments}
      initialUsers={mockUsers}
      permissionDefaults={defaultRolePermissions}
      permissionDefinitions={userPermissionDefinitions}
    />
  );
}
