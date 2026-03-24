import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Link as LinkIcon, Loader2, ClipboardPaste, AlertCircle, Music, Sparkles } from "lucide-react";
import { useFetchVideoInfo } from "@workspace/api-client-react";
import { useClipboard } from "@/hooks/use-clipboard";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AdBanner } from "@/components/AdBanner";
import { VideoResult } from "@/components/VideoResult";

export default function Home() {
  const [url, setUrl] = useState("");
  const { readFromClipboard } = useClipboard();
  
  // Using the generated hook from Orval
  const { mutate, isPending, data, error, reset } = useFetchVideoInfo({
    mutation: {
      onSuccess: () => {
        // Scroll slightly down to results
        window.scrollTo({ top: 300, behavior: 'smooth' });
      }
    }
  });

  const handlePaste = async () => {
    const text = await readFromClipboard();
    if (text) {
      setUrl(text);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    
    // The generated type for body is { data: BodyType<VideoInfoRequest> }
    mutate({ data: { url: url.trim() } });
  };

  const handleReset = () => {
    setUrl("");
    reset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />
      
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col items-center">
        
        <AdBanner className="mb-12" />

        <div className="w-full max-w-3xl flex flex-col items-center text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-muted-foreground mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Supports TikTok, Instagram & Facebook
            </div>
            
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6">
              Download Videos <br/>
              <span className="text-gradient-primary">Instantly.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Paste any social media link below to fetch high-quality video formats and audio instantly. No watermarks, no registration required.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="w-full"
          >
            <form onSubmit={handleSubmit} className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-emerald-600/50 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative flex flex-col sm:flex-row items-center p-2 rounded-2xl bg-card border border-white/10 shadow-2xl">
                
                <div className="flex-1 flex items-center px-4 w-full h-14">
                  <LinkIcon className="w-5 h-5 text-muted-foreground mr-3 flex-shrink-0" />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste TikTok, Instagram, or Facebook link here..."
                    className="w-full bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/70 text-base md:text-lg focus:ring-0"
                    required
                  />
                  {url === "" && (
                    <button
                      type="button"
                      onClick={handlePaste}
                      className="ml-2 p-2 rounded-lg text-muted-foreground hover:bg-white/10 hover:text-foreground transition-colors flex items-center gap-1.5 text-sm font-medium"
                      title="Paste from clipboard"
                    >
                      <ClipboardPaste className="w-4 h-4" />
                      <span className="hidden sm:inline">Paste</span>
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isPending || !url.trim()}
                  className="w-full sm:w-auto h-14 px-8 mt-2 sm:mt-0 rounded-xl font-bold bg-primary text-primary-foreground flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-70 disabled:cursor-not-allowed transition-all glow-primary hover:-translate-y-0.5 active:translate-y-0"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Download className="w-5 h-5" />
                      Download
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                className="mt-6 w-full max-w-2xl"
              >
                <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-left text-destructive-foreground">
                  <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-destructive">Failed to fetch video</h4>
                    <p className="text-sm opacity-90 mt-1">
                      {/* Extract message safely from Axios/Custom Fetch error if possible */}
                      {(error as any)?.response?.data?.message || (error as any)?.message || "Please check the URL and try again. The video might be private or unsupported."}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        <AnimatePresence mode="wait">
          {data && !isPending && (
            <div className="w-full pb-16">
              <VideoResult data={data} onReset={handleReset} />
            </div>
          )}
        </AnimatePresence>

        {/* Feature Highlights when empty */}
        {!data && !isPending && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 opacity-60"
          >
             <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/5 border border-white/5">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
                  <Download className="w-6 h-6" />
                </div>
                <h3 className="font-display font-semibold mb-2">High Quality</h3>
                <p className="text-sm text-muted-foreground">Download videos in their original resolution without any loss of quality.</p>
             </div>
             <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/5 border border-white/5">
                <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 mb-4">
                  <Music className="w-6 h-6" />
                </div>
                <h3 className="font-display font-semibold mb-2">Audio Extraction</h3>
                <p className="text-sm text-muted-foreground">Easily extract and download just the audio track in MP3 format.</p>
             </div>
             <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/5 border border-white/5">
                <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 mb-4">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="font-display font-semibold mb-2">No Watermarks</h3>
                <p className="text-sm text-muted-foreground">Get clean videos ready for your own editing and repurposing.</p>
             </div>
          </motion.div>
        )}

      </main>

      <Footer />
    </div>
  );
}
