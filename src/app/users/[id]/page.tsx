import { notFound } from "next/navigation";

import { UserForm } from "@/app/users/_components/user-form";
import {
  cameraAccessAssignments,
  cameras,
  defaultRolePermissions,
  mockUsers,
  userPermissionDefinitions,
} from "@/data/mock";

export default async function EditUserPage({ params }: PageProps<"/users/[id]">) {
  const { id } = await params;
  const user = mockUsers.find((item) => item.id === id);

  if (!user) {
    notFound();
  }

  const initialCameraCodes = cameraAccessAssignments
    .filter((assignment) => assignment.userId === user.id)
    .map((assignment) => assignment.cameraCode);

  return (
    <UserForm
      cameras={cameras}
      initialCameraCodes={initialCameraCodes}
      initialUser={user}
      permissionDefaults={defaultRolePermissions}
      permissionDefinitions={userPermissionDefinitions}
    />
  );
}
