"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuthStore, useAppStore } from "@/stores";
import { useLanguage } from "@/hooks/use-language";
import { languageOptions, normalizeLanguage } from "@/lib/i18n";
import { getTimezoneOptions } from "@/lib/timezones";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Key, Moon, Sun, Globe, Languages, LogOut, ExternalLink } from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { apiKey, usageStats, logout } = useAuthStore();
  const { timezone, setTimezone, setLanguage } = useAppStore();
  const { language, messages: { common, navigation, settings } } = useLanguage();

  const [showApiKey, setShowApiKey] = useState(false);

  // Compute timezone options - always includes user's browser timezone and current selection
  const timezoneOptions = useMemo(
    () => getTimezoneOptions(timezone),
    [timezone]
  );

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const maskedApiKey = apiKey
    ? `${apiKey.slice(0, 7)}${"•".repeat(20)}${apiKey.slice(-4)}`
    : "";

  return (
    <div className="mx-auto max-w-2xl space-y-4 sm:space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">{navigation.settings}</h1>
        <p className="text-muted-foreground">{settings.description}</p>
      </div>

      {/* API Key */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Key className="h-4 w-4" />
            {settings.apiKey}
          </CardTitle>
          <CardDescription>{settings.apiKeyDescription}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-api-key">{settings.currentApiKey}</Label>
            <div className="flex gap-2">
              <Input
                id="current-api-key"
                type={showApiKey ? "text" : "password"}
                value={showApiKey ? apiKey || "" : maskedApiKey}
                readOnly
                className="font-mono"
              />
              <Button
                variant="outline"
                onClick={() => setShowApiKey(!showApiKey)}
              >
                {showApiKey ? settings.hide : settings.show}
              </Button>
            </div>
          </div>

          {usageStats && (
            <div className="rounded-lg bg-muted p-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">{usageStats.planName}</span>
                <Button variant="link" size="sm" className="h-auto p-0" asChild>
                  <a
                    href="https://zernio.com/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {settings.managePlan}
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </a>
                </Button>
              </div>
              <div className="mt-2 grid gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{common.uploads}</span>
                  <span>
                    {usageStats.limits.uploads < 0 ? (
                      <>{usageStats.usage.uploads.toLocaleString(language)} / ∞</>
                    ) : (
                      <>{usageStats.usage.uploads.toLocaleString(language)} / {usageStats.limits.uploads.toLocaleString(language)}</>
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{common.profiles}</span>
                  <span>
                    {usageStats.limits.profiles < 0 ? (
                      <>{usageStats.usage.profiles.toLocaleString(language)} / ∞</>
                    ) : (
                      <>{usageStats.usage.profiles.toLocaleString(language)} / {usageStats.limits.profiles.toLocaleString(language)}</>
                    )}
                  </span>
                </div>
              </div>
            </div>
          )}

          <Button variant="outline" asChild>
            <a
              href="https://zernio.com/dashboard/api-keys"
              target="_blank"
              rel="noopener noreferrer"
            >
              {settings.manageApiKeys}
              <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            {theme === "dark" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
            {settings.appearance}
          </CardTitle>
          <CardDescription>{settings.appearanceDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="theme">{settings.theme}</Label>
            <Select value={theme} onValueChange={setTheme}>
              <SelectTrigger id="theme" className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">{settings.light}</SelectItem>
                <SelectItem value="dark">{settings.dark}</SelectItem>
                <SelectItem value="system">{settings.system}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Languages className="h-4 w-4" />
            <Label htmlFor="language" className="text-base font-semibold">
              {settings.language}
            </Label>
          </CardTitle>
          <CardDescription>{settings.languageDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={language} onValueChange={(value) => setLanguage(normalizeLanguage(value))}>
            <SelectTrigger id="language" className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {languageOptions.map((option) => (
                <SelectItem key={option.value} value={option.value} lang={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Timezone */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Globe className="h-4 w-4" />
            {settings.timezone}
          </CardTitle>
          <CardDescription>{settings.timezoneDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="default-timezone">{settings.defaultTimezone}</Label>
            <Select value={timezone} onValueChange={setTimezone}>
              <SelectTrigger id="default-timezone" className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {timezoneOptions.map((tz) => (
                  <SelectItem key={tz} value={tz}>
                    {tz.replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {settings.currentTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Session */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <LogOut className="h-4 w-4" />
            {settings.session}
          </CardTitle>
          <CardDescription>{settings.sessionDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">{common.signOut}</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{common.signOut}</AlertDialogTitle>
                <AlertDialogDescription>{settings.signOutDescription}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{common.cancel}</AlertDialogCancel>
                <AlertDialogAction onClick={handleLogout}>
                  {common.signOut}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-sm text-muted-foreground">
            <p>{settings.about}</p>
            <p className="mt-1">
              <a
                href="https://zernio.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-foreground"
              >
                {settings.poweredBy}
              </a>
            </p>
            <p className="mt-2">
              <a
                href="https://github.com/zernio-dev/latewiz"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-foreground"
              >
                {settings.viewOnGithub}
              </a>
              {" · "}
              <a
                href="https://github.com/zernio-dev/latewiz/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-foreground"
              >
                {settings.reportIssue}
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
