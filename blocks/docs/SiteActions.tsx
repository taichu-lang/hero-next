"use client";

import { ThemeSwitchDropdown } from "hero-next/theme";
import { LangSwitchDropdown } from "hero-next/ui/LangSwitch";

export function SiteActions() {
  return (
    <div className="flex items-center gap-1">
      <LangSwitchDropdown placement="bottom end" />
      <ThemeSwitchDropdown placement="bottom end" className="min-w-0" />
    </div>
  );
}
