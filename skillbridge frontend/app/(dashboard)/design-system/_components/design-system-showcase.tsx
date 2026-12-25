"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Bell,
  Compass,
  GitCompareArrows,
  Layers,
  MoreHorizontal,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";

import { FADE_IN_UP } from "@/lib/motion";
import { PageHeader } from "@/components/layout/page-header";
import {
  ConfirmDialog,
  ContentCard,
  DataSection,
  EmptyState,
  ErrorState,
  LoadingState,
  MetricCard,
  ResponsiveGrid,
  SearchFilterBar,
  SectionHeader,
} from "@/components/shared";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FormField,
  Input,
  Label,
  PasswordInput,
  Progress,
  RadioGroup,
  RadioGroupItem,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui";
import { ROUTES } from "@/constants/routes";

const COLOR_GROUPS = [
  {
    title: "Primary Brand",
    items: [
      { name: "Primary Navy", hex: "#172554", className: "bg-navy-primary" },
      { name: "Secondary Navy", hex: "#1E3A5F", className: "bg-navy-secondary" },
      { name: "Primary Blue", hex: "#2563EB", className: "bg-blue-primary" },
      { name: "Secondary Blue", hex: "#3B82F6", className: "bg-blue-secondary" },
    ],
  },
  {
    title: "Supporting Accents",
    items: [
      { name: "Light Blue", hex: "#DBEAFE", className: "bg-blue-light border border-border" },
      { name: "Soft Blue", hex: "#EFF6FF", className: "bg-blue-soft border border-border" },
      { name: "Teal Accent", hex: "#0F766E", className: "bg-teal-accent" },
    ],
  },
  {
    title: "Neutrals",
    items: [
      { name: "Main Background", hex: "#F8FAFC", className: "bg-surface-main border border-border" },
      { name: "Card Surface", hex: "#FFFFFF", className: "bg-card border border-border" },
      { name: "Primary Text", hex: "#0F172A", className: "bg-text-primary" },
      { name: "Secondary Text", hex: "#475569", className: "bg-text-secondary" },
      { name: "Muted Text", hex: "#94A3B8", className: "bg-text-muted" },
      { name: "Border", hex: "#E2E8F0", className: "bg-border" },
    ],
  },
  {
    title: "Status",
    items: [
      { name: "Success", hex: "#16A34A", className: "bg-status-success" },
      { name: "Warning", hex: "#D97706", className: "bg-status-warning" },
      { name: "Error", hex: "#DC2626", className: "bg-status-error" },
      { name: "Information", hex: "#2563EB", className: "bg-status-info" },
    ],
  },
] as const;

export function DesignSystemShowcase() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedRole, setSelectedRole] = React.useState("frontend");
  const [isChecked, setIsChecked] = React.useState(true);
  const [switchEnabled, setSwitchEnabled] = React.useState(true);
  const [radioValue, setRadioValue] = React.useState("hybrid");
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [standardDialogOpen, setStandardDialogOpen] = React.useState(false);
  const [dataState, setDataState] = React.useState<"ready" | "loading" | "empty" | "error">("ready");

  return (
    <motion.div {...FADE_IN_UP} className="space-y-10">
      <PageHeader
        title="SkillBridge AI Design System"
        description="Phase 1 UI foundation specimen covering brand tokens, typography, form controls, display primitives, overlays, and reusable layout patterns."
        breadcrumbs={[
          { label: "Home", href: ROUTES.home },
          { label: "Design System" },
        ]}
        badge={
          <Badge variant="teal" dot>
            Phase 1 Foundation
          </Badge>
        }
        actions={
          <Button variant="outline" size="sm" onClick={() => setConfirmOpen(true)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Confirm Dialog
          </Button>
        }
      />

      {/* 1. Colour System */}
      <section className="space-y-4">
        <SectionHeader
          title="Colour Palette"
          description="Centralized CSS custom properties ensuring brand consistency across surfaces, text, borders, and statuses."
        />
        <ResponsiveGrid columns={2}>
          {COLOR_GROUPS.map((group) => (
            <ContentCard key={group.title} title={group.title}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {group.items.map((item) => (
                  <div key={item.name} className="space-y-1.5">
                    <div
                      className={`h-11 w-full rounded-md ${item.className}`}
                      aria-hidden="true"
                    />
                    <p className="text-xs font-medium leading-tight text-text-primary">
                      {item.name}
                    </p>
                    <p className="font-mono text-[11px] text-text-muted">
                      {item.hex}
                    </p>
                  </div>
                ))}
              </div>
            </ContentCard>
          ))}
        </ResponsiveGrid>
      </section>

      <Separator />

      {/* 2. Typography Scale */}
      <section className="space-y-4">
        <SectionHeader
          title="Typography Hierarchy"
          description="Inter font scale configured with consistent sizing, weights, and line heights."
        />
        <ContentCard>
          <div className="divide-y divide-border">
            {[
              { label: "Page Title (28–32px / 600)", sample: "Career Transition Overview", className: "type-page-title" },
              { label: "Section Heading (20–24px / 600)", sample: "Reusable Foundation Modules", className: "type-section-title" },
              { label: "Card Heading (16–18px / 600)", sample: "Standard Content Card Header", className: "type-card-title" },
              { label: "Body Text (15–16px / 400)", sample: "Clean, readable copy engineered for high legibility across desktop and mobile viewports.", className: "type-body" },
              { label: "Supporting Text (13–14px / 400)", sample: "Helper descriptions and secondary interface context maintain clear hierarchy.", className: "type-body-sm" },
              { label: "Label (13px / 500)", sample: "Target role preference", className: "type-label" },
              { label: "Overline / Caption (11–12px)", sample: "Last updated 2 minutes ago", className: "type-caption" },
            ].map((row) => (
              <div
                key={row.label}
                className="flex flex-col gap-1.5 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <span className="w-56 shrink-0 font-mono text-[11px] text-text-muted">
                  {row.label}
                </span>
                <p className={`min-w-0 flex-1 ${row.className}`}>{row.sample}</p>
              </div>
            ))}
          </div>
        </ContentCard>
      </section>

      <Separator />

      {/* 3. Buttons & Overlays */}
      <section className="space-y-4">
        <SectionHeader
          title="Buttons, Overlays & Menus"
          description="Consistent heights, focus rings, disabled and loading states, dialogs, dropdowns, and tooltips."
        />
        <ContentCard
          title="Button Variants & States"
          actions={
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  Actions
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Example Menu</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setStandardDialogOpen(true)}>
                  Open Dialog
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setConfirmOpen(true)}>
                  Open Confirm Dialog
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          }
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Primary</Button>
              <Button variant="navy">Navy</Button>
              <Button variant="teal">Teal Highlight</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="link">Link</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="default">Default</Button>
              <Button size="lg">Large</Button>
              <Button loading loadingText="Saving...">
                Save
              </Button>
              <Button disabled>Disabled</Button>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="icon" variant="outline" aria-label="Add item">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Icon button with tooltip</TooltipContent>
              </Tooltip>
              <Dialog open={standardDialogOpen} onOpenChange={setStandardDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    Open Dialog
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Design System Dialog</DialogTitle>
                    <DialogDescription>
                      Standard accessible modal surface built with Radix Dialog
                      and SkillBridge AI elevation and focus tokens.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setStandardDialogOpen(false)}
                    >
                      Close
                    </Button>
                    <Button onClick={() => setStandardDialogOpen(false)}>
                      Acknowledge
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </ContentCard>
      </section>

      <Separator />

      {/* 4. Form Components */}
      <section className="space-y-4">
        <SectionHeader
          title="Form Controls"
          description="Accessible inputs, password visibility toggle, search input, selects, checkboxes, radios, switches, and validation messaging."
        />
        <ResponsiveGrid columns={2}>
          <ContentCard title="Text, Password & Validation">
            <div className="space-y-4">
              <FormField
                id="demo-text"
                label="Full name"
                description="Displayed on your workspace profile."
                required
              >
                <Input id="demo-text" placeholder="e.g. Ananya Sharma" />
              </FormField>

              <FormField id="demo-password" label="Password">
                <PasswordInput
                  id="demo-password"
                  placeholder="Enter password"
                  defaultValue="SkillBridge2026"
                />
              </FormField>

              <FormField
                id="demo-error"
                label="Email address"
                error="Please enter a valid email address."
                required
              >
                <Input
                  id="demo-error"
                  type="email"
                  defaultValue="invalid-email"
                  aria-invalid="true"
                />
              </FormField>

              <FormField id="demo-textarea" label="Career summary">
                <Textarea
                  id="demo-textarea"
                  placeholder="Briefly describe your target career transition..."
                />
              </FormField>
            </div>
          </ContentCard>

          <ContentCard title="Selection & Toggle Controls">
            <div className="space-y-5">
              <FormField id="demo-search" label="Search input">
                <SearchInput
                  id="demo-search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onClear={() => setSearchQuery("")}
                  placeholder="Search design tokens or components..."
                />
              </FormField>

              <FormField id="demo-select" label="Select field">
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger id="demo-select">
                    <SelectValue placeholder="Choose option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="frontend">Frontend Engineer</SelectItem>
                    <SelectItem value="product">Product Analyst</SelectItem>
                    <SelectItem value="data">Data Engineer</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>

              <div className="space-y-2.5">
                <Label>Work mode (Radio Group)</Label>
                <RadioGroup
                  value={radioValue}
                  onValueChange={setRadioValue}
                  className="flex flex-wrap gap-5"
                >
                  {["remote", "hybrid", "onsite"].map((mode) => (
                    <div key={mode} className="flex items-center gap-2">
                      <RadioGroupItem value={mode} id={`mode-${mode}`} />
                      <Label
                        htmlFor={`mode-${mode}`}
                        className="cursor-pointer font-normal capitalize text-text-secondary"
                      >
                        {mode}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <Checkbox
                    id="demo-check"
                    checked={isChecked}
                    onCheckedChange={(checked) => setIsChecked(checked === true)}
                  />
                  <Label
                    htmlFor="demo-check"
                    className="cursor-pointer font-normal text-text-secondary"
                  >
                    Accept workspace guidelines
                  </Label>
                </div>

                <div className="flex items-center gap-2.5">
                  <Switch
                    id="demo-switch"
                    checked={switchEnabled}
                    onCheckedChange={setSwitchEnabled}
                  />
                  <Label
                    htmlFor="demo-switch"
                    className="cursor-pointer font-normal text-text-secondary"
                  >
                    Compact density
                  </Label>
                </div>
              </div>
            </div>
          </ContentCard>
        </ResponsiveGrid>
      </section>

      <Separator />

      {/* 5. Display Components & Metric Cards */}
      <section className="space-y-4">
        <SectionHeader
          title="Metric Cards, Badges, Avatars & Progress"
          description="Reusable KPI card shells and compact data display primitives."
        />
        <ResponsiveGrid columns={4}>
          <MetricCard
            label="Component Primitives"
            value={21}
            icon={Layers}
            trend={{ label: "Phase 1", tone: "info" }}
            description="Reusable UI components"
            interactive
          />
          <MetricCard
            label="Shared Patterns"
            value={11}
            icon={Sparkles}
            trend={{ label: "Ready", tone: "positive" }}
            description="Layout & state shells"
            interactive
          />
          <MetricCard
            label="Active Routes"
            value={10}
            icon={Compass}
            trend={{ label: "Scoped", tone: "neutral" }}
            description="Navigation entries"
            interactive
          />
          <MetricCard
            label="Breakpoints"
            value={4}
            icon={GitCompareArrows}
            trend={{ label: "Responsive", tone: "warning" }}
            description="Mobile to wide desktop"
            interactive
          />
        </ResponsiveGrid>

        <ResponsiveGrid columns={2}>
          <ContentCard title="Badges & Avatars">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">Primary</Badge>
                <Badge variant="navy">Navy</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="teal" dot>Teal</Badge>
                <Badge variant="success" dot>Success</Badge>
                <Badge variant="warning" dot>Warning</Badge>
                <Badge variant="destructive" dot>Error</Badge>
                <Badge variant="info" dot>Info</Badge>
                <Badge variant="outline">Outline</Badge>
              </div>
              <div className="flex items-center gap-3">
                <Avatar size="sm">
                  <AvatarFallback>SB</AvatarFallback>
                </Avatar>
                <Avatar size="default">
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
                <Avatar size="lg">
                  <AvatarFallback>UI</AvatarFallback>
                </Avatar>
                <Skeleton className="h-9 w-36 rounded-md" />
              </div>
            </div>
          </ContentCard>

          <ContentCard title="Progress Bars & Tabs">
            <Tabs defaultValue="progress">
              <TabsList>
                <TabsTrigger value="progress">Progress</TabsTrigger>
                <TabsTrigger value="notifications">Notes</TabsTrigger>
              </TabsList>
              <TabsContent value="progress" className="space-y-3.5">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-text-secondary">
                    <span>Primary Blue</span>
                    <span className="tabular-nums">72%</span>
                  </div>
                  <Progress value={72} />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-text-secondary">
                    <span>Teal Accent</span>
                    <span className="tabular-nums">54%</span>
                  </div>
                  <Progress value={54} variant="teal" size="default" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-text-secondary">
                    <span>Success</span>
                    <span className="tabular-nums">100%</span>
                  </div>
                  <Progress value={100} variant="success" size="sm" />
                </div>
              </TabsContent>
              <TabsContent value="notifications">
                <div className="flex items-start gap-3 rounded-md border border-border bg-surface-main p-3.5 text-sm text-text-secondary">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <p>
                    Tabs follow the shared card elevation and blue focus ring
                    tokens across desktop and mobile viewports.
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </ContentCard>
        </ResponsiveGrid>
      </section>

      <Separator />

      {/* 6. Search/Filter Bar & DataSection States */}
      <DataSection
        title="Data Display Patterns"
        description="Toggle between Ready, Loading, Empty, and Error states using the reusable DataSection shell."
        toolbar={
          <SearchFilterBar
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Filter patterns..."
            filters={
              <div className="flex flex-wrap gap-1.5">
                {(["ready", "loading", "empty", "error"] as const).map((mode) => (
                  <Button
                    key={mode}
                    size="sm"
                    variant={dataState === mode ? "default" : "outline"}
                    onClick={() => setDataState(mode)}
                    className="capitalize"
                  >
                    {mode}
                  </Button>
                ))}
              </div>
            }
          />
        }
        loading={dataState === "loading"}
        error={
          dataState === "error"
            ? "Example recoverable error message inside DataSection."
            : null
        }
        onRetry={() => setDataState("ready")}
        empty={dataState === "empty"}
        emptyTitle="No matching items"
        emptyDescription="This reusable EmptyState pattern keeps future modules consistent when no results are returned."
        emptyAction={
          <Button size="sm" variant="outline" onClick={() => setDataState("ready")}>
            Reset preview
          </Button>
        }
      >
        <ResponsiveGrid columns={3}>
          <EmptyState
            title="Empty state specimen"
            description="Clean dashed border and soft blue icon container."
          />
          <ErrorState
            title="Error state specimen"
            description="Accessible alert role with optional retry trigger."
            onRetry={() => setDataState("ready")}
          />
          <ContentCard title="Loading specimen">
            <LoadingState rows={1} />
          </ContentCard>
        </ResponsiveGrid>
      </DataSection>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm destructive action?"
        description="This reusable confirmation dialog ensures risky actions require explicit user confirmation before proceeding."
        confirmLabel="Confirm"
        variant="destructive"
        onConfirm={() => setConfirmOpen(false)}
      />
    </motion.div>
  );
}
