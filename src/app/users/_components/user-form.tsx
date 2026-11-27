"use client";

import { useState, type FormEvent } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  DemoBanner,
  PageHeader,
} from "@/components/neurosight/foundation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  type Camera,
  type DashboardUser,
  type RolePermissionDefaults,
  type UserPermissionDefinition,
  type UserPermissionKey,
  type UserRole,
} from "@/data/mock";

type InviteMethod = "invite" | "temporary-password";
type UserStatus = DashboardUser["status"];

const roleLabels: Record<UserRole, string> = {
  owner: "Owner",
  viewer: "Viewer",
  "staff-agent": "Staff agent",
};

const roleDescriptions: Record<UserRole, string> = {
  owner: "Full workspace access, including user and settings management. The Owner role is protected in this prototype.",
  viewer: "Can review live views, events, and sample reports without changing workspace configuration.",
  "staff-agent": "Can work with cameras, people, rules, and alerts, but cannot manage users or workspace settings.",
};

function isUserRole(value: string): value is UserRole {
  return value === "owner" || value === "viewer" || value === "staff-agent";
}

function isUserStatus(value: string): value is UserStatus {
  return value === "active" || value === "disabled";
}

export function UserForm({
  initialUser,
  initialCameraCodes,
  cameras,
  permissionDefaults,
  permissionDefinitions,
}: {
  initialUser?: DashboardUser;
  initialCameraCodes: string[];
  cameras: Camera[];
  permissionDefaults: RolePermissionDefaults;
  permissionDefinitions: UserPermissionDefinition[];
}) {
  const router = useRouter();
  const [name, setName] = useState(initialUser?.name ?? "");
  const [email, setEmail] = useState(initialUser?.email ?? "");
  const [role, setRole] = useState<UserRole>(initialUser?.role ?? "viewer");
  const [status, setStatus] = useState<UserStatus>(initialUser?.status ?? "active");
  const [inviteMethod, setInviteMethod] = useState<InviteMethod>("invite");
  const [cameraCodes, setCameraCodes] = useState(initialCameraCodes);
  const [permissions, setPermissions] = useState<Record<UserPermissionKey, boolean>>(() => ({
    ...permissionDefaults[initialUser?.role ?? "viewer"],
  }));
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const allCamerasSelected = cameras.length > 0 && cameraCodes.length === cameras.length;

  function updateRole(value: string) {
    if (!isUserRole(value)) {
      return;
    }

    setRole(value);
    setPermissions({ ...permissionDefaults[value] });
  }

  function toggleCamera(code: string) {
    if (code === "all") {
      setCameraCodes(allCamerasSelected ? [] : cameras.map((camera) => camera.code));
      return;
    }

    setCameraCodes((current) => {
      const currentSelection = allCamerasSelected ? cameras.map((camera) => camera.code) : current;
      return currentSelection.includes(code)
        ? currentSelection.filter((cameraCode) => cameraCode !== code)
        : [...currentSelection, code];
    });
  }

  function togglePermission(key: UserPermissionKey, checked: boolean) {
    setPermissions((current) => ({ ...current, [key]: checked }));
  }

  function saveUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: { name?: string; email?: string } = {};
    if (!name.trim()) {
      nextErrors.name = "Enter the user's full name.";
    }
    if (!email.trim()) {
      nextErrors.email = "Enter an email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    toast.success(
      inviteMethod === "invite"
        ? "Prototype: user details confirmed. Nothing was saved or sent."
        : "Prototype: user details confirmed. Nothing was saved and no password was generated.",
    );
    router.push("/users");
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        actions={
          <Button asChild variant="outline">
            <Link href="/users">Back to users</Link>
          </Button>
        }
        description="Configure a sample user. This form does not invite anyone or change real access."
        title={initialUser ? `Edit ${initialUser.name}` : "Add user"}
      />
      <DemoBanner />

      <form className="flex flex-col gap-6" noValidate onSubmit={saveUser}>
        <Card>
          <CardHeader>
            <CardTitle>User details</CardTitle>
            <CardDescription>Basic profile and sample account status.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor="user-name">Full name</FieldLabel>
                <Input
                  aria-invalid={Boolean(errors.name)}
                  autoComplete="name"
                  id="user-name"
                  onChange={(event) => {
                    setName(event.target.value);
                    setErrors((current) => ({ ...current, name: undefined }));
                  }}
                  placeholder="Jordan Lee"
                  value={name}
                />
                {errors.name && <FieldDescription>{errors.name}</FieldDescription>}
              </Field>
              <Field data-invalid={Boolean(errors.email)}>
                <FieldLabel htmlFor="user-email">Email</FieldLabel>
                <Input
                  aria-invalid={Boolean(errors.email)}
                  autoComplete="email"
                  id="user-email"
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setErrors((current) => ({ ...current, email: undefined }));
                  }}
                  placeholder="name@example.test"
                  type="email"
                  value={email}
                />
                {errors.email && <FieldDescription>{errors.email}</FieldDescription>}
              </Field>
            </FieldGroup>

            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="user-role">Role</FieldLabel>
                <Select onValueChange={updateRole} value={role}>
                  <SelectTrigger aria-label="Role" id="user-role">
                    <SelectValue placeholder="Choose a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="owner">Owner</SelectItem>
                      <SelectItem value="viewer">Viewer</SelectItem>
                      <SelectItem value="staff-agent">Staff agent</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldDescription>{roleDescriptions[role]}</FieldDescription>
              </Field>
              <Field>
                <FieldLabel id="user-status-label">Status</FieldLabel>
                <ToggleGroup
                  aria-labelledby="user-status-label"
                  className="justify-start"
                  onValueChange={(value) => {
                    if (isUserStatus(value)) {
                      setStatus(value);
                    }
                  }}
                  size="sm"
                  type="single"
                  value={status}
                  variant="outline"
                >
                  <ToggleGroupItem value="active">Active</ToggleGroupItem>
                  <ToggleGroupItem value="disabled">Disabled</ToggleGroupItem>
                </ToggleGroup>
              </Field>
            </FieldGroup>

            <Field>
              <FieldLabel id="user-invite-method-label">Account setup</FieldLabel>
              <ToggleGroup
                aria-labelledby="user-invite-method-label"
                className="justify-start"
                onValueChange={(value) => {
                  if (value === "invite" || value === "temporary-password") {
                    setInviteMethod(value);
                  }
                }}
                size="sm"
                type="single"
                value={inviteMethod}
                variant="outline"
              >
                <ToggleGroupItem value="invite">Send invite</ToggleGroupItem>
                <ToggleGroupItem value="temporary-password">Temporary password</ToggleGroupItem>
              </ToggleGroup>
              <FieldDescription>
                Display choice only. No invite will be sent and no password will be created.
              </FieldDescription>
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Camera access</CardTitle>
            <CardDescription>Select sample cameras this user can view.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldSet>
              <FieldLegend className="sr-only">Camera access</FieldLegend>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field orientation="horizontal">
                  <Checkbox
                    checked={allCamerasSelected}
                    id="camera-all"
                    onCheckedChange={() => toggleCamera("all")}
                  />
                  <FieldLabel className="font-normal" htmlFor="camera-all">
                    All cameras
                  </FieldLabel>
                </Field>
                {cameras.map((camera) => {
                  const checked = allCamerasSelected || cameraCodes.includes(camera.code);

                  return (
                    <Field key={camera.code} orientation="horizontal">
                      <Checkbox
                        checked={checked}
                        id={`camera-${camera.code}`}
                        onCheckedChange={() => toggleCamera(camera.code)}
                      />
                      <FieldLabel className="font-normal" htmlFor={`camera-${camera.code}`}>
                        <span>{camera.name}</span>
                        <span className="text-muted-foreground">{camera.code}</span>
                      </FieldLabel>
                    </Field>
                  );
                })}
              </div>
              {cameras.length === 0 && (
                <FieldDescription>No sample cameras are available.</FieldDescription>
              )}
            </FieldSet>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Permissions</CardTitle>
            <CardDescription>
              Permissions start with the selected role defaults and can be adjusted for this sample user.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldSet>
              <FieldLegend className="sr-only">User permissions</FieldLegend>
              <div className="grid gap-3 sm:grid-cols-2">
                {permissionDefinitions.map((permission) => (
                  <Field key={permission.key} orientation="horizontal">
                    <Checkbox
                      checked={permissions[permission.key]}
                      id={`permission-${permission.key}`}
                      onCheckedChange={(checked) => togglePermission(permission.key, checked === true)}
                    />
                    <FieldLabel className="font-normal" htmlFor={`permission-${permission.key}`}>
                      <span>{permission.label}</span>
                      <span className="text-muted-foreground">{permission.description}</span>
                    </FieldLabel>
                  </Field>
                ))}
              </div>
            </FieldSet>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
          <Button asChild variant="outline">
            <Link href="/users">Cancel</Link>
          </Button>
          <Button type="submit">{initialUser ? "Save changes" : "Save user"}</Button>
        </div>
      </form>

      <Card>
        <CardHeader>
          <CardTitle>Role guide</CardTitle>
          <CardDescription>
            This guide describes the sample permissions shown above; no access controls are enforced.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {(["owner", "viewer", "staff-agent"] as const).map((roleOption) => (
            <div className="rounded-lg border bg-muted/30 p-4" key={roleOption}>
              <p className="font-medium">{roleLabels[roleOption]}</p>
              <p className="text-muted-foreground mt-1 text-sm">{roleDescriptions[roleOption]}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}
