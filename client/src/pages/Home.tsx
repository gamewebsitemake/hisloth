import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Trash2, AlertTriangle, ShieldAlert, Activity, CheckCircle2, XCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

interface LogEntry {
  id: number;
  text: string;
  type: "info" | "success" | "error" | "warning";
  timestamp: string;
}

export default function WebhookNuker() {
  const [url, setUrl] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isNuking, setIsNuking] = useState(false);
  const [targetInfo, setTargetInfo] = useState<{ valid: boolean; name?: string; channel?: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addLog = (text: string, type: "info" | "success" | "error" | "warning" = "info") => {
    const now = new Date();
    const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    setLogs(prev => [...prev, { id: Date.now(), text, type, timestamp }]);
  };

  // Auto-scroll logs
  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [logs]);

  const handleAnalyze = async () => {
    if (!url) {
      addLog("ERROR: No target URL provided", "error");
      return;
    }

    setIsAnalyzing(true);
    setTargetInfo(null);
    addLog(`INIT: Analyzing target: ${url.substring(0, 30)}...`, "info");

    // Simulate analysis delay
    await new Promise(r => setTimeout(r, 1500));

    if (url.includes("discord.com/api/webhooks") || url.includes("discordapp.com/api/webhooks")) {
      setTargetInfo({ valid: true, name: "Spidey Bot", channel: "#general" });
      addLog("SUCCESS: Valid Discord Webhook signature detected", "success");
      addLog("TARGET_LOCKED: Ready for termination", "warning");
    } else {
      setTargetInfo({ valid: false });
      addLog("ERROR: Invalid Webhook signature. Target unreachable.", "error");
    }
    setIsAnalyzing(false);
  };

  const handleNuke = async () => {
    if (!url) return;
    
    setIsNuking(true);
    addLog("INIT: TERMINATION SEQUENCE STARTED", "warning");
    
    // Dramatic fake sequence
    const steps = [
      { text: "Establishing secure connection...", delay: 800 },
      { text: "Bypassing rate limits...", delay: 1200 },
      { text: "Injecting termination payload...", delay: 1000 },
      { text: "Server response: 204 No Content", delay: 1500 },
    ];

    for (const step of steps) {
      await new Promise(r => setTimeout(r, step.delay));
      addLog(step.text, "info");
    }

    try {
      // Attempt actual delete if it's a real URL (CORS might block this in browser, but we try)
      // For mockup safety we'll just simulate the success visual mostly
      // await fetch(url, { method: 'DELETE' }); 
      
      addLog("SUCCESS: Webhook successfully deleted.", "success");
      addLog("Target destroyed.", "success");
      setTargetInfo(null);
      setUrl("");
    } catch (e) {
      addLog("ERROR: Connection refused. Target may already be dead.", "error");
    }
    
    setIsNuking(false);
  };

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono p-4 md:p-8 flex flex-col items-center justify-center relative">
      <div className="scanline"></div>
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl mb-8 flex items-center justify-between border-b border-green-900/50 pb-4"
      >
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-8 h-8 text-green-500 animate-pulse" />
          <div>
            <h1 className="text-3xl font-tech tracking-wider text-glow font-bold uppercase">Webhook Nuker</h1>
            <p className="text-xs text-green-700 tracking-[0.2em]">V.2.0.4 // SYSTEM_OVERRIDE</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs text-green-800">
          <Activity className="w-4 h-4" />
          <span>NETWORK: SECURE</span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full max-w-5xl">
        
        {/* Control Panel */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 space-y-6"
        >
          <Card className="bg-zinc-950 border border-green-900/50 shadow-[0_0_30px_rgba(0,255,0,0.05)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-green-500/20"></div>
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-green-600">Target Configuration</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input 
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://discord.com/api/webhooks/..."
                      className="bg-black/50 border-green-900 text-green-400 placeholder:text-green-900/50 focus-visible:ring-green-500/50 font-mono h-12 pl-4 pr-10"
                      data-testid="input-webhook-url"
                    />
                    <div className="absolute right-3 top-3">
                      {targetInfo?.valid && <CheckCircle2 className="w-6 h-6 text-green-500" />}
                      {targetInfo?.valid === false && <XCircle className="w-6 h-6 text-red-500" />}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || isNuking}
                  className="flex-1 bg-green-900/20 border border-green-700 text-green-400 hover:bg-green-900/40 hover:text-green-300 h-12 uppercase tracking-widest font-bold transition-all duration-300"
                  data-testid="button-analyze"
                >
                  {isAnalyzing ? "Scanning..." : "Analyze Target"}
                </Button>
                
                <Button 
                  onClick={handleNuke}
                  disabled={!targetInfo?.valid || isNuking}
                  className="flex-1 bg-red-950/20 border border-red-900 text-red-500 hover:bg-red-900/40 hover:text-red-400 hover:shadow-[0_0_20px_rgba(255,0,0,0.3)] h-12 uppercase tracking-widest font-bold transition-all duration-300 group"
                  data-testid="button-nuke"
                >
                  <Trash2 className="mr-2 w-5 h-5 group-hover:animate-bounce" />
                  {isNuking ? "TERMINATING..." : "NUKE TARGET"}
                </Button>
              </div>
            </div>
          </Card>

          {/* Status Display */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-black border border-green-900/30 p-4 flex flex-col items-center justify-center min-h-[120px]">
              <span className="text-green-800 text-xs uppercase tracking-widest mb-2">Target Status</span>
              <div className={`text-2xl font-bold font-tech ${targetInfo?.valid ? "text-green-400 text-glow" : "text-green-900"}`}>
                {targetInfo ? (targetInfo.valid ? "LOCKED ON" : "INVALID") : "IDLE"}
              </div>
            </Card>
            <Card className="bg-black border border-green-900/30 p-4 flex flex-col items-center justify-center min-h-[120px]">
              <span className="text-green-800 text-xs uppercase tracking-widest mb-2">Protocol</span>
              <div className="text-2xl font-bold font-tech text-green-400 text-glow">
                HTTPS/TLS
              </div>
            </Card>
          </div>
        </motion.div>

        {/* Console Output */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="h-full min-h-[400px] lg:min-h-0"
        >
          <Card className="h-full bg-black border border-green-900/50 flex flex-col shadow-inner shadow-green-900/10 overflow-hidden">
            <div className="bg-green-950/20 p-2 border-b border-green-900/50 flex items-center justify-between">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
              </div>
              <div className="text-[10px] text-green-600 uppercase tracking-widest flex items-center gap-1">
                <Terminal className="w-3 h-3" />
                System Log
              </div>
            </div>
            <ScrollArea className="flex-1 p-4 font-mono text-xs md:text-sm" ref={scrollRef}>
              <div className="space-y-1">
                {logs.length === 0 && (
                  <div className="text-green-900 animate-pulse">_ Waiting for input...</div>
                )}
                {logs.map((log) => (
                  <div key={log.id} className="flex gap-2">
                    <span className="text-green-800 shrink-0">[{log.timestamp}]</span>
                    <span className={`
                      ${log.type === 'error' ? 'text-red-500 font-bold' : ''}
                      ${log.type === 'success' ? 'text-green-400 font-bold' : ''}
                      ${log.type === 'warning' ? 'text-yellow-500' : ''}
                      ${log.type === 'info' ? 'text-green-600' : ''}
                    `}>
                      {log.type === 'error' ? '>> ' : '> '}
                      {log.text}
                    </span>
                  </div>
                ))}
                {(isAnalyzing || isNuking) && (
                  <div className="animate-pulse text-green-500 mt-2">_</div>
                )}
              </div>
            </ScrollArea>
          </Card>
        </motion.div>

      </div>

      {/* Footer */}
      <div className="fixed bottom-4 right-4 text-[10px] text-green-900 text-right hidden md:block">
        <p>SECURE CONNECTION ESTABLISHED</p>
        <p>IP: 192.168.X.X [MASKED]</p>
      </div>
    </div>
  );
}
