import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function OperatorLoading() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header skeleton */}
      <div className="border-b bg-white">
        <div className="container mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
            <div className="flex items-center gap-4">
              <div className="h-8 w-20 bg-gray-200 rounded animate-pulse" />
              <div className="h-8 w-16 bg-gray-200 rounded animate-pulse" />
              <div className="h-8 w-8 bg-gray-200 rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* Main content skeleton */}
      <main className="flex-1 container mx-auto max-w-7xl px-6 py-10">
        <div className="space-y-8">
          {/* Title and description */}
          <div className="space-y-4">
            <div className="h-10 w-1/3 bg-gray-200 rounded animate-pulse" />
            <div className="h-6 w-2/3 bg-gray-200 rounded animate-pulse" />
          </div>

          {/* Map skeleton */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="h-6 w-1/4 bg-gray-200 rounded animate-pulse" />
                <div className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="w-full h-96 bg-gray-200 animate-pulse rounded-b-lg" />
            </CardContent>
          </Card>

          {/* Operations list skeleton */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-1/4 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-16 bg-gray-200 rounded animate-pulse ml-auto" />
            </div>

            {/* Operation cards skeleton */}
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-l-4 border-l-gray-200">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="h-6 w-1/3 bg-gray-200 rounded animate-pulse" />
                      <div className="h-5 w-20 bg-gray-200 rounded animate-pulse" />
                    </div>
                    <div className="flex gap-2">
                      <div className="h-8 w-24 bg-gray-200 rounded animate-pulse" />
                      <div className="h-8 w-24 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Operation details skeleton */}
                  <div className="space-y-4">
                    <div className="h-5 w-1/4 bg-gray-200 rounded animate-pulse" />
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="space-y-2">
                        <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                        <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
                        <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse" />
                      </div>
                    </div>
                  </div>

                  {/* Basic info skeleton */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[1, 2, 3].map((j) => (
                      <div key={j} className="space-y-1">
                        <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse" />
                        <div className="h-6 w-3/4 bg-gray-200 rounded animate-pulse" />
                      </div>
                    ))}
                  </div>

                  {/* Coordinates skeleton */}
                  <div className="space-y-2">
                    <div className="h-5 w-1/3 bg-gray-200 rounded animate-pulse" />
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>

                  {/* PO users skeleton */}
                  <div className="space-y-2">
                    <div className="h-5 w-1/4 bg-gray-200 rounded animate-pulse" />
                    <div className="flex flex-wrap gap-2">
                      {[1, 2].map((k) => (
                        <div key={k} className="h-6 w-16 bg-gray-200 rounded animate-pulse" />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
