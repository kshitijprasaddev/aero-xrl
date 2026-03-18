const fs = require("fs");
let html = fs.readFileSync("index.html", "utf8");

// 1. Replace Map
const mapOld = `<!-- Real-looking Map Background simulation (dark mode) -->
                        <div class="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=1200')] bg-cover bg-center brightness-[0.5] contrast-[1.1] saturate-[0.2] opacity-70 mix-blend-screen"></div>
                        <div class="absolute inset-0 bg-green-900/10 mix-blend-color-burn"></div>`;

const mapNew = `<!-- Real-looking Map Background simulation (Ingolstadt openstreetmap tiles) -->
                        <div class="absolute inset-0 pointer-events-none opacity-80" style="filter: invert(1) hue-rotate(180deg) brightness(0.8) contrast(1.2) grayscale(0.2);">
                            <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=11.1000%2C48.6000%2C11.6000%2C48.9000&layer=mapnik" class="w-[120%] h-[120%] -top-[10%] -left-[10%] absolute border-0 pointer-events-none origin-center transform -rotate-[15deg]"></iframe>
                        </div>
                        <div class="absolute inset-0 bg-sky-950/30 mix-blend-color-burn pointer-events-none"></div>`;

html = html.replace(mapOld, mapNew);

// 2. Replace Airplane
const planeOld = `<svg width="100" height="100" viewBox="0 0 24 24" fill="#e2e8f0" class="rotate-45 drop-shadow-2xl">
                                        <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" stroke="#64748b" stroke-width="0.5"/>
                                        <circle cx="10" cy="15" r="2.5" fill="#ef4444" class="animate-pulse shadow-red-500 shadow-lg"/>
                                    </svg>`;

const planeNew = `<svg width="110" height="110" viewBox="0 0 300 300" class="rotate-45 drop-shadow-2xl scale-[1.3]">
                                        <!-- Realistic Commercial Jet Shape (FlightRadar24 Style) -->
                                        <g transform="translate(150, 150) rotate(-45)">
                                            <!-- Outline -> Black -->
                                            <path d="M0, -110 C8,-110 12,-90 12,-60 L14,-15 L120,40 L120,60 L20,40 L18,100 L55,120 L55,140 L0,125 L-55,140 L-55,120 L-18,100 L-20,40 L-120,60 L-120,40 L-14,-15 L-12,-60 C-12,-90 -8,-110 0,-110 Z" fill="#eab308" stroke="#1c1917" stroke-width="8" stroke-linejoin="round" />
                                            <!-- Inner Fill -> Yellow (Standard map tracking) -->
                                            <path d="M0, -107 C7,-107 10,-88 10,-60 L12,-15 L116,42 L116,55 L18,35 L16,98 L51,118 L51,133 L0,120 L-51,133 L-51,118 L-16,98 L-18,35 L-116,55 L-116,42 L-12,-15 L-10,-60 C-10,-88 -7,-107 0,-107 Z" fill="#facc15" />
                                            <!-- Cockpit Windows -->
                                            <path d="M-4, -90 L4, -90 L5, -80 L-5, -80 Z" fill="#1c1917" />
                                            <!-- Emergency Beacon -->
                                            <circle cx="0" cy="0" r="10" fill="#ef4444" class="animate-ping" style="animation-duration: 1s;" />
                                            <circle cx="0" cy="0" r="6" fill="#ef4444" />
                                        </g>
                                    </svg>`;

html = html.replace(planeOld, planeNew);

// 3. Add Cockpit Section
const cockpitHTML = `
    <!-- Cockpit Point of View / Warning Simulation -->
    <section id="cockpit" class="py-24 bg-[#080b12] text-slate-300 relative border-b border-slate-800 shadow-[inset_0_40px_100px_rgba(0,0,0,1)] z-20">
        <div class="max-w-[1400px] w-full mx-auto px-4 sm:px-6 relative z-10">
            <div class="text-center max-w-3xl mx-auto mb-16">
                <h2 class="text-3xl md:text-5xl font-bold mb-4 tracking-tight text-white flex justify-center items-center gap-3">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" class="text-slate-500"><path d="M12 2L2 22h20L12 2z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>
                    Flight Deck ECAM View
                </h2>
                <p class="text-slate-400 text-lg">See exactly what the pilots see via the ECAM (Electronic Centralized Aircraft Monitor) integrated with AERO-XRL telemetry.</p>
            </div>

            <!-- Cockpit Panels Layout -->
            <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-[1fr_800px_1fr] gap-6 xl:gap-8 items-start justify-center">
                
                <!-- Left Context / Non-essential Panel -->
                <div class="hidden xl:flex flex-col space-y-4 opacity-40 transform perspective-1000 rotateY-[15deg] transition-all hover:opacity-100 hover:rotateY-0 duration-500">
                    <div class="h-64 bg-[#141824] rounded border-4 border-[#252b42] shadow-[inset_0_0_50px_rgba(0,0,0,0.5)] flex items-center justify-center relative overflow-hidden">
                        <div class="absolute inset-0 grid-pattern opacity-10"></div>
                        <div class="text-center text-[#0aa]">
                            <div class="font-mono text-3xl tracking-widest font-bold">NAV</div>
                            <div class="font-mono text-sm opacity-70 mt-2">SYSTEM DEGRADED</div>
                        </div>
                    </div>
                </div>

                <!-- Center ECAM Console (Highly Detailed Airbus style) -->
                <div class="bg-[#181d2a] rounded-xl border-8 border-[#2d3446] p-5 shadow-[0_30px_60px_rgba(0,0,0,1)] font-mono text-lg font-bold w-full max-w-[800px] mx-auto">
                    
                    <div class="flex justify-between items-center bg-black px-4 py-2 border-b-2 border-[#404860] mb-3 rounded-t">
                        <span class="text-[#0ff] tracking-widest">E/WD</span>
                        <span class="text-[#0ff] tracking-widest">CFM</span>
                    </div>

                    <!-- PFD / Upper ECAM Split -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 h-auto md:h-[550px]">
                        
                        <!-- Left Side: Engine Info -->
                        <div class="bg-black/90 rounded border-2 border-[#1e2333] p-5 flex flex-col items-center">
                            <div class="text-[#0ff] mb-6 text-xl uppercase tracking-widest">ENG</div>
                            <!-- ENG 1 -->
                            <div class="flex flex-col w-full px-2 space-y-6">
                                <div class="flex justify-between w-full">
                                    <div class="text-center w-24">
                                        <div class="text-[#0f0] text-4xl mb-2 flex items-center justify-center font-normal"><span class="text-white bg-slate-800 text-xs px-1 rounded mr-2 font-bold">1</span> 94.2</div>
                                        <div class="w-16 h-16 rounded-full border-[3px] border-white relative mx-auto">
                                            <!-- Green Needle -->
                                            <div class="absolute bottom-0 left-[-2px] right-0 top-0 m-auto w-[4px] h-[70%] bg-[#0f0] transform origin-bottom rotate-[45deg] z-10"></div>
                                        </div>
                                    </div>
                                    <div class="flex items-center text-[#999] justify-center text-xl font-normal w-12 text-center leading-tight">N1<br>%</div>
                                    <!-- ENG 2 (FAILED) -->
                                    <div class="text-center w-24">
                                        <div class="text-[#f00] text-4xl mb-2 flex items-center justify-center font-normal animate-pulse"><span class="text-white bg-slate-800 text-xs px-1 rounded mr-2 font-bold">2</span> 00.0</div>
                                        <div class="w-16 h-16 rounded-full border-[3px] border-[#f00] relative mx-auto bg-red-900/20">
                                            <!-- Flat Needle -->
                                            <div class="absolute bottom-0 left-[-2px] right-0 top-0 m-auto w-[4px] h-[70%] bg-[#f00] transform origin-bottom rotate-[-120deg] z-10 opacity-50"></div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="flex justify-between w-full mt-8">
                                    <div class="text-center w-24">
                                        <div class="text-[#0f0] text-2xl">890</div>
                                    </div>
                                    <div class="flex items-center justify-center text-[#999] text-base w-12 text-center">EGT<br>&deg;C</div>
                                    <div class="text-center w-24">
                                        <div class="text-[#fa0] text-2xl">040</div>
                                    </div>
                                </div>

                                <!-- Fuel / Oil -->
                                <div class="w-full border-t-2 border-[#333] pt-6 mt-8 uppercase text-base space-y-3 font-normal">
                                    <div class="flex justify-between text-[#0ff]"><span class="text-[#fff]">F.USED</span> <span>1240</span> <span>0210</span></div>
                                    <div class="flex justify-between text-[#0f0]"><span class="text-[#fff]">OIL QTY</span> <span class="pr-6">18.5</span> <span class="text-[#f00] font-bold animate-pulse">0.0</span></div>
                                    <div class="flex justify-between text-[#0f0]"><span class="text-[#fff]">OIL PSI</span> <span class="pr-6">140</span> <span class="text-[#f00] font-bold animate-pulse">&lt;010</span></div>
                                </div>
                            </div>
                        </div>

                        <!-- Right Side: Flight Warnings (The actual ECAM Messages) -->
                        <div class="bg-black/90 rounded border-2 border-[#1e2333] p-5 text-[22px] flex flex-col shadow-inner leading-relaxed relative overflow-hidden">
                            <!-- Glare reflection -->
                            <div class="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none"></div>

                            <div class="text-[#f00] bg-red-900/20 px-2 py-1 -mx-2 rounded font-black uppercase mb-4 text-3xl animate-pulse flex items-center border border-red-500/30">
                                ENG 2 FAIL
                            </div>
                            
                            <div class="text-[#f00] flex items-start mb-1 font-bold"><span class="mr-3 mt-1 text-sm bg-red-600 w-2 h-2 inline-block rounded-full"></span> ENG 2 OIL PRESS LOW</div>
                            <div class="text-[#0ff] flex items-center mb-1 ml-6 text-xl tracking-tight">&mdash; ENG MASTER 2 . . . OFF</div>
                            <div class="text-[#0ff] flex items-center mb-6 ml-6 text-xl tracking-tight">&mdash; X BLEED . . . . . . . OPEN</div>

                            <div class="text-[#fa0] uppercase mb-2 text-xl font-bold mt-4 pt-4 border-t border-[#333]">F/CTL L AILERON FAULT</div>
                            <div class="text-[#fa0] flex items-center mb-1 ml-6 text-xl tracking-tight">- MAX SPD 260KTS</div>
                            <div class="text-[#0ff] flex items-center mb-1 ml-6 text-xl tracking-tight">&mdash; MAN PITCH TRIM . . . USE</div>
                            
                            <div class="mt-8 border-2 border-[#0f0]/30 bg-green-900/10 p-3 rounded">
                                <div class="text-[#0f0] flex items-center mb-2 font-bold"><span class="mr-2">*</span> AERO-XRL RECOVERY</div>
                                <div class="text-[#0ff] pl-6 text-[19px] tracking-tight mb-1">OPT: <span class="text-white">EMERG LANDING @ ETSI</span></div>
                                <div class="text-[#0ff] pl-6 text-[19px] tracking-tight">ALT TRGT: <span class="text-white">FL100 DESCENT</span></div>
                            </div>

                            <div class="mt-auto pt-6 w-full text-center">
                                <span class="text-white bg-red-600/20 border border-red-500/50 px-4 py-2 rounded-full uppercase font-bold text-lg tracking-widest flex items-center justify-center gap-3 w-max mx-auto">
                                    <div class="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_15px_#f00] animate-ping"></div> MASTER WARNING
                                </span>
                            </div>
                        </div>

                    </div>
                </div>

                 <!-- Right Context / Non-essential Panel -->
                 <div class="hidden xl:flex flex-col space-y-4 opacity-40 transform perspective-1000 rotateY-[-15deg] transition-all hover:opacity-100 hover:rotateY-0 duration-500">
                    <div class="h-48 bg-[#141824] rounded border-4 border-[#252b42] shadow-[inset_0_0_50px_rgba(0,0,0,0.5)] p-4 font-mono text-[#0f0] relative">
                         <div class="absolute inset-0 grid-pattern opacity-10"></div>
                         <div class="text-center font-bold mb-4 tracking-wider border-b-2 border-[#0f0]/30 pb-2 text-xl">COMM</div>
                         <div class="space-y-3 text-lg opacity-80 mt-4 px-4">
                             <div class="flex justify-between items-center"><span class="text-[#0aa]">VHF1</span><span class="text-white font-bold">121.500</span></div>
                             <div class="flex justify-between items-center"><span class="text-[#0aa]">VHF2</span><span class="text-white opacity-50">118.100</span></div>
                         </div>
                    </div>
                </div>

            </div>
        </div>
    </section>
`;

const sectionEndTag = "</section>";
// Find the end of the dashboard section
const dashboardEnd = html.indexOf("</section>", html.indexOf("<section id=\"dashboard\""));

if(dashboardEnd !== -1) {
    html = html.slice(0, dashboardEnd + 10) + "\\n" + cockpitHTML + html.slice(dashboardEnd + 10);
}

fs.writeFileSync("index.html", html);
console.log("Cockpit and graphics updated.");