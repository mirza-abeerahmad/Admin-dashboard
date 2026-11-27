"use client";

import { useMemo, useState } from "react";

import Link from "next/link";
import { Search, Trash2, UsersRound } from "lucide-react";
import { toast } from "sonner";

import {
  DemoBanner,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/neurosight/foundation";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  type CameraAccessAssignment,
  type DashboardUser,
  type RolePermissionDefaults,
  type UserPermissionDefinition,
  type UserPermissionKey,
  type UserRole,
} from "@/data/mock";

type RoleFilter = "all" | UserRole;

const roleLabels: Record<UserRole, string> = {
  owner: "Owner",
  viewer: "Viewer",
  "staff-agent": "Staff agent",
};

function isRoleFilter(value: string): value is RoleFilter {
  return value === "all" || value === "owner" || value === "viewer" || value === "staff-agent";
}

function cloneRolePermissions(defaults: RolePermissionDefaults): RolePermissionDefaults {
  return {
    owner: { ...defaults.owner },
    viewer: { ...defaults.viewer },
    "staff-agent": { ...defaults["staff-agent"] },
  };
}

function RoleBadge({ role }: { role: UserRole }) {
  return <Badge variant="secondary">{roleLabels[role]}</Badge>;
}

function DeleteUserDialog({
  user,
  disabled,
  onDelete,
}: {
  user: DashboardUser;
  disabled: boolean;
  onDelete: (userId: string) => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button disabled={disabled} size="sm" variant="outline">
          <Trash2 aria-hidden="true" data-icon="inline-start" />
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {user.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This sample user will be removed from this view only. Nothing will be deleted from or saved to a service.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => onDelete(user.id)}
            variant="destructive"
          >
            Delete user
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function UserTable({
  users,
  cameraAssignments,
  onStatusChange,
  onDelete,
}: {
  users: DashboardUser[];
  cameraAssignments: CameraAccessAssignment[];
  onStatusChange: (userId: string) => void;
  onDelete: (userId: string) => void;
}) {
  if (users.length === 0) {
    return (
      <EmptyState
        className="min-h-48"
        description="Try another search or role filter."
        icon={UsersRound}
        title="No users match"
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Assigned cameras</TableHead>
          <TableHead>Last login</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => {
          const isOwner = user.role === "owner";
          const assignedCount = cameraAssignments.filter((assignment) => assignment.userId === user.id).length;

          return (
            <TableRow key={user.id}>
              <TableCell className="font-medium">{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <RoleBadge role={user.role} />
              </TableCell>
              <TableCell>
                <StatusBadge status={user.status === "active" ? "connected" : "info"}>
                  {user.status === "active" ? "Active" : "Disabled"}
                </StatusBadge>
              </TableCell>
              <TableCell>{assignedCount}</TableCell>
              <TableCell>{user.lastLogin ?? "Never"}</TableCell>
              <TableCell>
                <div className="flex min-w-max justify-end gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/users/${user.id}`}>Edit</Link>
                  </Button>
                  <Button
                    disabled={isOwner}
                    onClick={() => onStatusChange(user.id)}
                    size="sm"
                    variant="outline"
                  >
                    {user.status === "active" ? "Disable" : "Enable"}
                  </Button>
                  <DeleteUserDialog disabled={isOwner} onDelete={onDelete} user={user} />
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function RolesPermissionsMatrix({
  permissions,
  definitions,
  onPermissionChange,
  onReset,
}: {
  permissions: RolePermissionDefaults;
  definitions: UserPermissionDefinition[];
  onPermissionChange: (role: UserRole, key: UserPermissionKey, checked: boolean) => void;
  onReset: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Roles &amp; Permissions</CardTitle>
        <CardDescription>
          Toggle sample permissions for each role. These settings are local to this view and do not enforce security.
        </CardDescription>
        <CardAction>
          <Button onClick={onReset} type="button" variant="outline">
            Reset to defaults
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[18rem]">Permission</TableHead>
              <TableHead className="min-w-28 text-center">
                <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
                  Owner <Badge variant="outline">Locked</Badge>
                </span>
              </TableHead>
              <TableHead className="min-w-28 text-center">Viewer</TableHead>
              <TableHead className="min-w-32 text-center">Staff agent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {definitions.map((permission) => (
              <TableRow key={permission.key}>
                <TableCell className="min-w-[18rem]">
                  <p className="font-medium">{permission.label}</p>
                  <p className="text-muted-foreground mt-1 whitespace-normal text-xs">{permission.description}</p>
                </TableCell>
                {(["owner", "viewer", "staff-agent"] as const).map((role) => (
                  <TableCell className="text-center" key={role}>
                    <Switch
                      aria-label={`${permission.label} for ${roleLabels[role]}${role === "owner" ? ", locked on" : ""}`}
                      checked={permissions[role][permission.key]}
                      disabled={role === "owner"}
                      onCheckedChange={(checked) => onPermissionChange(role, permission.key, checked)}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function UsersPage({
  initialUsers,
  cameraAssignments,
  permissionDefaults,
  permissionDefinitions,
}: {
  initialUsers: DashboardUser[];
  cameraAssignments: CameraAccessAssignment[];
  permissionDefaults: RolePermissionDefaults;
  permissionDefinitions: UserPermissionDefinition[];
}) {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [rolePermissions, setRolePermissions] = useState(() => cloneRolePermissions(permissionDefaults));
  const visibleUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch = `${user.name} ${user.email}`.toLowerCase().includes(query);
      const matchesRole = roleFilter === "all" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [roleFilter, search, users]);

  function changeUserStatus(userId: string) {
    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === userId && user.role !== "owner"
          ? { ...user, status: user.status === "active" ? "disabled" : "active" }
          : user,
      ),
    );
    toast("Prototype: user status changed in this view only.");
  }

  function deleteUser(userId: string) {
    setUsers((currentUsers) => currentUsers.filter((user) => user.id !== userId));
    toast.success("Prototype: user removed from this view.");
  }

  function changePermission(role: UserRole, key: UserPermissionKey, checked: boolean) {
    if (role === "owner") {
      return;
    }

    setRolePermissions((current) => ({
      ...current,
      [role]: { ...current[role], [key]: checked },
    }));
  }

  function resetPermissions() {
    setRolePermissions(cloneRolePermissions(permissionDefaults));
    toast("Prototype: permission defaults restored.");
  }

  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <PageHeader
        actions={
          <Button asChild>
            <Link href="/users/new">Add user</Link>
          </Button>
        }
        description="Manage sample users and prototype role permissions."
        title="Users & Roles"
      />
      <DemoBanner />

      <Tabs className="gap-4" defaultValue="users">
        <TabsList className="w-full justify-start sm:w-fit">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="permissions">Roles &amp; Permissions</TabsTrigger>
        </TabsList>
        <TabsContent className="grid gap-4" value="users">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <Field>
              <FieldLabel htmlFor="users-search">Search users</FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <Search aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                  id="users-search"
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name or email..."
                  type="search"
                  value={search}
                />
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel id="users-role-filter-label">Filter by role</FieldLabel>
              <ToggleGroup
                aria-labelledby="users-role-filter-label"
                className="w-full flex-wrap justify-start"
                onValueChange={(value) => {
                  if (value && isRoleFilter(value)) {
                    setRoleFilter(value);
                  }
                }}
                size="sm"
                spacing={1}
                type="single"
                value={roleFilter}
                variant="outline"
              >
                <ToggleGroupItem value="all">All roles</ToggleGroupItem>
                <ToggleGroupItem value="owner">Owner</ToggleGroupItem>
                <ToggleGroupItem value="viewer">Viewer</ToggleGroupItem>
                <ToggleGroupItem value="staff-agent">Staff agent</ToggleGroupItem>
              </ToggleGroup>
            </Field>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Users</CardTitle>
              <CardDescription>{visibleUsers.length} sample users</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <UserTable
                cameraAssignments={cameraAssignments}
                onDelete={deleteUser}
                onStatusChange={changeUserStatus}
                users={visibleUsers}
              />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="permissions">
          <RolesPermissionsMatrix
            definitions={permissionDefinitions}
            onPermissionChange={changePermission}
            onReset={resetPermissions}
            permissions={rolePermissions}
          />
        </TabsContent>
      </Tabs>
    </main>
  );
}

export function UsersLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading users and roles"
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-9 w-28" />
      </div>
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-72" />
    </main>
  );
}
