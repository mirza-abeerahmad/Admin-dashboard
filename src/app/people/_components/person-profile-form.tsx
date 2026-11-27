"use client";

import { useState, type FormEvent } from "react";

import Link from "next/link";
import { Camera, Check, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "cn";

import { DemoBanner, PageHeader } from "@/components/neurosight/foundation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { type Person, type PersonType } from "@/data/mock";

interface MockPhoto {
  id: string;
  label: string;
}

interface FormErrors {
  fullName?: string;
  consent?: string;
}

const personTypes: { value: PersonType; label: string }[] = [
  { value: "owner", label: "Owner" },
  { value: "staff", label: "Staff" },
  { value: "family", label: "Family" },
  { value: "visitor", label: "Visitor" },
];

function isPersonType(value: string): value is PersonType {
  return value === "owner" || value === "staff" || value === "family" || value === "visitor";
}

function SamplePhotoCard({
  photo,
  onRemove,
}: {
  photo: MockPhoto;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="relative rounded-lg border bg-card p-2">
      <div
        aria-label={`${photo.label}, mock photo placeholder`}
        className={cn(
          "bg-muted relative flex aspect-[4/3] items-center justify-center",
          "overflow-hidden rounded-md",
        )}
        role="img"
      >
        <div aria-hidden="true" className="absolute top-[18%] size-9 rounded-full bg-muted-foreground/30" />
        <div
          aria-hidden="true"
          className="absolute -bottom-[18%] h-[55%] w-[62%] rounded-t-full bg-muted-foreground/30"
        />
        <div aria-hidden="true" className="absolute inset-2 rounded border border-border/70" />
        <Badge className="absolute bottom-2 left-2" variant="secondary">
          Sample
        </Badge>
      </div>
      <div className="flex items-center justify-between gap-2 pt-2">
        <span className="truncate text-xs font-medium">{photo.label}</span>
        <Button
          aria-label={`Remove ${photo.label}`}
          onClick={() => onRemove(photo.id)}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function MockCameraDialog() {
  const guidance = ["Front face", "Good light", "No mask", "3–5 angles"];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline">
          <Camera aria-hidden="true" data-icon="inline-start" />
          Capture from webcam
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Mock camera preview</DialogTitle>
          <DialogDescription>
            This is a static interface preview. No webcam is opened and no face is captured or processed.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div
            className={cn(
              "bg-muted relative flex aspect-video items-center justify-center",
              "overflow-hidden rounded-xl border",
            )}
          >
            <div aria-hidden="true" className="absolute inset-4 rounded-lg border border-border/70" />
            <div
              aria-hidden="true"
              className={cn(
                "relative flex h-[68%] w-[30%] min-w-28 flex-col items-center justify-center",
                "rounded-[48%] border-2 border-primary/70",
              )}
            >
              <span className="size-12 rounded-full border-2 border-primary/70" />
              <span className="absolute bottom-[12%] h-[28%] w-[62%] rounded-t-full border-2 border-primary/70" />
            </div>
            <Badge className="absolute left-4 top-4" variant="secondary">
              Demo frame · camera off
            </Badge>
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap justify-center gap-2">
              {guidance.map((tip) => (
                <Badge className="bg-background/85 backdrop-blur" key={tip} variant="outline">
                  {tip}
                </Badge>
              ))}
            </div>
          </div>
          <p className="text-muted-foreground text-sm">
            For a real capture flow, use a front-facing pose, even lighting, no mask, and 3–5 varied angles.
          </p>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close preview
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function PersonProfileForm({ person }: { person?: Person }) {
  const [fullName, setFullName] = useState(person?.name ?? "");
  const [type, setType] = useState<PersonType>(person?.type ?? "visitor");
  const [notes, setNotes] = useState(person?.notes ?? "");
  const [hasConsent, setHasConsent] = useState(person?.consentStatus === "granted");
  const [photos, setPhotos] = useState<MockPhoto[]>(() =>
    Array.from({ length: person?.photoCount ?? 4 }, (_, index) => ({
      id: `sample-${index + 1}`,
      label: `Angle ${index + 1}`,
    })),
  );
  const [errors, setErrors] = useState<FormErrors>({});

  function removePhoto(id: string) {
    setPhotos((currentPhotos) => currentPhotos.filter((photo) => photo.id !== id));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    if (!fullName.trim()) {
      nextErrors.fullName = "Enter the person's full name.";
    }
    if (!hasConsent) {
      nextErrors.consent = "Consent is required before continuing.";
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    toast.success(
      person
        ? "Prototype: profile details are ready. Changes were not saved."
        : "Prototype: profile is ready. Nothing was uploaded or saved.",
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6">
      <PageHeader
        actions={
          <Button asChild variant="outline">
            <Link href="/people">Back to profiles</Link>
          </Button>
        }
        description={
          person
            ? "Review this sample profile. Saving changes does not update the sample data."
            : "Create a sample profile. No photos are uploaded or processed."
        }
        title={person ? "Edit face profile" : "Add a person"}
      />
      <DemoBanner />

      <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Profile details</CardTitle>
            <CardDescription>Name, profile type, and optional notes.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(errors.fullName)}>
                <FieldLabel htmlFor="person-full-name">Full name</FieldLabel>
                <Input
                  aria-describedby={errors.fullName ? "person-full-name-error" : undefined}
                  aria-invalid={Boolean(errors.fullName)}
                  autoComplete="off"
                  id="person-full-name"
                  onChange={(event) => {
                    setFullName(event.target.value);
                    setErrors((current) => ({ ...current, fullName: undefined }));
                  }}
                  placeholder="e.g. Alex Morgan"
                  required
                  value={fullName}
                />
                {errors.fullName && <FieldError id="person-full-name-error">{errors.fullName}</FieldError>}
              </Field>

              <Field>
                <FieldLabel id="person-type-label">Type</FieldLabel>
                <ToggleGroup
                  aria-labelledby="person-type-label"
                  className="w-full flex-wrap justify-start"
                  id="person-type"
                  onValueChange={(value) => {
                    if (value && isPersonType(value)) {
                      setType(value);
                    }
                  }}
                  size="sm"
                  spacing={1}
                  type="single"
                  value={type}
                  variant="outline"
                >
                  {personTypes.map((personType) => (
                    <ToggleGroupItem key={personType.value} value={personType.value}>
                      {personType.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </Field>

              <Field>
                <FieldLabel htmlFor="person-notes">Notes</FieldLabel>
                <Textarea
                  id="person-notes"
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Optional notes for this sample profile..."
                  value={notes}
                />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Photos</CardTitle>
            <CardDescription>
              {photos.length} mock {photos.length === 1 ? "thumbnail" : "thumbnails"} · no real face images are used
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div
              aria-label="Visual-only photo drop zone; uploads are disabled"
              className={cn(
                "border-muted-foreground/30 bg-muted/20 flex flex-col items-center justify-center",
                "gap-2 rounded-xl border border-dashed px-4 py-8 text-center",
              )}
              role="group"
            >
              <ImagePlus aria-hidden="true" className="text-muted-foreground size-6" />
              <p className="text-sm font-medium">Drop photos here</p>
              <p className="text-muted-foreground max-w-md text-xs">
                Visual mock only. Drag-and-drop and file uploads are disabled; the thumbnails below are placeholders.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <MockCameraDialog />
              <Badge className="self-center" variant="outline">
                No webcam or face processing
              </Badge>
            </div>

            {photos.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {photos.map((photo) => (
                  <SamplePhotoCard key={photo.id} onRemove={removePhoto} photo={photo} />
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
                All sample thumbnails have been removed.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Consent</CardTitle>
            <CardDescription>Required to complete this prototype form.</CardDescription>
          </CardHeader>
          <CardContent>
            <Field data-invalid={Boolean(errors.consent)} orientation="horizontal" className="items-start">
              <Checkbox
                aria-describedby={errors.consent ? "person-consent-error" : "person-consent-description"}
                aria-invalid={Boolean(errors.consent)}
                checked={hasConsent}
                id="person-consent"
                onCheckedChange={(checked) => {
                  setHasConsent(checked === true);
                  setErrors((current) => ({ ...current, consent: undefined }));
                }}
                required
              />
              <FieldContent>
                <FieldLabel className="cursor-pointer" htmlFor="person-consent">
                  I confirm that I have consent to create this profile.
                </FieldLabel>
                <FieldDescription id="person-consent-description">
                  Consent is a visual mock only. This prototype does not collect, upload, store, or process facial
                  images.
                </FieldDescription>
                {errors.consent && <FieldError id="person-consent-error">{errors.consent}</FieldError>}
              </FieldContent>
            </Field>
          </CardContent>
        </Card>

        <div className="flex flex-wrap justify-end gap-2">
          <Button asChild variant="outline">
            <Link href="/people">Cancel</Link>
          </Button>
          <Button type="submit">
            <Check aria-hidden="true" data-icon="inline-start" />
            {person ? "Save changes" : "Save profile"}
          </Button>
        </div>
      </form>
    </main>
  );
}
