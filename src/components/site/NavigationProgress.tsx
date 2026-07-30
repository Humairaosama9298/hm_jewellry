import { useRouterState } from "@tanstack/react-router";

export function NavigationProgress() {
  const isLoading = useRouterState({ select: (s) => s.status === "pending" });

  return (
    <div
      className={`fixed left-0 right-0 top-0 z-[100] h-0.5 transition-opacity duration-200 ${
        isLoading ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden="true"
    >
      <div className="h-full w-full bg-gold" />
    </div>
  );
}
