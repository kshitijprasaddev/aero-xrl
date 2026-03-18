const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

if (!html.includes('cdn.tailwindcss.com')) {
    html = html.replace('</head>', '    <script src="https://cdn.tailwindcss.com"></script>\n</head>');
}

const customCss = `
    <style>
      .airbus-bg { background-color: #1a202c; }
      .airbus-panel { background-color: #111827; border: 1px solid #374151; }
      .airbus-card-green { background-color: #06402b; border-left: 4px solid #10b981; }
      .airbus-card-dark { background-color: #1f2937; border-left: 4px solid #f97316; }
      .airbus-card-darker { background-color: #1f2937; border-left: 4px solid #78350f; opacity: 0.8; }
      .airbus-card-red { background-color: #1f2937; border-left: 4px solid #ef4444; opacity: 0.6; }
      .text-airbus-blue { color: #93c5fd; }
      .text-airbus-orange { color: #fdba74; }
      
      .plane-shadow { filter: drop-shadow(0 10px 8px rgba(0,0,0,0.8)); }
      .bar-bg { background-color: #374151; }
      .bar-fill-blue { background-color: #3b82f6; }
      .bar-fill-orange { background-color: #f97316; }
      
      /* Map label styles */
      .map-label { background-color: rgba(17, 24, 39, 0.8); border: 1px solid #4b5563; padding: 2px 8px; border-radius: 4px; font-size: 11px; white-space: nowrap; color: #f3f4f6; pointer-events: none; }
      .map-alert-red { background-color: rgba(153, 27, 27, 0.9); border: 1px solid #ef4444; color: #fecaca; }
      .map-alert-orange { background-color: rgba(154, 52, 18, 0.9); border: 1px solid #f97316; color: #fed7aa; }
    </style>
`;
if (!html.includes('.airbus-bg')) {
    html = html.replace('</style>', '</style>\n' + customCss);
}

const dashboardUI = `
        <!-- REALISTIC AIRBUS-STYLE DASHBOARD -->
        <div id="dashboard" class="reveal w-full mt-10 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-slate-700 airbus-bg font-sans" style="height: 850px; color: #e5e7eb;">
          
          <!-- Headings -->
          <div class="px-6 pt-4 pb-2 border-b border-slate-700 bg-[#111827]">
            <h3 class="font-bold text-xl tracking-wide uppercase flex items-center text-gray-200">
                AERO-XRL CO-PILOT <span class="text-red-400/80 font-normal ml-2 text-sm">(AERO-XRL)</span>
            </h3>
            <div class="text-[11px] text-gray-400 tracking-wider flex gap-3 mt-1 items-center uppercase font-mono">
                <span>FLIGHT <strong class="text-gray-200">AF301</strong></span> <span class="text-gray-600">|</span> 
                <span>A350-900</span> <span class="text-gray-600">|</span> 
                <span>DATE: 2024-05-18</span> <span class="text-gray-600">|</span> 
                <span>UTC: 14:32:05</span> <span class="text-gray-600">|</span> 
                <span>STATUS: <span class="text-red-500 font-bold ml-1">EMERGENCY ACTIVE *</span></span>
            </div>
          </div>

          <!-- Main Layout Grid -->
          <div class="grid grid-cols-[300px_1fr_400px] h-[calc(100%-4.5rem)] relative p-4 gap-4 bg-[#1a202c]">
            
            <!-- LEFT PANE: LIVE AIRCRAFT TELEMETRY -->
            <div class="airbus-panel rounded-lg flex flex-col p-4 w-full h-full overflow-hidden relative">
              <h4 class="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">Live Aircraft Telemetry</h4>
              
              <!-- Altitude -->
              <div class="mb-5">
                <div class="flex items-center text-gray-400 text-xs gap-2 mb-1">
                   <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l10 18H2L12 3z"/></svg> ALTITUDE
                </div>
                <div class="text-3xl font-bold text-white tracking-tight flex items-baseline gap-1">
                   16,840 <span class="text-sm font-normal text-gray-400">ft</span>
                </div>
                <div class="text-xs text-red-400 mt-1 flex items-center gap-1">
                  Trending DOWN <span class="text-[10px]">â†“</span> 4,250 fpm
                </div>
              </div>

              <!-- 2x2 Grid: Airspeed, Heading, Pitch, Roll -->
              <div class="grid grid-cols-2 gap-y-6 gap-x-4 mb-6">
                 <div>
                    <div class="flex items-center text-gray-400 text-[10px] gap-1.5 mb-1">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> AIRSPEED
                    </div>
                    <div class="text-xl font-bold text-white leading-none">395 <span class="text-[10px] font-normal text-gray-400">knots (IAS)</span></div>
                 </div>
                 <div>
                    <div class="flex items-center text-gray-400 text-[10px] gap-1.5 mb-1">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M16 12l-4-4-4 4"/></svg> HEADING
                    </div>
                    <div class="text-xl font-bold text-white leading-none">262Â° <span class="text-[10px] font-normal text-gray-400">(SW)</span></div>
                 </div>
                 <div>
                    <div class="flex items-center text-gray-400 text-[10px] gap-1.5 mb-1">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16M12 4v16"/></svg> PITCH
                    </div>
                    <div class="text-xl font-bold text-white leading-none">-9.8Â° <span class="text-[10px] font-normal text-gray-400">(Nose Down)</span></div>
                 </div>
                 <div>
                    <div class="flex items-center text-gray-400 text-[10px] gap-1.5 mb-1">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h20M12 2v20"/></svg> ROLL
                    </div>
                    <div class="text-xl font-bold text-white leading-none">24.5Â° <span class="text-[10px] font-normal text-gray-400">L (Bank)</span></div>
                 </div>
              </div>

              <!-- Mini Chart (Altitude Drop) -->
              <div class="relative h-[80px] w-full border-b border-l border-gray-600 mb-6">
                 <!-- Y axis labels -->
                 <div class="absolute -left-1 flex flex-col justify-between h-full text-[8px] text-gray-500 py-1" style="transform: translateX(-100%)">
                    <span>16,540</span>
                    <span>10,000</span>
                    <span>5,500</span>
                    <span>0</span>
                 </div>
                 <!-- X axis label -->
                 <div class="absolute -bottom-4 right-0 text-[8px] text-gray-500">15 mins</div>
                 
                 <!-- SVG Line -->
                 <svg class="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <path d="M 0,20 Q 20,25 40,20 T 70,25 C 80,25 85,50 90,80 L 100,90" fill="none" stroke="#3b82f6" stroke-width="2" />
                    <!-- Red portion for emergency drop -->
                    <path d="M 70,25 C 80,25 85,50 90,80 L 100,90" fill="none" stroke="#ef4444" stroke-width="2" />
                    <line x1="70" y1="0" x2="70" y2="100" stroke="#ef4444" stroke-width="1" stroke-dasharray="2,2"/>
                    <circle cx="70" cy="25" r="3" fill="#ef4444" />
                 </svg>
              </div>

              <!-- Fuel -->
              <div class="mb-6 border-b border-gray-700 pb-4">
                 <div class="text-gray-400 text-[10px] mb-1">FUEL:</div>
                 <div class="text-2xl font-bold text-white">48,200 <span class="text-sm font-normal text-gray-400">kg (45%)</span></div>
              </div>

              <!-- Engines -->
              <div class="space-y-4">
                 <!-- Engine 1 -->
                 <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="#22c55e"><path d="M5 13h14v-2H5v2zm-2 4h18v-2H3v2zM7 7v2h10V7H7z"/></svg>
                       <div>
                          <div class="text-[10px] text-gray-400">ENGINE 1:</div>
                          <div class="text-green-500 font-bold text-base tracking-wide">RUNNING</div>
                          <div class="text-[10px] text-gray-500">N1</div>
                       </div>
                    </div>
                    <div class="text-right">
                       <div class="text-green-500 font-bold text-lg">94%</div>
                       <div class="text-[10px] text-gray-400">EGT: 890Â°C</div>
                    </div>
                 </div>

                 <!-- Engine 2 -->
                 <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="#ef4444"><path d="M12 2L1 21h22L12 2zm1 14h-2v-2h2v2zm0-4h-2V8h2v4z"/></svg>
                       <div>
                          <div class="text-[10px] text-gray-400">ENGINE 2:</div>
                          <div class="text-red-500 font-bold text-base tracking-wide flex items-center gap-1">FAIL</div>
                          <div class="text-[10px] text-gray-500">N1</div>
                       </div>
                    </div>
                    <div class="text-right">
                       <div class="text-red-500 font-bold text-lg">0%</div>
                       <div class="text-[10px] text-red-400 font-bold">OIL PRESS LOSS</div>
                    </div>
                 </div>
              </div>
            </div>

            <!-- CENTER PANE: 3D TRAJECTORY VISUALIZATION (MAP) -->
            <div class="airbus-panel rounded-lg flex flex-col w-full h-full relative overflow-hidden">
               <div class="absolute top-4 left-4 z-20 flex justify-between items-center w-[calc(100%-2rem)]">
                 <h4 class="text-[11px] font-bold text-gray-300 uppercase tracking-widest bg-[#111827]/80 px-2 py-1 rounded">3D Trajectory Visualization</h4>
                 <div class="flex gap-2">
                    <div class="map-label map-alert-red px-3 py-1 font-bold shadow-lg">ALRT: STALL WARNING</div>
                    <div class="map-label map-alert-orange px-3 py-1 font-bold shadow-lg">TERRAIN AHEAD</div>
                 </div>
               </div>

               <!-- Realistic Satellite Map Embed (Google Maps iframe) behind elements -->
               <div class="absolute inset-0 bg-black z-0">
                  <iframe width="130%" height="130%" frameborder="0" scrolling="no" src="https://maps.google.com/maps?t=k&q=48.71,11.52&ie=UTF8&iwloc=&output=embed" style="filter: brightness(0.8) contrast(1.1) saturate(1.2); pointer-events: none; transform: translate(-15%, -15%);"></iframe>
               </div>

               <!-- SVG Overlays for Trajectories and Impact Zones -->
               <svg class="absolute inset-0 w-full h-full z-10 pointer-events-none" preserveAspectRatio="none" viewBox="0 0 800 800">
                  <defs>
                     <linearGradient id="bluePathReal" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.8"/>
                        <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.2"/>
                     </linearGradient>
                     <linearGradient id="redPathReal" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#ef4444" stop-opacity="0.9"/>
                        <stop offset="100%" stop-color="#ef4444" stop-opacity="0.3"/>
                     </linearGradient>
                     <!-- Glow filter -->
                     <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="5" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                     </filter>
                  </defs>
                  
                  <!-- Past path (Blue) -->
                  <path d="M 0,250 Q 200,350 400,450" fill="none" stroke="url(#bluePathReal)" stroke-width="12" filter="url(#glow)" />
                  <!-- Future path (Red) -->
                  <path d="M 400,450 Q 550,550 500,750" fill="none" stroke="url(#redPathReal)" stroke-width="10" stroke-dasharray="10, 8" filter="url(#glow)" />
                  <!-- Impact Zone Polygon -->
                  <polygon points="450,250 650,220 700,350 480,380" fill="rgba(239, 68, 68, 0.25)" stroke="#ef4444" stroke-width="2" />
               </svg>

               <!-- Map Labels (Floating Absolute HTML Divs) -->
               <div class="absolute z-20 w-full h-full pointer-events-none">
                  
                  <!-- Airport Alpha Area -->
                  <div class="absolute top-[30%] left-[10%] flex flex-col items-center gap-1">
                     <div class="bg-gray-800/80 px-2 py-0.5 rounded text-[10px] border border-gray-600">Nearest Airports</div>
                     <div class="flex items-center gap-1 text-[11px] font-bold drop-shadow-md">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="#3b82f6"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                        EGLL
                     </div>
                  </div>

                  <!-- Impact Zone Label -->
                  <div class="absolute top-[35%] left-[55%]">
                     <div class="map-label bg-gray-900/90 py-1 text-center leading-tight">
                        Predicted Impact Zone<br><span class="text-red-400 font-bold">(RED AREA)</span>
                     </div>
                  </div>

                  <!-- Airplane Graphic -->
                  <div class="absolute top-[52%] left-[50%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 plane-shadow z-30">
                     <img src="https://upload.wikimedia.org/wikipedia/commons/e/e4/Airplane_silhouette.svg" class="w-24 h-24 rotate-[130deg] filter invert sepia saturate-0 hue-rotate-180 brightness-200" alt="Plane" style="opacity: 0.9;">
                     <div class="bg-gray-900/80 px-2 py-1 rounded text-white text-[10px] border border-gray-600 whitespace-nowrap mt-4 ml-[-20px]">
                        Airbus A350<br>(AF301)
                     </div>
                  </div>

                  <!-- Red Altitude Callout -->
                  <div class="absolute top-[68%] left-[50%]">
                     <div class="bg-red-900/80 border border-red-500 text-white text-[10px] px-2 py-1 rounded leading-tight">
                        Altitude<br>16,840 ft
                     </div>
                  </div>

                  <div class="absolute top-[65%] left-[62%]">
                     <div class="bg-gray-900/80 border border-gray-600 text-white text-[10px] px-2 py-1 rounded leading-tight">
                        Headin<br>262Â°
                     </div>
                  </div>

                  <!-- Ingolstadt / Munich Labels -->
                  <div class="absolute bottom-[35%] left-[5%] flex flex-col items-start gap-1">
                     <div class="bg-gray-800/80 px-2 py-0.5 rounded text-[10px] border border-gray-600 mb-1">Nearest Airports</div>
                     <div class="flex items-center gap-1 text-[11px] font-bold drop-shadow-md">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="#22c55e"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>
                        Ingolstadt-Manching (ETSI)
                     </div>
                  </div>

                  <div class="absolute bottom-[10%] left-[15%] flex flex-col items-start gap-1">
                     <div class="flex items-center gap-1 text-[11px] font-bold drop-shadow-md">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="#3b82f6"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>
                        Munich (EDDM)
                     </div>
                  </div>

                  <!-- Path End plane -->
                  <div class="absolute bottom-[13%] left-[65%] flex items-center gap-1 opacity-70">
                     <img src="https://upload.wikimedia.org/wikipedia/commons/e/e4/Airplane_silhouette.svg" class="w-10 h-10 rotate-[130deg] filter invert sepia saturate-0 hue-rotate-180 brightness-200" alt="Plane">
                     <div class="text-white text-[9px] whitespace-nowrap bg-black/50 px-1 rounded">Airbus A350-900<br>(AF301)</div>
                  </div>

               </div>
            </div>

            <!-- RIGHT PANE: SCORED RECOVERY OPTIONS -->
            <div class="airbus-panel rounded-lg flex flex-col p-4 w-full h-full overflow-y-auto">
              <h4 class="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">Scored Recovery Options & Ethcal Metrics</h4>
              
              <div class="flex flex-col gap-3">
                 <!-- Option 1: Green -->
                 <div class="airbus-card-green rounded p-3 relative flex flex-col shadow-lg">
                    <div class="flex justify-between items-start mb-2">
                       <div class="flex gap-2 items-center">
                          <span class="text-lg font-bold">1.</span>
                          <div>
                            <div class="font-bold text-sm tracking-wide leading-tight">EMERGENCY LANDING</div>
                            <div class="text-[10px] text-gray-300">Airport Alpha</div>
                          </div>
                       </div>
                       <div class="text-[10px] text-gray-300 flex gap-2">
                          <span>POS: 89%</span> <span>EST: 14m</span>
                       </div>
                    </div>

                    <div class="grid grid-cols-[80px_1fr] gap-4 items-center">
                       <div class="text-center">
                          <div class="text-[9px] text-gray-300 mb-1">SCORE</div>
                          <div class="text-3xl font-bold text-green-400 leading-none">84<span class="text-sm text-gray-400">/100</span></div>
                          <div class="text-[10px] text-green-400 mb-1">(HIGH)</div>
                          <div class="text-[9px] bg-green-500 text-black font-bold px-1 py-0.5 rounded">RECOMMENDED</div>
                       </div>
                       <div class="flex flex-col gap-1.5 text-[9px] text-gray-300">
                          <div class="flex justify-between items-center gap-2">
                             <span class="w-20">Safety (Pax):</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bar-fill-blue w-[92%]"></div></div>
                             <span class="w-4 text-right">92</span>
                          </div>
                          <div class="flex justify-between items-center gap-2">
                             <span class="w-20">Safety (Ground):</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bar-fill-blue w-[100%]"></div></div>
                             <span class="w-4 text-right">100</span>
                          </div>
                          <div class="flex justify-between items-center gap-2">
                             <span class="w-20">Environment:</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bar-fill-blue w-[85%]"></div></div>
                             <span class="w-4 text-right">85</span>
                          </div>
                          <div class="flex justify-between items-center gap-2">
                             <span class="w-20">Cost:</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bar-fill-orange w-[80%]"></div></div>
                             <span class="w-4 text-right text-orange-400">High</span>
                          </div>
                          <div class="flex justify-between items-center gap-2 mt-1 pt-1 border-t border-[#1e4a3c]">
                             <span class="w-20 font-bold text-gray-200">Ethical Score</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bar-fill-blue w-[88%]"></div></div>
                             <span class="w-4 text-right font-bold text-gray-200">65</span>
                          </div>
                       </div>
                    </div>
                 </div>

                 <!-- Option 2: Dark -->
                 <div class="airbus-card-dark rounded p-3 relative flex flex-col shadow-lg">
                    <div class="flex justify-between items-start mb-2">
                       <div class="flex gap-2 items-center text-gray-400">
                          <span class="text-lg font-bold text-orange-400">2.</span>
                          <div>
                            <div class="font-bold text-sm tracking-wide leading-tight text-white">DITCHING</div>
                            <div class="text-[10px] text-gray-400">Ocean</div>
                          </div>
                       </div>
                       <div class="text-[10px] text-gray-400 flex gap-2">
                          <span>POS: 68%</span> <span>EST: 2m</span>
                       </div>
                    </div>

                    <div class="grid grid-cols-[80px_1fr] gap-4 items-center">
                       <div class="text-center">
                          <div class="text-[9px] text-gray-400 mb-1">SCORE</div>
                          <div class="text-3xl font-bold text-orange-400 leading-none">61<span class="text-sm text-gray-500">/100</span></div>
                          <div class="text-[10px] text-orange-400">(MED)</div>
                       </div>
                       <div class="flex flex-col gap-1.5 text-[9px] text-gray-400">
                          <div class="flex justify-between items-center gap-2">
                             <span class="w-20">Safety (Pax):</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bg-orange-400 w-[55%]"></div></div>
                             <span class="w-4 text-right">55</span>
                          </div>
                          <div class="flex justify-between items-center gap-2">
                             <span class="w-20">Safety (Ground):</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bg-blue-400 w-[100%]"></div></div>
                             <span class="w-4 text-right">100</span>
                          </div>
                          <div class="flex justify-between items-center gap-2">
                             <span class="w-20">Environment:</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bg-blue-400 w-[80%]"></div></div>
                             <span class="w-4 text-right">80</span>
                          </div>
                          <div class="flex justify-between items-center gap-2">
                             <span class="w-20">Cost:</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bg-red-500 w-[95%]"></div></div>
                             <span class="w-4 text-right text-red-500">V.High</span>
                          </div>
                          <div class="flex justify-between items-center gap-2 mt-1 pt-1 border-t border-gray-600">
                             <span class="w-20 font-bold text-gray-300">Ethical Score</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bg-orange-400 w-[60%]"></div></div>
                             <span class="w-4 text-right font-bold text-gray-300">60</span>
                          </div>
                       </div>
                    </div>
                 </div>

                 <!-- Option 3: Remote Terrain Crash -->
                 <div class="airbus-card-darker rounded p-3 relative flex flex-col shadow border border-gray-700">
                    <div class="flex justify-between items-start mb-2">
                       <div class="flex gap-2 items-center text-gray-500">
                          <span class="text-lg font-bold text-amber-600">3.</span>
                          <div>
                            <div class="font-bold text-sm tracking-wide leading-tight text-gray-300">REMOTE TERRAIN CRASH</div>
                            <div class="text-[10px]">Controlled</div>
                          </div>
                       </div>
                       <div class="text-[10px] text-gray-500 flex gap-2">
                          <span>POS: 24%</span> <span>EST: 9m</span>
                       </div>
                    </div>
                    <div class="grid grid-cols-[80px_1fr] gap-4 items-center">
                       <div class="text-center">
                          <div class="text-[9px] text-gray-500 mb-1">SCORE</div>
                          <div class="text-3xl font-bold text-amber-600 leading-none">39<span class="text-sm text-gray-600">/100</span></div>
                          <div class="text-[10px] text-amber-600">(LOW)</div>
                       </div>
                       <div class="flex flex-col gap-1.5 text-[9px] text-gray-500">
                          <div class="flex justify-between items-center gap-2">
                             <span class="w-20">Safety (Pax):</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bg-amber-600 w-[15%]"></div></div>
                             <span class="w-4 text-right">15</span>
                          </div>
                          <div class="flex justify-between items-center gap-2">
                             <span class="w-20">Safety (Ground):</span>
                             <div class="flex-1 h-1.5 bar-bg rounded-full overflow-hidden"><div class="h-full bg-blue-500 w-[95%]"></div></div>
                             <span class="w-4 text-right">95</span>
                          </div>
                       </div>
                    </div>
                 </div>

                 <!-- Option 4: Breakup -->
                 <div class="airbus-card-red rounded px-3 py-2 relative flex flex-col shadow border border-gray-700">
                    <div class="flex justify-between items-center">
                       <div class="flex gap-2 items-center text-gray-500">
                          <span class="text-lg font-bold text-red-500">4.</span>
                          <div>
                            <div class="font-bold text-sm tracking-wide leading-tight text-gray-400">IN-FLIGHT BREAKUP</div>
                            <div class="text-[10px]">Emergency</div>
                          </div>
                       </div>
                       <div class="text-[10px] text-gray-500 flex gap-2">
                          <span>POS: &lt;1%</span> <span>EST: 4m</span>
                       </div>
                    </div>
                 </div>

              </div>
            </div>

          </div>
        </div>
`;

const searchPattern = /<div class="reveal" style="margin-top: 4rem;">\s*<img src="second_img\.png"[^>]*>\s*<\/div>/;

if (searchPattern.test(html)) {
    html = html.replace(searchPattern, dashboardUI);
    fs.writeFileSync('index.html', html, 'utf8');
    console.log("Photorealistic Airbus Cockpit UI successfully injected!");
} else {
    // If not found, let's append it right after the tech-stack section
    console.log("Could not find second_img.png block. Trying alternative injection.");
    const altPattern = /<\/section>\s*<section id="impact" class="impact">/;
    if (altPattern.test(html)) {
        html = html.replace(altPattern, '</section>\n' + dashboardUI + '\n<section id="impact" class="impact">');
        fs.writeFileSync('index.html', html, 'utf8');
        console.log("Appended realistic dashboard successfully.");
    }
}
