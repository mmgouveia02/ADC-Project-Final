"use client"

import type { ReactNode } from "react"
import { LanguageContext } from "@/hooks/useLanguage"
import { useLanguageState } from "@/hooks/useLanguage"
import { getTranslation } from "@/lib/i18n"
import type { Translations } from "@/lib/i18n"

interface LanguageProviderProps {
  children: ReactNode
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const { language, setLanguage } = useLanguageState()

  const t = (key: keyof Translations) => getTranslation(language, key)

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>
}
