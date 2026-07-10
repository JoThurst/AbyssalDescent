export function LoadingScreen() {
  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-abyss-950/90">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-cyan-glow/20 border-t-cyan-glow" />
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-glow/70">
          Pressurizing systems
        </p>
      </div>
    </div>
  );
}
