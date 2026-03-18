const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Inject Tailwind CDN
if (!html.includes('cdn.tailwindcss.com')) {
    html = html.replace('</head>', '    <script src="https://cdn.tailwindcss.com"></script>\n</head>');
}

// 2. High-End CSS styles array for head to make it completely pro
const customCss = `
    <!-- High-end Telemetry styles -->
    <style>
      .hex-grid {
        background-color: transparent;
        background-image: linear-gradient(30deg, #09152b 12%, transparent 12.5%, transparent 87%, #09152b 87.5%, #09152b),
                          linear-gradient(150deg, #09152b 12%, transparent 12.5%, transparent 87%, #09152b 87.5%, #09152b),
                          linear-gradient(30deg, #09152b 12%, transparent 12.5%, transparent 87%, #09152b 87.5%, #09152b),
                          linear-gradient(150deg, #09152b 12%, transparent 12.5%, transparent 87%, #09152b 87.5%, #09152b),
                          linear-gradient(60deg, #040914 25%, transparent 25.5%, transparent 75%, #040914 75%, #040914), 
                          linear-gradient(60deg, #040914 25%, transparent 25.5%, transparent 75%, #040914 75%, #040914);
        background-size: 40px 70px;
        background-position: 0 0, 0 0, 20px 35px, 20px 35px, 0 0, 20px 35px;
      }
      .radar-sweep {
        background: conic-gradient(from 0deg, transparent 70%, rgba(0, 255, 255, 0.1) 80%, rgba(0, 255, 255, 0.6) 100%);
        mask-image: radial-gradient(circle, black 30%, transparent 70%);
        -webkit-mask-image: radial-gradient(circle, black 30%, transparent 70%);
      }
      .datagrid-line {
        background: repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(0,255,255,0.2) 4px, rgba(0,255,255,0.2) 5px);
      }
      .pro-glass {
        background: rgba(4, 9, 20, 0.7);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(0, 255, 255, 0.15);
      }
      .glow-text-cyan { text-shadow: 0 0 10px rgba(0, 255, 255, 0.5); }
      .glow-text-red { text-shadow: 0 0 10px rgba(255, 60, 60, 0.5); }
      
      @keyframes radar-spin { 100% { transform: rotate(360deg); } }
      .animate-radar { animation: radar-spin 4s linear infinite; }
    </style>
`;
if (!html.includes('<!-- High-end Telemetry styles -->')) {
    html = html.replace('</style>', '</style>\n' + customCss);
}

// 3. The Professional Dashboard UI (Replacing the placeholder image)
const dashboardUI = `
        <!-- High-End Defense-Sector Telemetry View -->
        <div id="dashboard" class="reveal w-full mt-16 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-slate-800/80 bg-[#02040a] font-mono text-sm" style="height: 750px;">
          
          <!-- Top Global Header -->
          <div class="h-12 bg-black border-b border-[#0f1b29] flex items-center justify-between px-6">
            <div class="flex items-center gap-4 text-cyan-500/70 tracking-[0.2em] text-xs font-bold">
              <span class="flex items-center gap-2"><div class="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_#f00]"></div> STS: SYS_DEGRADED</span>
              <span>|</span>
              <span>AERO-XRL COMMAND</span>
              <span>|</span>
              <span>SEC: EUR_CTR_04</span>
            </div>
            <div class="flex items-center gap-4 text-slate-500 tracking-wider text-xs">
              <span>OP_MODE: AUTONOMOUS</span>
              <div class="px-2 py-1 bg-cyan-900/20 border border-cyan-500/30 text-cyan-400 rounded">UPLINK ACTIVE</div>
            </div>
          </div>

          <!-- Main Layout Grid -->
          <div class="grid grid-cols-[380px_1fr_450px] h-[calc(100%-3rem)] relative">
            
            <!-- LEFT PANE: Telemetry & Hard Data -->
            <div class="border-r border-[#0f1b29] bg-gradient-to-b from-[#040812] to-[#02040a] p-5 flex flex-col gap-6 overflow-y-auto">
              <!-- Flight ID Block -->
              <div>
                <div class="text-[10px] text-slate-500 mb-1">TARGET_IDENT</div>
                <div class="text-3xl font-light text-slate-200 tracking-wider">AX-301<span class="text-cyan-500">.DEF</span></div>
                <div class="flex gap-2 mt-2">
                  <div class="px-2 py-0.5 bg-red-900/30 text-red-400 border border-red-900/50 text-[10px] uppercase">ENG_THRUST_LOSS</div>
                  <div class="px-2 py-0.5 bg-amber-900/30 text-amber-400 border border-amber-900/50 text-[10px] uppercase">ALT_DEV</div>
                </div>
              </div>

              <!-- Live Kinematics -->
              <div>
                <div class="text-[10px] text-cyan-600 border-b border-cyan-900/40 pb-1 mb-3">KINEMATICS VECTOR</div>
                <div class="grid grid-cols-2 gap-3">
                  <div class="bg-[#09101c] p-3 rounded border border-[#142235]">
                    <div class="text-[9px] text-slate-500">AIRSPEED</div>
                    <div class="text-xl text-white glow-text-cyan">284 <span class="text-[10px] text-cyan-500">KTS</span></div>
                    <div class="h-1 w-full bg-slate-800 mt-2 rounded overflow-hidden"><div class="h-full bg-cyan-500 w-[60%]"></div></div>
                  </div>
                  <div class="bg-[#09101c] p-3 rounded border border-[#142235]">
                    <div class="text-[9px] text-slate-500">ALTITUDE</div>
                    <div class="text-xl text-white glow-text-cyan flex items-center gap-1">14,200 <span class="text-red-500 text-[12px]">â–¼</span></div>
                    <div class="h-1 w-full bg-slate-800 mt-2 rounded overflow-hidden"><div class="h-full bg-red-500 w-[40%]"></div></div>
                  </div>
                  <div class="bg-[#09101c] p-3 rounded border border-[#142235]">
                    <div class="text-[9px] text-slate-500">HEADING</div>
                    <div class="text-xl text-slate-300">184Â°</div>
                  </div>
                  <div class="bg-[#09101c] p-3 rounded border border-[#142235]">
                    <div class="text-[9px] text-slate-500">VERTICAL SPD</div>
                    <div class="text-xl text-red-400 glow-text-red">-1200 <span class="text-[10px]">FPM</span></div>
                  </div>
                </div>
              </div>

              <!-- Sensor readouts (Sparklines simulation) -->
              <div>
                 <div class="text-[10px] text-cyan-600 border-b border-cyan-900/40 pb-1 mb-3">ENGINE TELEMETRY</div>
                 <div class="space-y-3">
                   <div class="flex items-center justify-between text-xs">
                     <span class="text-slate-400">ENG_1 N1</span>
                     <span class="text-green-400">82.4%</span>
                   </div>
                   <!-- SVG sparkline -->
                   <svg class="w-full h-6" preserveAspectRatio="none" viewBox="0 0 100 20">
                     <polyline points="0,15 20,13 40,16 60,11 80,12 100,14" fill="none" stroke="#22c55e" stroke-width="1.5" stroke-linecap="square"/>
                   </svg>
                   
                   <div class="flex items-center justify-between text-xs mt-4">
                     <span class="text-slate-400">ENG_2 N1</span>
                     <span class="text-red-500 font-bold animate-pulse">0.0%</span>
                   </div>
                   <svg class="w-full h-6" preserveAspectRatio="none" viewBox="0 0 100 20">
                     <line x1="0" y1="18" x2="100" y2="18" fill="none" stroke="#ef4444" stroke-width="1.5" />
                   </svg>
                 </div>
              </div>
            </div>

            <!-- CENTER PANE: High-Tech Spatial Rendering (Palantir style map) -->
            <div class="relative bg-black border-r border-[#0f1b29] overflow-hidden flex items-center justify-center">
              <!-- Dark hex background to simulate advanced spatial matrix -->
              <div class="absolute inset-0 hex-grid opacity-50"></div>
              
              <!-- Crosshairs -->
              <div class="absolute inset-0 pointer-events-none">
                <div class="absolute w-[1px] h-full bg-cyan-900/30 left-1/2 -ml-[0.5px]"></div>
                <div class="absolute h-[1px] w-full bg-cyan-900/30 top-1/2 -mt-[0.5px]"></div>
                <!-- Concentric Rings -->
                <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] rounded-full border border-cyan-900/40"></div>
                <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-cyan-900/20"></div>
                <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-cyan-900/10 border-dashed"></div>
              </div>

              <!-- Radar Sweep Element -->
              <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] radar-sweep rounded-full animate-radar pointer-events-none"></div>

              <!-- Projected Trajectory Vectors -->
              <svg class="absolute inset-0 w-full h-full pointer-events-none" style="z-index: 10;">
                <!-- Main Flight Path History -->
                <polyline points="200,800 350,600 450,450" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="4 4" />
                
                <!-- Current predicted vector (Yellow) -->
                <polyline points="450,450 600,200" fill="none" stroke="#f59e0b" stroke-width="2" class="opacity-50" />
                
                <!-- AERO-XRL Optimized recovery vector (Green) -->
                <path d="M450,450 Q 550,400 650,250" fill="none" stroke="#0ea5e9" stroke-width="3" stroke-linecap="round" class="drop-shadow-[0_0_5px_rgba(14,165,233,0.8)]" />
                
                <!-- Destination markers -->
                <circle cx="650" cy="250" r="4" fill="#0ea5e9" class="animate-pulse" />
                <circle cx="650" cy="250" r="15" fill="none" stroke="#0ea5e9" stroke-width="1" class="opacity-50" />
              </svg>

              <!-- Central Aircraft Reticle -->
              <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                <svg width="40" height="40" viewBox="0 0 100 100" class="rotate-45 drop-shadow-[0_0_10px_rgba(0,255,255,0.6)]">
                    <polygon points="50,10 65,40 90,50 65,60 50,90 35,60 10,50 35,40" fill="#06b6d4" opacity="0.8" />
                    <circle cx="50" cy="50" r="3" fill="#fff" />
                </svg>
              </div>

              <!-- Floating Waypoint Data Tags -->
              <div class="absolute top-[28%] left-[62%] pro-glass p-2 rounded z-20 transform translate-x-4">
                <div class="text-[9px] text-cyan-400 mb-1 border-b border-cyan-900/50 pb-1">TRGT_LZ: ETSI INGOLDSTADT</div>
                <div class="text-[10px] text-slate-300">RNG: 42 NM<br>ETA: 11 MIN</div>
              </div>

              <!-- Map Coordinate overlay -->
              <div class="absolute bottom-4 left-4 text-cyan-900 font-bold text-xs tracking-widest">
                SYS.GEO.COORD // 48Â°45'39.6"N 11Â°32'02.4"E
              </div>
            </div>

            <!-- RIGHT PANE: AERS Ethical Scoring -->
            <div class="bg-gradient-to-b from-[#040812] to-[#02040a] p-5 flex flex-col overflow-y-auto">
              
              <div class="mb-5 flex justify-between items-end border-b border-[#142235] pb-3">
                <div>
                  <div class="text-xs text-slate-400 tracking-widest">AI DECISION MATRIX</div>
                  <div class="text-white text-lg mt-1 glow-text-cyan tracking-wide">AERS OUTPUT</div>
                </div>
                <!-- Computing indicator -->
                <div class="flex items-center gap-2">
                  <div class="flex gap-1">
                    <div class="w-1 h-3 bg-cyan-600 animate-pulse" style="animation-delay: 0.1s"></div>
                    <div class="w-1 h-3 bg-cyan-600 animate-pulse" style="animation-delay: 0.2s"></div>
                    <div class="w-1 h-3 bg-cyan-600 animate-pulse" style="animation-delay: 0.3s"></div>
                  </div>
                  <span class="text-[9px] text-cyan-600">COMPUTING</span>
                </div>
              </div>

              <!-- Options List -->
              <div class="space-y-4">
                
                <!-- Option 1: Primary Recommendation -->
                <div class="border border-cyan-500/40 bg-[#061424] rounded px-4 py-3 relative overflow-hidden group hover:border-cyan-400 transition-colors">
                  <div class="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
                  
                  <div class="flex justify-between items-start mb-2">
                    <div class="text-cyan-400 text-xs font-bold tracking-widest">[OPT:01] PRIMARY_REC</div>
                    <div class="text-green-400 text-xs px-1.5 py-[1px] bg-green-900/20 border border-green-500/30">98.2 SEQ</div>
                  </div>
                  
                  <div class="text-white text-sm mb-3 font-light">Immediate descent & diversion to ETSI via non-populated corr.</div>
                  
                  <div class="space-y-2">
                    <!-- Metric line -->
                    <div>
                      <div class="flex justify-between text-[9px] text-slate-400 mb-1">
                        <span>CIVILIAN_RISK_AVOIDANCE</span>
                        <span>0.99</span>
                      </div>
                      <div class="h-[3px] w-full bg-black relative"><div class="h-full bg-cyan-500 w-[99%]"></div></div>
                    </div>
                    <!-- Metric line -->
                    <div>
                      <div class="flex justify-between text-[9px] text-slate-400 mb-1">
                        <span>AIRFRAME_SURVIVABILITY</span>
                        <span>0.92</span>
                      </div>
                      <div class="h-[3px] w-full bg-black relative"><div class="h-full bg-cyan-600 w-[92%]"></div></div>
                    </div>
                  </div>
                </div>

                <!-- Option 2 -->
                <div class="border border-[#1a2b3c] bg-[#03060c] rounded px-4 py-3 relative opacity-70">
                  <div class="flex justify-between items-start mb-2">
                    <div class="text-slate-400 text-xs font-bold tracking-widest">[OPT:02] ALT_MAINTAIN</div>
                    <div class="text-amber-400 text-xs px-1.5 py-[1px] bg-amber-900/20 border border-amber-500/30">74.5 SEQ</div>
                  </div>
                  <div class="text-slate-300 text-sm mb-3 font-light">Maintain FL100, extend glide to MUC, crosses urban zones.</div>
                  <div class="space-y-2">
                    <div>
                      <div class="flex justify-between text-[9px] text-slate-500 mb-1">
                        <span>CIVILIAN_RISK_AVOIDANCE</span>
                        <span class="text-amber-500">0.45</span>
                      </div>
                      <div class="h-[3px] w-full bg-black relative"><div class="h-full bg-amber-500 w-[45%]"></div></div>
                    </div>
                  </div>
                </div>

                <!-- Option 3 -->
                <div class="border border-[#1a2b3c] bg-[#03060c] rounded px-4 py-3 relative opacity-50">
                  <div class="flex justify-between items-start mb-2">
                    <div class="text-slate-400 text-xs font-bold tracking-widest">[OPT:03] EMERG_DITCH</div>
                    <div class="text-red-400 text-xs px-1.5 py-[1px] bg-red-900/20 border border-red-500/30">21.0 SEQ</div>
                  </div>
                  <div class="text-slate-300 text-sm mb-3">Ditch in local topography / forest. High structural loss probability.</div>
                  <div class="space-y-2">
                    <div>
                      <div class="flex justify-between text-[9px] text-slate-500 mb-1">
                        <span>AIRFRAME_SURVIVABILITY</span>
                        <span class="text-red-500">0.12</span>
                      </div>
                      <div class="h-[3px] w-full bg-black relative"><div class="h-full bg-red-600 w-[12%]"></div></div>
                    </div>
                  </div>
                </div>

              </div>
              
              <!-- System logs -->
              <div class="mt-auto border-t border-[#142235] pt-3">
                <div class="text-[9px] text-slate-500 font-mono space-y-1">
                  <div>> INIT AERS ENGNG... OK</div>
                  <div>> EVAL 2,401 TRAJECTORIES... DONE</div>
                  <div>> COLLISION_MATRX [ETHICS]... RESOLVED</div>
                  <div class="text-cyan-600 animate-pulse">> AWAITING CMND OVERRIDE...</div>
                </div>
              </div>
            </div>

          </div>
        </div>
`;

// Replace the mockup image container with the new UI
const searchPattern = /<div class="reveal"[^>]*>\s*<img src="second_img\.png"[^>]*>\s*<\/div>/;

if (searchPattern.test(html)) {
    html = html.replace(searchPattern, dashboardUI);
    fs.writeFileSync('index.html', html, 'utf8');
    console.log("High-end Defense Dashboard successfully injected.");
} else {
    // If not found, let's just append it before the final impact grid ends
    console.log("Pattern not found, falling back to appending.");
    const fallbackPoint = html.indexOf('</div>\n      </div>\n    </section>\n\n    <section class="final-cta">');
    if (fallbackPoint !== -1) {
        html = html.substring(0, fallbackPoint) + dashboardUI + html.substring(fallbackPoint);
        fs.writeFileSync('index.html', html, 'utf8');
        console.log("Appended high-end dashboard into the document.");
    } else {
        console.error("Could not find a place to inject. Check file structure.");
    }
}
