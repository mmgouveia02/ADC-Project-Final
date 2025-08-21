"use client"

import { Badge } from "@/components/ui/badge"
import { UserAvatar } from "./user-avatar"
import type { UserInfo } from "@/lib/api"

interface UserListItemProps {
  user: UserInfo
  showRole?: boolean
  showEmail?: boolean
  size?: "xs" | "sm" | "md" | "lg" | "xl"
  className?: string
}

export function UserListItem({ user, showRole = false, showEmail = false, size = "sm", className }: UserListItemProps) {
  const displayName = user.fullName !== "NOT DEFINED" ? user.fullName : user.UNAME
  const displayEmail = user.email !== "NOT DEFINED" ? user.email : `${user.UNAME}@watchtower.pt`

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <UserAvatar user={user} size={size} showDownloadIndicator />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-medium text-sm truncate">{displayName}</p>
          {showRole && (
            <Badge variant="secondary" className="text-xs">
              {user.role}
            </Badge>
          )}
        </div>
        {showEmail && <p className="text-xs text-muted-foreground truncate">{displayEmail}</p>}
        <p className="text-xs text-muted-foreground">@{user.UNAME}</p>
      </div>
    </div>
  )
}
