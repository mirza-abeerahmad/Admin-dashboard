"use client";

import { useState, type FormEvent } from "react";

import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

import { AppLogo } from "@/components/app-logo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

interface LoginErrors {
  email?: string;
  password?: string;
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function LoginCard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: LoginErrors = {};
    if (!email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!isValidEmail(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormError("Please review the highlighted fields and try again.");
      return;
    }

    setFormError("");
    setIsLoading(true);
    window.setTimeout(() => router.push("/dashboard"), 700);
  }

  function clearFieldError(field: keyof LoginErrors) {
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError("");
  }

  return (
    <Card className="relative w-full max-w-md border-border/70 bg-card/95 shadow-xl shadow-foreground/5 backdrop-blur">
      <CardHeader className="items-center gap-4 px-6 pt-8 text-center sm:px-8 sm:pt-10">
        <div className="bg-primary/10 text-primary flex size-14 items-center justify-center rounded-2xl ring-1 ring-primary/15">
          <AppLogo className="size-7" />
        </div>
        <div className="grid gap-1.5">
          <p className="text-sm font-semibold tracking-wide">NeuroSight</p>
          <CardTitle className="text-2xl tracking-tight">Welcome back</CardTitle>
          <CardDescription className="text-sm">
            Sign in to your security workspace.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="grid gap-6 px-6 pb-7 sm:px-8 sm:pb-8">
        <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
          <FieldGroup className="gap-4">
            <Field data-invalid={Boolean(errors.email)}>
              <FieldLabel htmlFor="login-email">Email address</FieldLabel>
              <Input
                autoComplete="email"
                autoCapitalize="none"
                aria-describedby={errors.email ? "login-email-error" : undefined}
                aria-invalid={Boolean(errors.email)}
                id="login-email"
                name="email"
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearFieldError("email");
                }}
                placeholder="you@example.com"
                type="email"
                value={email}
              />
              {errors.email && <FieldError id="login-email-error">{errors.email}</FieldError>}
            </Field>

            <Field data-invalid={Boolean(errors.password)}>
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <div className="relative">
                <Input
                  autoComplete="current-password"
                  aria-describedby={errors.password ? "login-password-error" : undefined}
                  aria-invalid={Boolean(errors.password)}
                  className="pr-11"
                  id="login-password"
                  name="password"
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearFieldError("password");
                  }}
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <Button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPassword((visible) => !visible)}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </Button>
              </div>
              {errors.password && <FieldError id="login-password-error">{errors.password}</FieldError>}
            </Field>
          </FieldGroup>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Field orientation="horizontal" className="w-fit items-center gap-2">
              <Checkbox
                checked={remember}
                id="login-remember"
                onCheckedChange={(checked) => setRemember(checked === true)}
              />
              <FieldContent>
                <FieldLabel
                  className="text-muted-foreground cursor-pointer text-sm font-normal"
                  htmlFor="login-remember"
                >
                  Remember me
                </FieldLabel>
              </FieldContent>
            </Field>
            <a
              className="text-primary rounded-sm text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              href="#forgot-password"
              onClick={(event) => event.preventDefault()}
            >
              Forgot password?
            </a>
          </div>

          {formError && (
            <Alert className="border-destructive/30 bg-destructive/5" variant="destructive">
              <AlertTitle>Check your details</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <Button className="h-10 w-full" disabled={isLoading} type="submit">
            {isLoading ? (
              <>
                <Spinner data-icon="inline-start" />
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
          </Button>
          <p className="text-muted-foreground -mt-2 text-center text-xs">
            Prototype only. No account details are sent or checked.
          </p>
        </form>

        <div className="grid gap-3 rounded-xl border bg-muted/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">Demo accounts</p>
            <span className="text-muted-foreground text-xs">Display only</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">Owner</Badge>
            <Badge variant="secondary">Viewer</Badge>
            <Badge variant="secondary">Staff agent</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
