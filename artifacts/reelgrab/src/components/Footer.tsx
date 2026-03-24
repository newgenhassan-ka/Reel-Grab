import { Github, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto w-full border-t border-white/5 bg-background/50 backdrop-blur-lg pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-bold tracking-tight">
                Reel<span className="text-primary">Grab</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              The fastest way to download videos from your favorite social media platforms. High quality, no watermarks, completely free.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="font-display font-semibold text-foreground">Supported Platforms</h4>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-platform-tiktok/10 text-platform-tiktok text-xs font-medium border border-platform-tiktok/20">TikTok</span>
              <span className="px-3 py-1 rounded-full bg-platform-instagram/10 text-platform-instagram text-xs font-medium border border-platform-instagram/20">Instagram</span>
              <span className="px-3 py-1 rounded-full bg-platform-facebook/10 text-platform-facebook text-xs font-medium border border-platform-facebook/20">Facebook</span>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="font-display font-semibold text-foreground">Legal</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong>Disclaimer:</strong> This tool respects platform policies. Users must follow copyright laws and platform terms of service. Do not download copyrighted material without permission.
            </p>
          </div>
          
        </div>
        
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} ReelGrab. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
