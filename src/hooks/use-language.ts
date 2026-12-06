"use client";

import { dateFormats, dateLocales, translations } from "@/lib/i18n";
import { useAppStore } from "@/stores";

export function useLanguage() {
  const language = useAppStore((state) => state.language);

  return {
    language,
    messages: translations[language],
    dateLocale: dateLocales[language],
    dateFormat: dateFormats[language],
  };
}
