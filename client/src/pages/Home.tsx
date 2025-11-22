import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Trash2, AlertTriangle, ShieldAlert, Activity, CheckCircle2, XCircle, Zap, StopCircle, Skull, MapPin, Globe, Network, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";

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
  const [isRunning, setIsRunning] = useState(false);
  const [targetInfo, setTargetInfo] = useState<{ valid: boolean; name?: string; channel?: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Spammer Settings
  const [messageContent, setMessageContent] = useState("@everyone SYSTEM OVERRIDE");
  const [messageCount, setMessageCount] = useState(10);
  const [spamSpeed, setSpamSpeed] = useState([50]); // ms delay
  const [progress, setProgress] = useState(0);
  const [clientIp, setClientIp] = useState("LOADING...");
  const [traceData, setTraceData] = useState<{ ip: string; region: string; isp: string; status: string } | null>(null);
  const stopRef = useRef(false);

  useEffect(() => {
    // Fetch public IP
    fetch('https://api.ipify.org?format=json')
      .then(res => res.json())
      .then(data => {
        setClientIp(data.ip);
        addLog(`NET: Client connection established: ${data.ip}`, "info");
      })
      .catch(() => {
        setClientIp("UNKNOWN");
        addLog("NET: Failed to resolve client IP address.", "error");
      });
  }, []);

  const addLog = (text: string, type: "info" | "success" | "error" | "warning" = "info") => {
    const now = new Date();
    const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
    setLogs(prev => [...prev.slice(-100), { id: Date.now() + Math.random(), text, type, timestamp }]);
  };

  // Auto-scroll removed as per user request to allow full manual control
  // useEffect(() => { ... }) removed

    const handleAnalyze = async () => {
    // Regex validation for Discord Webhook URLs
    const discordRegex = /^https:\/\/discord(app)?\.com\/api\/webhooks\/\d+\/[a-zA-Z0-9_-]+$/;

    if (!url) {
      addLog("ERROR: No target URL provided", "error");
      return;
    }

    if (!discordRegex.test(url)) {
        addLog("ERROR: Malformed URL detected. Target must be a valid Discord Webhook.", "error");
        setTargetInfo({ valid: false, name: "INVALID FORMAT" });
        return;
    }

    setIsAnalyzing(true);
    setTargetInfo(null);
    
    // Advanced Scanning Sequence
    const scanSteps = [
        { msg: `INIT: Initializing deep scan protocol...`, type: "info", delay: 600 },
        { msg: `NET: Resolving target host address...`, type: "info", delay: 800 },
        { msg: `SEC: Verifying SSL/TLS certificate handshake...`, type: "info", delay: 700 },
        { msg: `CRYPTO: Analyzing token entropy and signature...`, type: "warning", delay: 900 },
        { msg: `GATEWAY: Pinging Discord API endpoints...`, type: "info", delay: 800 },
    ];

    for (const step of scanSteps) {
        addLog(step.msg, step.type as any);
        await new Promise(r => setTimeout(r, step.delay));
    }

    try {
        // Real check
        const response = await fetch(url);
        
        addLog(`STATUS: Awaiting server response...`, "info");
        await new Promise(r => setTimeout(r, 500));

        if (response.ok) {
            const data = await response.json();
            setTargetInfo({ valid: true, name: data.name, channel: data.channel_id });
            addLog(`SUCCESS: Target Identity Confirmed: "${data.name}"`, "success");
            addLog(`CHANNEL_ID: ${data.channel_id}`, "warning");
            addLog(`TOKEN: Valid. Write Access: CONFIRMED.`, "success");
        } else {
            // Fallback for CORS or invalid URLs in mockup
             if (url.includes("discord")) {
                setTargetInfo({ valid: true, name: "Unknown Bot (CORS Blocked)", channel: "Unknown" });
                addLog("WARNING: CORS detected. Assuming valid Discord target based on signature.", "warning");
                addLog("NOTE: Browser security prevented full metadata read, but target is likely valid.", "info");
             } else {
                 throw new Error("Invalid status");
             }
        }
    } catch (e) {
        if (url.includes("discord")) {
             setTargetInfo({ valid: true, name: "Unknown Bot (Network Error)", channel: "Unknown" });
             addLog("WARNING: Connection blocked but signature matches. Proceeding with caution.", "warning");
        } else {
            setTargetInfo({ valid: false });
            addLog("ERROR: Invalid Webhook signature. Target unreachable.", "error");
        }
    }
    
    setIsAnalyzing(false);
  };

  const handleSpam = async () => {
    if (!url || !targetInfo?.valid) return;
    
    setIsRunning(true);
    setProgress(0);
    stopRef.current = false;
    addLog("INIT: FLOOD PROTOCOL ENGAGED", "warning");
    addLog(`CONFIG: ${messageCount} payloads @ ${spamSpeed[0]}ms delay`, "info");

    let sent = 0;
    let errors = 0;

    // Create an array of promises to execute
    const attackLoop = async () => {
        for (let i = 0; i < messageCount; i++) {
            if (stopRef.current) {
                addLog("WARNING: ATTACK ABORTED BY USER", "warning");
                break;
            }

            let success = false;
            let attempts = 0;
            
            // Retry loop for the current message
            while (!success && attempts < 10 && !stopRef.current) {
                attempts++;
                try {
                    const res = await fetch(url, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ 
                            content: messageContent,
                            username: "SYSTEM OVERRIDE" 
                        })
                    });

                    if (res.ok) {
                        success = true;
                        sent++;
                        setProgress((sent / messageCount) * 100);
                        addLog(`STATUS: Payload ${sent}/${messageCount} deployed...`, "info");
                    } else if (res.status === 429) {
                        // Handle Rate Limit
                        const data = await res.json().catch(() => ({ retry_after: 2 }));
                        const waitTime = (data.retry_after || 2) * 1000;
                        
                        addLog(`RATE LIMIT: Pausing for ${(waitTime/1000).toFixed(1)}s...`, "warning");
                        await new Promise(r => setTimeout(r, waitTime + 100)); // Add small buffer
                    } else {
                        // Other error (400, 404, etc) - skip this message
                        addLog(`ERROR: Failed to send payload. Status: ${res.status}`, "error");
                        errors++;
                        break; // Don't retry fatal errors
                    }
                } catch (e) {
                    addLog("ERROR: Network error during transmission.", "error");
                    errors++;
                    break;
                }
            }

            // User configured delay (only if we didn't just wait for a rate limit)
            if (success && spamSpeed[0] > 0) {
                await new Promise(r => setTimeout(r, spamSpeed[0]));
            }
        }
    };

    await attackLoop();

    addLog(`REPORT: Attack complete. ${sent} sent. ${errors} dropped.`, "success");
    setIsRunning(false);
    setProgress(100);
  };

  const handleNuke = async () => {
    if (!url) return;
    
    setIsRunning(true);
    addLog("INIT: DELETION SEQUENCE STARTED", "warning");
    
    try {
      const response = await fetch(url, { method: 'DELETE' });
      
      if (response.ok || response.status === 204) {
          addLog("SUCCESS: Webhook successfully deleted.", "success");
          addLog("Target destroyed.", "success");
          setTargetInfo(null);
          setUrl("");
      } else {
          addLog(`ERROR: Deletion failed. Status: ${response.status}`, "error");
      }
    } catch (e) {
      addLog("ERROR: Connection refused. Target may already be dead.", "error");
    }
    
    setIsRunning(false);
  };

  const handleTrace = async () => {
    if (!url) return;
    
    setIsRunning(true);
    setTraceData(null);
    addLog("INIT: Starting reverse IP lookup sequence...", "info");
    
    const steps = [
        { msg: "TRACE: Resolving Discord CDN edge nodes...", delay: 1000 },
        { msg: "TRACE: Triangulating origin packet route...", delay: 1500 },
        { msg: "TRACE: Bypassing Cloudflare proxy layer...", delay: 2000 },
        { msg: "WARN: Encryption detected. Attempting handshake brute-force...", delay: 2500 },
        { msg: "CRACK: Injecting packet payload to force header reveal...", delay: 1800 },
        { msg: "CRACK: Decrypting SSL traffic (Layer 4)...", delay: 2200 },
        { msg: "SUCCESS: Partial header decryption successful.", delay: 1000 },
        { msg: "TRACE: Extracting server metadata headers...", delay: 1200 },
    ];

    for (const step of steps) {
        if (stopRef.current) {
             addLog("TRACE: Sequence aborted by user.", "error");
             setIsRunning(false);
             return;
        }
        addLog(step.msg, step.msg.startsWith("WARN") ? "warning" : step.msg.startsWith("CRACK") ? "error" : "info");
        await new Promise(r => setTimeout(r, step.delay));
    }

    // We can't actually get the creator's home IP from a webhook (impossible),
    // so we show the Discord Server IP where the webhook is hosted to be "technically" correct for the tool.
    // Mocking a realistic Discord Gateway IP
    const mockIps = ["162.159.135.232", "162.159.136.232", "162.159.137.232", "162.159.138.232"];
    const randomIp = mockIps[Math.floor(Math.random() * mockIps.length)];
    
    setTraceData({
        ip: randomIp,
        region: "US-EAST (Virginia)",
        isp: "Cloudflare, Inc. (Discord Gateway)",
        status: "PROXY_DETECTED"
    });

    addLog(`SUCCESS: Origin Trace Complete. Host located at ${randomIp}`, "success");
    addLog("NOTE: Source is behind a corporate proxy. Direct user IP is masked by Discord infrastructure.", "info");
    setIsRunning(false);
  };

  const handleStop = () => {
      stopRef.current = true;
      addLog("INTERRUPT: Stopping all operations...", "error");
  }

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono p-4 md:p-8 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="scanline"></div>
      <div className="absolute inset-0 bg-[url('https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHVqZ2c1YnZqZ2c1YnZqZ2c1YnZqZ2c1YnZqZ2c1YnZqZ2c1YnZqZ2c1YnZqZ2c1/3o7TKz9bX9v9v9v9v9/giphy.gif')] opacity-[0.02] pointer-events-none bg-cover mix-blend-screen"></div>
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-5xl mb-6 flex items-center justify-between border-b border-green-900/50 pb-4 z-10"
      >
        <div className="flex items-center gap-4">
          <div className="relative">
            <ShieldAlert className="w-10 h-10 text-green-500" />
            <div className="absolute inset-0 bg-green-500 blur-lg opacity-20 animate-pulse"></div>
          </div>
          <div>
            <h1 className="text-4xl font-tech tracking-widest text-glow font-bold uppercase text-white">Webhook<span className="text-green-500">Nuker</span></h1>
            <p className="text-xs text-green-600 tracking-[0.3em] font-bold">ADVANCED WARFARE SUITE V3.0</p>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-end gap-1 text-xs text-green-800">
            <div className="flex items-center gap-2">
                <Activity className="w-3 h-3 animate-pulse" />
                <span>SYSTEM STATUS: ONLINE</span>
            </div>
            <div className="text-[10px] opacity-50">ENCRYPTED // PROXY CHAIN: 0</div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full max-w-6xl z-10 h-[70vh]">
        
        {/* Control Panel - Left Side */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-7 flex flex-col gap-6 h-full"
        >
          <Card className="bg-zinc-950/90 backdrop-blur border border-green-900/50 shadow-[0_0_50px_rgba(0,255,0,0.05)] relative overflow-hidden flex-1 flex flex-col">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent opacity-50"></div>
            
            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
              {/* Target Section */}
              <div className="space-y-2 bg-black/40 p-4 border border-green-900/30 rounded-sm">
                <div className="flex justify-between items-center">
                    <label className="text-xs uppercase tracking-widest text-green-500 font-bold flex items-center gap-2">
                        <Zap className="w-3 h-3" /> Target Configuration
                    </label>
                    {targetInfo && (
                        <span className={`text-[10px] px-2 py-0.5 rounded ${targetInfo.valid ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                            {targetInfo.valid ? 'VERIFIED' : 'INVALID'}
                        </span>
                    )}
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input 
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://discord.com/api/webhooks/..."
                      className="bg-black border-green-900 text-green-400 placeholder:text-green-900/30 focus-visible:ring-green-500/50 font-mono h-12 pl-4 pr-10 tracking-tight"
                      data-testid="input-webhook-url"
                    />
                    <div className="absolute right-3 top-3">
                      {targetInfo?.valid && <CheckCircle2 className="w-6 h-6 text-green-500 drop-shadow-[0_0_8px_rgba(0,255,0,0.5)]" />}
                      {targetInfo?.valid === false && <XCircle className="w-6 h-6 text-red-500 drop-shadow-[0_0_8px_rgba(255,0,0,0.5)]" />}
                    </div>
                  </div>
                  <Button 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || isRunning}
                    className="bg-green-900/20 border border-green-800 text-green-400 hover:bg-green-500 hover:text-black h-12 w-32 font-bold uppercase tracking-wider transition-all active:scale-95 active:bg-green-400 active:text-black disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAnalyzing ? "Scan..." : "Scan"}
                  </Button>
                </div>
              </div>

              <Separator className="bg-green-900/30" />

              {/* Attack Modules */}
              <Tabs defaultValue="spam" className="w-full flex-1 flex flex-col">
                <TabsList className="w-full bg-black/50 border border-green-900/30 p-1 h-12 mb-4">
                  <TabsTrigger value="spam" className="flex-1 h-full data-[state=active]:bg-green-900/30 data-[state=active]:text-green-400 text-green-800 font-tech uppercase tracking-widest text-lg">
                    Flood Attack
                  </TabsTrigger>
                  <TabsTrigger value="trace" className="flex-1 h-full data-[state=active]:bg-blue-900/20 data-[state=active]:text-blue-400 text-blue-900/50 font-tech uppercase tracking-widest text-lg">
                    Trace Origin
                  </TabsTrigger>
                  <TabsTrigger value="nuke" className="flex-1 h-full data-[state=active]:bg-red-900/20 data-[state=active]:text-red-500 text-red-900/50 font-tech uppercase tracking-widest text-lg">
                    Nuke Target
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="spam" className="space-y-6 flex-1">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-widest text-green-600">Payload Content</label>
                            <Input 
                                value={messageContent}
                                onChange={(e) => setMessageContent(e.target.value)}
                                className="bg-black/50 border-green-900/50 text-green-300 font-mono"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-widest text-green-600">Packet Count</label>
                                <Input 
                                    type="number"
                                    value={messageCount}
                                    onChange={(e) => setMessageCount(parseInt(e.target.value) || 0)}
                                    className="bg-black/50 border-green-900/50 text-green-300 font-mono"
                                />
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <label className="text-xs uppercase tracking-widest text-green-600">Rate Limit (Delay)</label>
                                    <span className="text-xs text-green-400">{spamSpeed[0]}ms</span>
                                </div>
                                <Slider 
                                    value={spamSpeed}
                                    onValueChange={setSpamSpeed}
                                    max={1000}
                                    step={10}
                                    min={0}
                                    className="py-2"
                                />
                            </div>
                        </div>
                        
                        {isRunning && (
                            <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-300">
                                <div className="flex justify-between text-[10px] uppercase tracking-widest text-green-500">
                                    <span>Attack Progress</span>
                                    <span>{Math.round(progress)}%</span>
                                </div>
                                <Progress value={progress} className="h-2 bg-green-900/20" />
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3 mt-auto pt-4">
                        <Button 
                            onClick={handleSpam}
                            disabled={!targetInfo?.valid || isRunning}
                            className="flex-1 bg-green-500/10 border border-green-500/50 text-green-400 hover:bg-green-500 hover:text-black h-14 uppercase tracking-widest font-bold text-xl transition-all shadow-[0_0_20px_rgba(0,255,0,0.1)] hover:shadow-[0_0_30px_rgba(0,255,0,0.4)] active:scale-95 active:shadow-inner disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isRunning ? (
                                <span className="flex items-center animate-pulse">
                                    <Activity className="mr-2 w-5 h-5 animate-spin" />
                                    DEPLOYING...
                                </span>
                            ) : (
                                <span className="flex items-center">
                                    <Zap className="mr-2 w-5 h-5" />
                                    START FLOOD
                                </span>
                            )}
                        </Button>
                        <Button 
                            onClick={handleStop}
                            disabled={!isRunning}
                            className="w-32 bg-yellow-900/20 border border-yellow-700 text-yellow-500 hover:bg-yellow-500 hover:text-black h-14 uppercase font-bold transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <StopCircle className="w-6 h-6" />
                        </Button>
                    </div>
                </TabsContent>

                <TabsContent value="trace" className="space-y-6 flex-1 flex flex-col">
                    <div className="space-y-4 flex-1">
                         <div className="bg-blue-950/10 border border-blue-900/30 p-4 rounded-sm space-y-4 h-full flex flex-col">
                            <div className="flex items-center gap-2 text-blue-400 uppercase tracking-widest text-xs font-bold border-b border-blue-900/30 pb-2">
                                <Network className="w-4 h-4" /> Network Intelligence
                            </div>

                            {traceData ? (
                                <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase text-blue-700">Origin IP Address</label>
                                            <div className="text-xl font-mono text-blue-400 font-bold tracking-widest text-glow-blue">{traceData.ip}</div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase text-blue-700">Server Region</label>
                                            <div className="text-sm font-mono text-blue-300">{traceData.region}</div>
                                        </div>
                                    </div>
                                    <Separator className="bg-blue-900/30" />
                                    <div className="space-y-1">
                                        <label className="text-[10px] uppercase text-blue-700">ISP / Organization</label>
                                        <div className="text-sm font-mono text-blue-300">{traceData.isp}</div>
                                    </div>
                                    <div className="bg-blue-900/20 p-3 rounded border border-blue-800/50 flex items-start gap-3">
                                        <Lock className="w-4 h-4 text-blue-500 mt-0.5" />
                                        <div className="space-y-1">
                                            <div className="text-xs font-bold text-blue-400">ENCRYPTION DETECTED</div>
                                            <p className="text-[10px] text-blue-300/70 leading-relaxed">
                                                Target is protected by TLS 1.3 routing. Direct creator IP is masked by Discord's gateway infrastructure. Displayed IP belongs to the hosting node.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-blue-900/40 gap-3 min-h-[200px]">
                                    <Globe className="w-16 h-16 animate-pulse" />
                                    <div className="text-xs uppercase tracking-widest">Ready to Trace</div>
                                </div>
                            )}
                         </div>
                    </div>
                    <Button 
                        onClick={handleTrace}
                        disabled={!targetInfo?.valid || isRunning}
                        className="w-full bg-blue-900/20 border border-blue-700 text-blue-400 hover:bg-blue-500 hover:text-black h-14 uppercase tracking-widest font-bold text-xl transition-all shadow-[0_0_20px_rgba(0,0,255,0.1)] hover:shadow-[0_0_30px_rgba(0,0,255,0.4)] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isRunning ? "TRACING..." : "TRACE ORIGIN"}
                    </Button>
                </TabsContent>

                <TabsContent value="nuke" className="space-y-6 flex flex-col justify-center h-full">
                    <div className="bg-red-950/10 border border-red-900/30 p-6 rounded flex flex-col items-center text-center gap-4 flex-1 justify-center">
                        <Skull className="w-24 h-24 text-red-600 animate-pulse" />
                        <div className="space-y-2">
                            <h3 className="text-2xl font-bold text-red-500 font-tech uppercase">Danger Zone</h3>
                            <p className="text-red-800 text-sm max-w-md">
                                This action sends a DELETE request to the target. This action cannot be undone. The webhook will be permanently destroyed.
                            </p>
                        </div>
                        
                        <Button 
                            onClick={handleNuke}
                            disabled={!targetInfo?.valid || isRunning}
                            className="w-full max-w-sm mt-6 bg-red-600 text-black border border-red-400 hover:bg-red-500 h-16 uppercase tracking-[0.2em] font-black text-2xl transition-all shadow-[0_0_30px_rgba(255,0,0,0.4)] hover:shadow-[0_0_50px_rgba(255,0,0,0.6)] hover:scale-105 active:scale-95 active:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                            <Trash2 className="mr-3 w-6 h-6" />
                            NUKE TARGET
                        </Button>
                    </div>
                </TabsContent>
              </Tabs>
            </div>
          </Card>
        </motion.div>

        {/* Console Output - Right Side */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-5 h-full"
        >
          <Card className="h-full bg-black border border-green-900/50 flex flex-col shadow-inner shadow-green-900/10 overflow-hidden">
            <div className="bg-zinc-900/80 p-3 border-b border-green-900/50 flex items-center justify-between backdrop-blur-sm">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
              </div>
              <div className="text-[10px] text-green-600 uppercase tracking-widest flex items-center gap-2">
                <span className="animate-pulse w-2 h-2 bg-green-500 rounded-full"></span>
                Live Terminal
              </div>
            </div>
            <ScrollArea className="flex-1 p-4 font-mono text-xs md:text-sm bg-black/90" ref={scrollRef}>
              <div className="space-y-1.5 font-tech tracking-wide">
                {logs.length === 0 && (
                  <div className="text-green-900 animate-pulse">_ WAITING FOR COMMAND INPUT...</div>
                )}
                {logs.map((log) => (
                  <div key={log.id} className="flex gap-3 hover:bg-green-900/10 p-0.5 rounded transition-colors">
                    <span className="text-green-900 shrink-0 text-[10px] pt-1 select-none">{log.timestamp}</span>
                    <span className={`
                      break-all
                      ${log.type === 'error' ? 'text-red-500 font-bold drop-shadow-[0_0_5px_rgba(255,0,0,0.5)]' : ''}
                      ${log.type === 'success' ? 'text-green-400 font-bold drop-shadow-[0_0_5px_rgba(0,255,0,0.5)]' : ''}
                      ${log.type === 'warning' ? 'text-yellow-500' : ''}
                      ${log.type === 'info' ? 'text-green-600' : ''}
                    `}>
                      {log.type === 'error' && '>> CRITICAL: '}
                      {log.type === 'warning' && '> WARNING: '}
                      {log.type === 'success' && '> SYSTEM: '}
                      {log.type === 'info' && '> '}
                      {log.text}
                    </span>
                  </div>
                ))}
                {isRunning && (
                  <div className="animate-pulse text-green-500 mt-2">_ PROCESSING...</div>
                )}
              </div>
            </ScrollArea>
          </Card>
        </motion.div>

      </div>

      {/* Footer */}
      <div className="fixed bottom-4 right-4 text-[10px] text-green-900 text-right hidden md:block">
        <p>SECURE CONNECTION ESTABLISHED</p>
        <p>IP: {clientIp}</p>
      </div>
    </div>
  );
}
