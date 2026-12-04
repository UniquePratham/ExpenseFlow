export function LoadingScreen() {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
            {/* A skeleton of the frame the page is about to paint, not a
                spinner. It holds the layout so nothing jumps when the content
                arrives, and it carries no motion, so reduced-motion users get
                the same thing everyone else does. */}
            <div className="w-full max-w-5xl px-6" aria-busy="true" aria-live="polite">
                <span className="sr-only">Loading</span>
                <div className="h-7 w-48 rounded bg-muted" />
                <div className="mt-3 h-4 w-80 rounded bg-muted/70" />
                <div className="mt-10 flex gap-10 border-y py-6">
                    {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="space-y-2">
                            <div className="h-3 w-20 rounded bg-muted/70" />
                            <div className="h-6 w-12 rounded bg-muted" />
                        </div>
                    ))}
                </div>
                <div className="mt-8 space-y-3">
                    {[0, 1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-10 rounded bg-muted/50" />
                    ))}
                </div>
            </div>
        </div>
    )
}
