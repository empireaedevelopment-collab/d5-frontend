"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Sliders, Save } from "lucide-react";
import { adminService } from "@/services/adminService";
import AccountSettingsView from "@/components/dashboard/common/AccountSettingsView";
import { notify } from "@/lib/notify";

function formatSettingLabel(rawKey: string) {
  const cleaned = rawKey.trim().replaceAll("_", " ").replaceAll("-", " ");
  if (!cleaned) return "Setting";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export default function AdminPlatformSettingsPage() {
  const [settings, setSettings] = useState<Array<Record<string, unknown>>>([]);
  const [key, setKey] = useState("platform_name");
  const [value, setValue] = useState("D5 Connect");
  const [description, setDescription] = useState("");

  async function loadSettings() {
    try {
      const data = await adminService.listSettings();
      setSettings(data);
    } catch (err) {
      notify.error(
        "Unable to load settings",
        err instanceof Error ? err.message : "Please try again."
      );
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadSettings(), 0);
    return () => window.clearTimeout(id);
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    try {
      await adminService.saveSetting({
        key: key.trim(),
        value: value.trim(),
        description: description.trim() || undefined,
      });
      await loadSettings();
      notify.success(
        `${formatSettingLabel(key)} updated`,
        "Platform configuration saved successfully."
      );
    } catch (err) {
      notify.error(
        "Unable to save setting",
        err instanceof Error ? err.message : "Please try again."
      );
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Platform Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure global platform parameters and manage your administrator
          account.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
          <Sliders size={18} className="text-brand-secondary" />
          Global Configuration
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-slate-600">Key *</label>
            <input
              required
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Value *</label>
            <input
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Description
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <Save size={15} />
          Save Configuration
        </button>

        {settings.length > 0 && (
          <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 pt-3">
            {settings.map((s) => (
              <div
                key={String(s.id)}
                className="flex items-center justify-between py-2 text-xs"
              >
                <span className="font-mono font-semibold text-brand-dark">
                  {String(s.key)}
                </span>
                <span className="text-slate-600">{String(s.value)}</span>
              </div>
            ))}
          </div>
        )}
      </form>

      <AccountSettingsView />
    </div>
  );
}

