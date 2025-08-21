import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { AuthenticatedLayout } from "@/components/authenticated-layout"
import { Loader2 } from "lucide-react"

export default function ChatLoading() {
  return (
    <AuthenticatedLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="h-[calc(100vh-12rem)]">
          <CardHeader className="flex flex-row items-center justify-between">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-8 w-20" />
          </CardHeader>
          <CardContent className="flex flex-col h-full p-0">
            <div className="flex-1 p-4 space-y-4">
              {/* Mock chat messages */}
              <div className="flex gap-3 justify-start">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-16 w-64 rounded-lg" />
              </div>
              <div className="flex gap-3 justify-end">
                <Skeleton className="h-12 w-48 rounded-lg" />
                <Skeleton className="h-8 w-8 rounded-full" />
              </div>
              <div className="flex gap-3 justify-start">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-20 w-72 rounded-lg" />
              </div>
            </div>
            <div className="border-t p-4">
              <div className="flex gap-2">
                <Skeleton className="flex-1 h-10" />
                <Skeleton className="h-10 w-10" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="flex items-center justify-center h-full py-20">
        <Loader2 className="w-6 h-6 animate-spin text-green-600" />
      </div>
    </AuthenticatedLayout>
  )
}
