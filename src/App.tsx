import { useState } from "react";
import { Download, Link as LinkIcon, Loader2, AlertCircle, CheckCircle2, Video, User, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "motion/react";
import axios from "axios";

interface VideoVariant {
  url: string;
  type: string;
  bitrate: number;
  quality: string;
}

interface TweetData {
  id: string;
  text: string;
  user: {
    name: string;
    screen_name: string;
    profile_image_url_https: string;
  };
  thumbnail: string;
  duration: number;
  variants: VideoVariant[];
}

export default function App() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TweetData | null>(null);

  const handleFetch = async () => {
    if (!url) return;
    
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const response = await axios.get(`/api/download?url=${encodeURIComponent(url)}`);
      setData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to fetch video. Please check the URL and try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0f1115] text-slate-100 font-sans selection:bg-blue-500/30">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 py-12 md:py-24">
        {/* Header */}
        <header className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center justify-center p-3 mb-6 rounded-2xl bg-blue-600/10 border border-blue-500/20">
              <Video className="w-8 h-8 text-blue-500" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400">
              X Video Downloader
            </h1>
            <p className="text-slate-400 text-lg max-w-lg mx-auto">
              Download high-quality videos from X (Twitter) in seconds. 
              Simply paste the tweet link below.
            </p>
          </motion.div>
        </header>

        {/* Search Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-12"
        >
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-500" />
            <div className="relative flex gap-2 p-2 bg-[#1a1d24] border border-slate-800 rounded-2xl">
              <div className="flex-1 flex items-center px-4">
                <LinkIcon className="w-5 h-5 text-slate-500 mr-3" />
                <Input
                  type="text"
                  placeholder="Paste X (Twitter) link here..."
                  className="border-none bg-transparent focus-visible:ring-0 text-lg p-0 h-12 placeholder:text-slate-600"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleFetch()}
                />
              </div>
              <Button 
                onClick={handleFetch} 
                disabled={loading || !url}
                className="h-12 px-8 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all active:scale-95 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Fetch"}
              </Button>
            </div>
          </div>
          
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}
        </motion.div>

        {/* Loading State */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <Card className="bg-[#1a1d24] border-slate-800 overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="w-12 h-12 rounded-full bg-slate-800" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32 bg-slate-800" />
                      <Skeleton className="h-3 w-24 bg-slate-800" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-4 w-full bg-slate-800" />
                  <Skeleton className="h-4 w-3/4 bg-slate-800" />
                  <Skeleton className="aspect-video w-full rounded-xl bg-slate-800" />
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Section */}
        <AnimatePresence>
          {data && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="space-y-6"
            >
              <Card className="bg-[#1a1d24] border-slate-800 overflow-hidden shadow-2xl">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img 
                          src={data.user.profile_image_url_https} 
                          alt={data.user.name}
                          className="w-12 h-12 rounded-full border border-slate-700"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-0.5 border-2 border-[#1a1d24]">
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        </div>
                      </div>
                      <div>
                        <CardTitle className="text-lg font-bold text-white leading-tight">
                          {data.user.name}
                        </CardTitle>
                        <CardDescription className="text-slate-500 font-medium">
                          @{data.user.screen_name}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="text-slate-500">
                      <ExternalLink className="w-5 h-5 cursor-pointer hover:text-blue-500 transition-colors" onClick={() => window.open(url, '_blank')} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <p className="text-slate-200 text-lg leading-relaxed">
                    {data.text}
                  </p>
                  
                  <div className="relative group overflow-hidden rounded-2xl border border-slate-800">
                    <img 
                      src={data.thumbnail} 
                      alt="Video thumbnail"
                      className="w-full aspect-video object-cover transition duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                    <div className="absolute bottom-4 right-4 px-2 py-1 bg-black/60 backdrop-blur-md rounded-md text-xs font-mono text-white border border-white/10">
                      {formatDuration(data.duration)}
                    </div>
                  </div>

                  <Separator className="bg-slate-800" />

                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                      Available Qualities
                    </h3>
                    <div className="grid gap-3">
                      {data.variants.map((variant, index) => (
                        <div 
                          key={index}
                          className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-blue-500/50 transition-all group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all">
                              <Download className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="font-bold text-white">{variant.quality}</div>
                              <div className="text-xs text-slate-500 font-mono">
                                {variant.bitrate ? `${Math.round(variant.bitrate / 1000)} kbps` : 'Standard Bitrate'}
                              </div>
                            </div>
                          </div>
                          <Button 
                            variant="secondary"
                            className="bg-slate-800 hover:bg-slate-700 text-white border-none"
                            onClick={() => window.open(variant.url, '_blank')}
                          >
                            Download
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-slate-900/30 border-t border-slate-800 py-4 justify-center">
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <User className="w-3 h-3" />
                    Fetched successfully for @{data.user.screen_name}
                  </p>
                </CardFooter>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-24 text-center text-slate-600">
          <p className="text-sm mb-2">
            This tool is for personal use only. Please respect copyright and X's terms of service.
          </p>
          <div className="flex justify-center gap-4 text-xs font-medium uppercase tracking-widest">
            <span className="hover:text-slate-400 transition-colors cursor-pointer">Privacy</span>
            <span className="hover:text-slate-400 transition-colors cursor-pointer">Terms</span>
            <span className="hover:text-slate-400 transition-colors cursor-pointer">API</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
