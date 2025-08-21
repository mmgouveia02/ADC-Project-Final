"use client"

import { Button } from "@/components/ui/button"
import { useLanguage } from "@/hooks/useLanguage"

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()

  return (
    <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
      <Button
        variant={language === "en" ? "default" : "ghost"}
        size="sm"
        onClick={() => setLanguage("en")}
        className={`px-3 py-1 text-xs font-medium transition-colors ${
          language === "en" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
        }`}
      >
        EN
      </Button>
      <Button
        variant={language === "pt" ? "default" : "ghost"}
        size="sm"
        onClick={() => setLanguage("pt")}
        className={`px-3 py-1 text-xs font-medium transition-colors ${
          language === "pt" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
        }`}
      >
        PT
      </Button>
    </div>
  )
}
