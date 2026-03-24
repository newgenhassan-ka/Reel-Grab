import { motion } from "framer-motion";
import { Clock, Download, HardDrive, Link as LinkIcon, Music, PlaySquare, Share2, Video } from "lucide-react";
import { type VideoInfoResponse, type VideoFormat } from "@workspace/api-client-react";
import { formatDuration } from "@/lib/utils";
import { useClipboard } from "@/hooks/use-clipboard";
import { AdBanner } from "./AdBanner";

interface VideoResultProps {
  data: VideoInfoResponse;
  onReset: () => void;
}

export function VideoResult({ data, onReset }: VideoResultProps) {
  const { copyToClipboard } = useClipboard();

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'tiktok': return 'text-platform-tiktok bg-platform-tiktok/10 border-platform-tiktok/20';
      case 'instagram': return 'text-platform-instagram bg-platform-instagram/10 border-platform-instagram/20';
      case 'facebook': return 'text-platform-facebook bg-platform-facebook/10 border-platform-facebook/20';
      default: return 'text-primary bg-primary/10 border-primary/20';
    }
  };

  const audioFormats = data.formats.filter(f => f.isAudio);
  const videoFormats = data.formats.filter(f => !f.isAudio);

  const renderFormat = (format: VideoFormat, idx: number) => (
    <div 
      key={`${format.quality}-${idx}`}
      className="group relative flex items-center justify-between p-4 rounded-xl bg-secondary/50 border border-white/5 hover:border-primary/30 hover:bg-secondary transition-all duration-300"
    >
      <div className="flex items-center gap-4">
        <div className={`p-2 rounded-lg ${format.isAudio ? 'bg-amber-500/10 text-amber-500' : 'bg-primary/10 text-primary'}`}>
          {format.isAudio ? <Music className="w-5 h-5" /> : <Video className="w-5 h-5" />}
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-foreground flex items-center gap-2">
            {format.quality}
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-muted-foreground uppercase font-bold tracking-wider">
              .{format.ext}
            </span>
          </span>
          <span className="text-sm text-muted-foreground flex items-center gap-1">
            <HardDrive className="w-3 h-3" />
            {format.size || 'Unknown size'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => copyToClipboard(format.url, "Download link copied!")}
          className="p-3 rounded-lg bg-background/50 border border-white/5 text-muted-foreground hover:text-foreground hover:bg-white/5 hover:border-white/10 transition-all tooltip-trigger"
          title="Copy direct link"
        >
          <LinkIcon className="w-4 h-4" />
        </button>
        
        {/* Important: Direct link uses native anchor tag for browser download handling */}
        <a
          href={format.url}
          target="_blank"
          rel="noopener noreferrer"
          download
          className="flex items-center gap-2 px-5 py-3 rounded-lg bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all"
        >
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">Download</span>
        </a>
      </div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-4xl mx-auto flex flex-col gap-8"
    >
      {/* Result Card */}
      <div className="glass-panel rounded-2xl overflow-hidden flex flex-col md:flex-row p-1">
        
        {/* Thumbnail Section */}
        <div className="relative w-full md:w-[40%] aspect-[4/5] md:aspect-auto rounded-xl overflow-hidden bg-black/50 group">
          <img 
            src={data.thumbnail} 
            alt={data.title} 
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md border ${getPlatformColor(data.platform)}`}>
              {data.platform}
            </span>
          </div>

          {data.duration && (
            <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-white text-sm font-medium flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              {formatDuration(data.duration)}
            </div>
          )}
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/50">
              <PlaySquare className="w-8 h-8 ml-1" />
            </div>
          </div>
        </div>

        {/* Info & Formats Section */}
        <div className="flex-1 p-6 md:p-8 flex flex-col">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-4 line-clamp-3 leading-tight">
            {data.title || "Untitled Video"}
          </h2>
          
          <div className="flex-1 flex flex-col gap-6 mt-4">
            
            {videoFormats.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <Video className="w-4 h-4" /> Video Downloads
                </h3>
                <div className="flex flex-col gap-2">
                  {videoFormats.map(renderFormat)}
                </div>
              </div>
            )}

            {audioFormats.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 mt-4">
                  <Music className="w-4 h-4" /> Audio Extracts
                </h3>
                <div className="flex flex-col gap-2">
                  {audioFormats.map(renderFormat)}
                </div>
              </div>
            )}

          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              onClick={onReset}
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-semibold bg-white/5 hover:bg-white/10 text-foreground transition-colors border border-white/10 hover:border-white/20"
            >
              Download Another Video
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-center w-full my-4">
         <AdBanner />
      </div>

    </motion.div>
  );
}
