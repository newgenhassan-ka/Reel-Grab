import { cn } from "@/lib/utils";

interface AdBannerProps {
  className?: string;
  size?: "horizontal" | "rectangle";
}

export function AdBanner({ className, size = "horizontal" }: AdBannerProps) {
  return (
    <div 
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted/50 bg-muted/10 p-6 text-muted-foreground transition-colors hover:bg-muted/20 hover:border-muted/80",
        size === "horizontal" ? "w-full max-w-4xl h-[100px] md:h-[120px]" : "w-full max-w-sm aspect-square",
        className
      )}
    >
      <div className="text-sm font-medium tracking-widest uppercase opacity-60">Advertisement</div>
      <p className="text-xs opacity-40 mt-1">Supports ReelGrab development</p>
    </div>
  );
}
