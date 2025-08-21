"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import type { AssociatePartnerData } from "@/lib/api"

interface ApprovalRequestDetailsDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  request: AssociatePartnerData | null
}

export function ApprovalRequestDetailsDialog({ isOpen, onOpenChange, request }: ApprovalRequestDetailsDialogProps) {
  if (!request) {
    return null
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Approval Request Details</DialogTitle>
          <DialogDescription>Details for the pending partner operator approval request.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <span className="text-right font-medium">Username:</span>
            <span className="col-span-3">{request.username}</span>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <span className="text-right font-medium">Partner Name:</span>
            <span className="col-span-3">{request.partnerName}</span>
          </div>
          {/* Add more details here if available from the backend, e.g., user's email, full name, etc. */}
          {/* For now, we only have username and partnerName from AssociatePartnerData */}
        </div>
      </DialogContent>
    </Dialog>
  )
}
