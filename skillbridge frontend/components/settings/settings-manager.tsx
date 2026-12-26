"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Eye,
  Info,
  Palette,
  RotateCcw,
  Shield,
  User,
  X,
} from "lucide-react";

import packageMetadata from "@/package.json";
import { useAuth } from "@/components/auth/auth-provider";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { APP_ROUTES } from "@/constants/routes";
import {
  getUserPreferencesServerSnapshot,
  getUserPreferencesSnapshot,
  resetUserPreferences,
  saveUserPreferences,
  subscribeUserPreferences,
  type AppearancePreference,
  type NotificationPreferences,
  type PrivacyPreferences,
  type VisibilityLevel,
} from "@/features/settings";
import { useDemoUser } from "@/hooks/use-demo-user";

const APP_VERSION =
  typeof packageMetadata.version === "string" && packageMetadata.version.trim()
    ? packageMetadata.version
    : null;

interface ToastState {
  id: number;
  type: "success" | "error";
  message: string;
}

const NOTIFICATION_ITEMS: Array<{
  key: keyof NotificationPreferences;
  label: string;
  description: string;
}> = [
  {
    key: "emailNotifications",
    label: "Email notifications",
    description: "Receive summary updates at your account email address.",
  },
  {
    key: "careerRecommendationUpdates",
    label: "Career recommendation updates",
    description: "Notify when matching roles or skill fit scores change.",
  },
  {
    key: "learningRoadmapReminders",
    label: "Learning roadmap reminders",
    description: "Weekly study schedule nudges for active roadmap phases.",
  },
  {
    key: "productAnnouncements",
    label: "Product announcements",
    description: "Platform feature notes and preview release highlights.",
  },
];

const PRIVACY_ITEMS: Array<{
  key: keyof PrivacyPreferences;
  label: string;
  description: string;
}> = [
  {
    key: "profileVisibility",
    label: "Profile visibility",
    description: "Controls who could view your basic career profile summary.",
  },
  {
    key: "careerInterestsVisibility",
    label: "Career interests visibility",
    description: "Controls visibility of your selected career interests.",
  },
  {
    key: "activityVisibility",
    label: "Activity visibility",
    description: "Controls visibility of your recent workspace activity.",
  },
];

const VISIBILITY_OPTIONS: Array<{ value: VisibilityLevel; label: string }> = [
  { value: "private", label: "Private (Only you)" },
  { value: "connections", label: "Workspace Connections (Preview)" },
  { value: "preview", label: "Public Preview" },
];

export function SettingsManager() {
  const demoUser = useDemoUser();
  const { user } = useAuth();

  const { preferences, corruptedRecovered } = React.useSyncExternalStore(
    subscribeUserPreferences,
    getUserPreferencesSnapshot,
    getUserPreferencesServerSnapshot
  );

  const [resetDialogOpen, setResetDialogOpen] = React.useState(false);
  const [toast, setToast] = React.useState<ToastState | null>(null);
  const toastCounterRef = React.useRef(0);

  React.useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (type: ToastState["type"], message: string) => {
    toastCounterRef.current += 1;
    setToast({ id: toastCounterRef.current, type, message });
  };

  const handleNotificationToggle = (
    key: keyof NotificationPreferences,
    checked: boolean
  ) => {
    const next = {
      ...preferences,
      notifications: {
        ...preferences.notifications,
        [key]: checked,
      },
    };
    const saved = saveUserPreferences(next);
    if (saved) {
      showToast("success", "Notification preference saved locally.");
    } else {
      showToast(
        "error",
        "Could not save preference because browser storage is unavailable."
      );
    }
  };

  const handlePrivacyChange = (
    key: keyof PrivacyPreferences,
    value: VisibilityLevel
  ) => {
    const next = {
      ...preferences,
      privacy: {
        ...preferences.privacy,
        [key]: value,
      },
    };
    const saved = saveUserPreferences(next);
    if (saved) {
      showToast("success", "Privacy preference saved locally.");
    } else {
      showToast(
        "error",
        "Could not save preference because browser storage is unavailable."
      );
    }
  };

  const handleAppearanceChange = (value: AppearancePreference) => {
    const next = {
      ...preferences,
      appearance: value,
    };
    const saved = saveUserPreferences(next);
    if (saved) {
      showToast(
        "success",
        value === "light"
          ? "Light appearance preference saved locally."
          : "Appearance preference saved locally (Light theme remains active in this preview)."
      );
    } else {
      showToast(
        "error",
        "Could not save preference because browser storage is unavailable."
      );
    }
  };

  const handleConfirmReset = () => {
    const resetOk = resetUserPreferences();
    setResetDialogOpen(false);
    if (resetOk) {
      showToast("success", "Preferences reset to defaults.");
    } else {
      showToast(
        "error",
        "Could not reset preferences because browser storage is unavailable."
      );
    }
  };

  const displayEmail = user?.email ?? demoUser.email;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <Breadcrumb
            items={[{ label: "Workspace" }, { label: "Settings" }]}
          />
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-navy-primary sm:text-3xl">
              Settings
            </h1>
            <Badge variant="secondary" size="sm">
              Local Preferences
            </Badge>
          </div>
          <p className="text-sm text-text-secondary sm:text-base">
            Manage your account, preferences and application experience.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setResetDialogOpen(true)}
          className="self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset Preferences
        </Button>
      </header>

      {/* Toast Banner */}
      {toast ? (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`fixed bottom-4 right-4 z-[var(--z-modal)] flex max-w-sm items-center gap-2.5 rounded-lg border px-4 py-3 text-sm shadow-[var(--shadow-lg)] ${
            toast.type === "success"
              ? "border-status-success-border bg-card text-status-success"
              : "border-status-error-border bg-card text-status-error"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="flex-1 font-medium text-text-primary">
            {toast.message}
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-text-muted hover:bg-muted hover:text-text-primary"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Corrupted Storage Recovery Notice */}
      {corruptedRecovered ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-status-warning-border bg-status-warning-soft px-4 py-3 text-xs text-status-warning"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Malformed local settings data was detected and safely restored to
            defaults.
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* A. Account Settings */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-navy-primary">
                <User
                  className="h-4 w-4 text-blue-primary"
                  aria-hidden="true"
                />
                Account Settings
              </CardTitle>
              <Badge variant="outline" size="sm">
                Demo User
              </Badge>
            </div>
            <CardDescription>
              Review your active demo profile details and manage profile fields.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-background/60 p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                  Full Name
                </p>
                <p className="mt-0.5 text-sm font-semibold text-navy-primary">
                  {demoUser.name}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                  Email Address
                </p>
                <p className="mt-0.5 text-sm font-medium text-text-primary break-all">
                  {displayEmail}
                </p>
              </div>
              <div className="sm:col-span-2 border-t border-border pt-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                  Profile Information
                </p>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Role: Working Professional (Demo) • {demoUser.skills.length}{" "}
                  demo skills • {demoUser.interests.length} career interests
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-text-muted">
                Account details reflect frontend demo state until backend sync.
              </p>
              <Button asChild size="sm" variant="default">
                <Link href={APP_ROUTES.profile}>Edit Profile</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* E. Application Information */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-navy-primary">
              <Info className="h-4 w-4 text-blue-primary" aria-hidden="true" />
              Application Information
            </CardTitle>
            <CardDescription>
              Platform metadata and current frontend preview status.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <dl className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-background/60 p-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                  Application Name
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-navy-primary">
                  SkillBridge AI
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                  Platform Description
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-text-primary">
                  Career Intelligence
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                  Status
                </dt>
                <dd className="mt-1">
                  <Badge variant="secondary" size="sm">
                    Frontend Preview (Pre-Backend)
                  </Badge>
                </dd>
              </div>
              {APP_VERSION ? (
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                    Version
                  </dt>
                  <dd className="mt-0.5 text-sm font-mono font-medium text-navy-primary">
                    v{APP_VERSION}
                  </dd>
                </div>
              ) : null}
            </dl>
          </CardContent>
        </Card>

        {/* B. Notification Preferences */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-navy-primary">
              <Bell className="h-4 w-4 text-blue-primary" aria-hidden="true" />
              Notification Preferences
            </CardTitle>
            <CardDescription>
              Configure local notification toggles for this browser.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="divide-y divide-border rounded-lg border border-border bg-card">
              {NOTIFICATION_ITEMS.map((item) => {
                const switchId = `notif-${item.key}`;
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 p-3.5"
                  >
                    <div className="space-y-0.5">
                      <label
                        htmlFor={switchId}
                        className="text-sm font-medium text-text-primary cursor-pointer"
                      >
                        {item.label}
                      </label>
                      <p className="text-xs text-text-secondary">
                        {item.description}
                      </p>
                    </div>
                    <Switch
                      id={switchId}
                      checked={preferences.notifications[item.key]}
                      onCheckedChange={(checked) =>
                        handleNotificationToggle(item.key, checked)
                      }
                    />
                  </div>
                );
              })}
            </div>

            <p className="flex items-start gap-2 rounded-md bg-blue-soft px-3 py-2 text-xs text-navy-primary">
              <Info
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-primary"
                aria-hidden="true"
              />
              <span>
                Frontend preview preferences only — saved in browser storage and
                not connected to backend notification services.
              </span>
            </p>
          </CardContent>
        </Card>

        {/* C. Privacy Settings */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-navy-primary">
              <Shield
                className="h-4 w-4 text-blue-primary"
                aria-hidden="true"
              />
              Privacy Settings
            </CardTitle>
            <CardDescription>
              Configure local visibility preferences for your workspace data.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-3">
              {PRIVACY_ITEMS.map((item) => {
                const selectId = `privacy-${item.key}`;
                return (
                  <div
                    key={item.key}
                    className="flex flex-col gap-2 rounded-lg border border-border bg-background/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-0.5">
                      <label
                        htmlFor={selectId}
                        className="flex items-center gap-1.5 text-sm font-medium text-text-primary"
                      >
                        <Eye
                          className="h-3.5 w-3.5 text-text-muted"
                          aria-hidden="true"
                        />
                        {item.label}
                      </label>
                      <p className="text-xs text-text-secondary">
                        {item.description}
                      </p>
                    </div>
                    <Select
                      value={preferences.privacy[item.key]}
                      onValueChange={(value) =>
                        handlePrivacyChange(item.key, value as VisibilityLevel)
                      }
                    >
                      <SelectTrigger
                        id={selectId}
                        className="w-full sm:w-56 shrink-0"
                        aria-label={item.label}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {VISIBILITY_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                );
              })}
            </div>

            <p className="flex items-start gap-2 rounded-md bg-muted/60 px-3 py-2 text-xs text-text-secondary">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Frontend-only local preferences. These controls do not enforce
                server-side access policies until backend integration.
              </span>
            </p>
          </CardContent>
        </Card>

        {/* D. Appearance */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-navy-primary">
                <Palette
                  className="h-4 w-4 text-blue-primary"
                  aria-hidden="true"
                />
                Appearance
              </CardTitle>
              <Badge variant="secondary" size="sm">
                Light Theme Active
              </Badge>
            </div>
            <CardDescription>
              Select your preferred interface appearance setting.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <RadioGroup
              value={preferences.appearance}
              onValueChange={(value) =>
                handleAppearanceChange(value as AppearancePreference)
              }
              className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              aria-label="Appearance preference"
            >
              {(
                [
                  {
                    value: "light",
                    title: "Light appearance",
                    subtitle: "Active Soft Blue + White + Navy theme.",
                    badge: "Supported",
                  },
                  {
                    value: "dark",
                    title: "Dark appearance",
                    subtitle: "Stored locally; dark theme tokens pending.",
                    badge: "Preview Only",
                  },
                  {
                    value: "system",
                    title: "System default",
                    subtitle: "Follow OS preference once dark theme ships.",
                    badge: "Preview Only",
                  },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  htmlFor={`appearance-${option.value}`}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                    preferences.appearance === option.value
                      ? "border-blue-primary bg-blue-soft/45"
                      : "border-border bg-card hover:border-blue-light"
                  }`}
                >
                  <RadioGroupItem
                    id={`appearance-${option.value}`}
                    value={option.value}
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-sm font-semibold text-navy-primary">
                        {option.title}
                      </span>
                      <Badge
                        variant={
                          option.value === "light" ? "teal" : "outline"
                        }
                        size="sm"
                      >
                        {option.badge}
                      </Badge>
                    </div>
                    <p className="text-xs text-text-secondary">
                      {option.subtitle}
                    </p>
                  </div>
                </label>
              ))}
            </RadioGroup>

            <p className="flex items-start gap-2 rounded-md bg-blue-soft px-3 py-2 text-xs text-navy-primary">
              <Info
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-primary"
                aria-hidden="true"
              />
              <span>
                The current SkillBridge AI design system renders the Soft Blue +
                White + Navy light appearance. Dark and System theme palettes
                are not yet implemented and will not alter live colours in this
                build.
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Reset Confirmation Dialog */}
      <ConfirmDialog
        open={resetDialogOpen}
        onOpenChange={setResetDialogOpen}
        title="Reset all preferences?"
        description="This will restore your notification, privacy, and appearance preferences in local browser storage to their default values."
        confirmLabel="Reset Preferences"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
