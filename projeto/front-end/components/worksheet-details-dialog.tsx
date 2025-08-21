"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { UserAvatar } from "@/components/user-avatar"
import type { WorksheetSummary } from "@/lib/api"
import { useLanguage } from "@/hooks/useLanguage"

interface Props {
  worksheet: WorksheetSummary | null
  isOpen: boolean
  onClose: () => void
  viewType: "general" | "detailed"
}

export function WorksheetDetailsDialog({ worksheet, isOpen, onClose, viewType }: Props) {
  const { t } = useLanguage()

  if (!worksheet) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {t("worksheet")} {worksheet.id}
          </DialogTitle>
          <DialogDescription>
            {viewType === "detailed" ? t("detailedViewDescription") : t("generalViewDescription")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("basicInformation")}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t("worksheetId")}</Label>
                <p>{worksheet.id}</p>
              </div>
              <div>
                <Label>{t("providerId")}</Label>
                <p>{worksheet.service_provider_id}</p>
              </div>
              <div>
                <Label>{t("issuingUserId")}</Label>
                <div className="flex items-center gap-2">
                  <p>{worksheet.issuing_user_id}</p>
                  <UserAvatar user={{ name: worksheet.issuing_user_id }} size="xs" />
                </div>
              </div>
              <div>
                <Label>{t("issueDate")}</Label>
                <p>{worksheet.issue_date}</p>
              </div>
              <div>
                <Label>{t("startingDate")}</Label>
                <p>{worksheet.starting_date}</p>
              </div>
              <div>
                <Label>{t("finishingDate")}</Label>
                <p>{worksheet.finishing_date}</p>
              </div>
            </CardContent>
          </Card>

          {/* POSA/POSP Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("posaPospInformation")}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t("posaCode")}</Label>
                <p>{worksheet.posa_code}</p>
              </div>
              <div>
                <Label>{t("posaDescription")}</Label>
                <p>{worksheet.posa_description}</p>
              </div>
              <div>
                <Label>{t("pospCode")}</Label>
                <p>{worksheet.posp_code}</p>
              </div>
              <div>
                <Label>{t("pospDescription")}</Label>
                <p>{worksheet.posp_description}</p>
              </div>
            </CardContent>
          </Card>

          {/* AIGP Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">AIGP</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {worksheet.aigp.map((area, i) => (
                  <Badge key={i} variant="outline">
                    {area}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Operations (detailed only) */}
          {viewType === "detailed" && worksheet.operations && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t("operations")}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  These are the operations available in worksheet {worksheet.id}. These are the operations based on
                  which you can create an execution sheet to track work progress and completion status.
                </p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("operationCode")}</TableHead>
                      <TableHead>{t("description")}</TableHead>
                      <TableHead>{t("areaHa")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {worksheet.operations.map((op, i) => (
                      <TableRow key={i}>
                        <TableCell>{op.operation_code}</TableCell>
                        <TableCell>{op.operation_description}</TableCell>
                        <TableCell>{op.area_ha}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Features (detailed only) */}
          {viewType === "detailed" && worksheet.features && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {t("features")} ({worksheet.features.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">{t("featureIntro", { count: worksheet.features.length })}</p>
                {worksheet.features.slice(0, 3).map((feature, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 rounded mb-2">
                    <p className="font-medium">
                      {t("feature")} {idx + 1}
                    </p>
                    <p className="text-xs text-gray-600">
                      {t("type")}: {feature.geometry?.type || "Unknown"}
                    </p>
                    <p className="text-xs text-gray-600">AIGP: {feature.properties?.aigp || "N/A"}</p>
                    <p className="text-xs text-gray-600">
                      {t("coordinates")}: {feature.geometry?.coordinates?.[0]?.length ?? 0}
                    </p>
                  </div>
                ))}
                {worksheet.features.length > 3 && (
                  <p className="text-xs text-gray-500">{t("moreFeatures", { count: worksheet.features.length - 3 })}</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
