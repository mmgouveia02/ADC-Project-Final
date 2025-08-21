// user-dropdown.tsx
"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogOut, MessageCircle, User, LayoutDashboard, Shield, Handshake, FileText } from "lucide-react"
import Link from "next/link"
import { UserAvatar } from "./user-avatar"
import type { UserInfo } from "@/lib/api"
import { useLanguage } from "@/hooks/useLanguage"

interface Props {
  userInfo: UserInfo
  onLogout: () => void
}

export function UserDropdown({ userInfo, onLogout }: Props) {
  const { t } = useLanguage()
  const isAdmin = userInfo.role === "SYSADMIN" || userInfo.role === "SYSBO"
  const isPO = userInfo.role === "PO"
  const isPRBO = userInfo.role === "PRBO"

  // Check if the user has one of the roles that can see the dashboard
  const canViewDashboard = ["SMBO", "SDVBO", "SGVBO", "SYSADMIN"].includes(userInfo.role)

  return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="cursor-pointer">
            <UserAvatar user={userInfo} size="sm" />
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-48">
          <div className="px-3 py-2 text-xs text-muted-foreground">
            {userInfo.fullName !== "NOT DEFINED" ? userInfo.fullName : userInfo.UNAME}
          </div>

          <DropdownMenuSeparator />

          <Link href="/profile">
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              <span>{t("profile")}</span>
            </DropdownMenuItem>
          </Link>

          {/* Only show the Dashboard link if the user has the correct role */}
          {canViewDashboard && (
              <Link href="/dashboard">
                <DropdownMenuItem>
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  <span>{t("dashboard")}</span>
                </DropdownMenuItem>
              </Link>
          )}

          {isAdmin && (
              <Link href="/admin">
                <DropdownMenuItem>
                  <Shield className="mr-2 h-4 w-4" />
                  <span>{t("adminPanel")}</span>
                </DropdownMenuItem>
              </Link>
          )}

          {isPRBO && (
              <Link href="/partner">
                <DropdownMenuItem>
                  <Handshake className="mr-2 h-4 w-4" />
                  <span>{t("partnerPanel")}</span>
                </DropdownMenuItem>
              </Link>
          )}

          {isPO && (
              <DropdownMenuItem asChild>
                <Link href="/operator">
                  <FileText className="mr-2 h-4 w-4" />
                  <span>{t("operatorPanel")}</span>
                </Link>
              </DropdownMenuItem>
          )}

          <Link href="/chat">
            <DropdownMenuItem>
              <MessageCircle className="mr-2 h-4 w-4" />
              <span>{t("aiChat")}</span>
            </DropdownMenuItem>
          </Link>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={onLogout} className="cursor-pointer">
            <LogOut className="mr-2 h-4 w-4" />
            <span>{t("logout")}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
  )
}