export function LoadingScreen() {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
            <div className="flex items-center gap-3">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                <span className="text-sm text-muted-foreground">Loading workspace</span>
            </div>
        </div>
    )
}
