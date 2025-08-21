"use client"

import type React from "react"

import { AppHeader } from "./app-header"
import { useAuth } from "@/hooks/useAuth"
import { useLanguage } from "@/hooks/useLanguage"
import { LanguageSwitcher } from "./language-switcher"
import { Button } from "@/components/ui/button"
import { Info } from "lucide-react"
import Link from "next/link"

interface AuthenticatedLayoutProps {
  children: React.ReactNode
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const { userInfo } = useAuth()
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader
        userInfo={userInfo}
        showUserDropdown={true}
        additionalHeaderContent={
          <div className="flex items-center space-x-3">
            <Link href="/about">
              <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                <Info className="h-4 w-4" />
                {t("about")}
              </Button>
            </Link>
            <LanguageSwitcher />
          </div>
        }
      />
      <main>{children}</main>
    </div>
  )
}
