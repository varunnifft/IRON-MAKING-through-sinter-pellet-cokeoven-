// Researched video and reference links (Dec 2026). Direct links open in YouTube / browser.
// "search" links open a YouTube search for the topic, so the trainee always finds current videos.
function yt(q) { return "https://www.youtube.com/results?search_query=" + encodeURIComponent(q); }
window.VIDEOS = {
  bf: [
    { t: "Blast furnace 2.5D/3D animation (process explained)", u: "https://www.youtube.com/watch?v=9N6uXQ8KRYc", s: "YouTube" },
    { t: "AIST Interactive Steel Wheel: ironmaking with 3D imagery", u: "https://www.aist.org/resources/steel-manufacturing-process", s: "AIST" },
    { t: "Steel training films incl. Corus 'The Blast Furnace'", u: "https://steelonthenet.com/training.php", s: "steelonthenet" },
    { t: "Cast house 3D safety animation (CORE EHS)", u: "https://www.dailymotion.com/video/x995eq8", s: "Dailymotion" },
    { t: "worldsteel clip: opening the BF taphole for an iron sample", u: "https://worldsteel.org/media/images/worldsteelthyssenkruppsteelgermanyironmaking7mp4-240/", s: "worldsteel" },
    { t: "worldsteel clip: BF control room, JSW Vijayanagar", u: "https://worldsteel.org/media/images/worldsteeljswindiablast-furnace2mp4-863/", s: "worldsteel" },
    { t: "Search: bell-less top charging animation", u: yt("bell less top blast furnace charging animation"), s: "YouTube search", search: 1 },
    { t: "Search: hot blast stove operation animation", u: yt("hot blast stove cowper stove operation animation"), s: "YouTube search", search: 1 },
    { t: "Search: tuyere change blast furnace", u: yt("blast furnace tuyere change procedure"), s: "YouTube search", search: 1 },
    { t: "Search: BF tapping, mud gun and drill machine", u: yt("blast furnace tapping mud gun drilling machine cast house"), s: "YouTube search", search: 1 },
    { t: "Search: BF gas cleaning plant / TRT", u: yt("blast furnace gas cleaning plant TRT animation"), s: "YouTube search", search: 1 },
    { t: "Search: slag granulation (INBA) process", u: yt("blast furnace slag granulation INBA process"), s: "YouTube search", search: 1 },
    { t: "Search: blast furnace in Hindi (training)", u: yt("blast furnace process in hindi"), s: "YouTube search", search: 1 }
  ],
  coke: [
    { t: "Coke making process demonstration (video 1)", u: "https://www.youtube.com/watch?v=oysum8XCM54", s: "YouTube" },
    { t: "Coke making process demonstration (video 2)", u: "https://www.youtube.com/watch?v=KUqB5vXbiFY", s: "YouTube" },
    { t: "Coke making process demonstration (video 3)", u: "https://www.youtube.com/watch?v=x7YLBHb8RSA", s: "YouTube" },
    { t: "Coke making process demonstration (video 4)", u: "https://www.youtube.com/watch?v=VvNtsUpQBAA", s: "YouTube" },
    { t: "AIST Steel Wheel: Coal & Coke", u: "https://www.aist.org/resources/steel-manufacturing-process", s: "AIST" },
    { t: "Search: stamp charging coke oven battery", u: yt("stamp charging coke oven battery operation"), s: "YouTube search", search: 1 },
    { t: "Search: coke dry quenching (CDQ) animation", u: yt("coke dry quenching CDQ animation"), s: "YouTube search", search: 1 },
    { t: "Search: coke oven by-product plant process", u: yt("coke oven by product plant process tar ammonia benzol"), s: "YouTube search", search: 1 },
    { t: "Search: heat recovery / non-recovery coke oven", u: yt("heat recovery non recovery coke oven process"), s: "YouTube search", search: 1 }
  ],
  sinter: [
    { t: "Search: sinter plant process animation", u: yt("sinter plant process animation"), s: "YouTube search", search: 1 },
    { t: "Search: sinter machine ignition and strand", u: yt("sinter machine ignition hood strand operation"), s: "YouTube search", search: 1 },
    { t: "Search: sinter cooler and screening", u: yt("sinter cooler circular cooler screening"), s: "YouTube search", search: 1 },
    { t: "Search: sinter plant in Hindi (training)", u: yt("sinter plant process in hindi"), s: "YouTube search", search: 1 },
    { t: "Search: burn through point (BTP) sinter", u: yt("burn through point sinter machine"), s: "YouTube search", search: 1 },
    { t: "Metso traveling grate sinter plant (overview page)", u: "https://metso.com/portfolio/traveling-grate-sinter-plant", s: "Metso" }
  ],
  pellet: [
    { t: "Metso grate-kiln system (overview page)", u: "https://metso.com/portfolio/grate-kiln-system", s: "Metso" },
    { t: "Metso iron ore pelletizing (straight grate & grate kiln)", u: "https://metso.com/mining/pyro-processing/iron-ore-pelletizing", s: "Metso" },
    { t: "Search: pellet plant full process", u: yt("pellet plant pelletization full process"), s: "YouTube search", search: 1 },
    { t: "Search: grate kiln pellet plant animation", u: yt("grate kiln pellet plant animation"), s: "YouTube search", search: 1 },
    { t: "Search: balling disc pelletizer operation", u: yt("disc pelletizer balling disc iron ore"), s: "YouTube search", search: 1 },
    { t: "Search: pelletisation of iron ore in Hindi", u: yt("pelletisation of iron ore hindi"), s: "YouTube search", search: 1 },
    { t: "Search: rotary kiln accretion / ring formation", u: yt("rotary kiln ring formation accretion pellet"), s: "YouTube search", search: 1 }
  ],
  safety: [
    { t: "CSB: No Escape – Dangers of Confined Spaces", u: "https://www.csb.gov/videos/?SID=3506", s: "US CSB" },
    { t: "CSB: Dangers of Hot Work", u: "https://www.csb.gov/videos/?SID=3513", s: "US CSB" },
    { t: "CSB: Hot Work – Hidden Hazards", u: "https://www.csb.gov/videos/hot-work-hidden-hazards", s: "US CSB" },
    { t: "CSB: Combustible Dust – An Insidious Hazard (coal / coke dust)", u: "https://www.csb.gov/videos/combustible-dust-an-insidious-hazard", s: "US CSB" },
    { t: "CSB: Deadly Dust – Explosions at Didion Milling", u: "https://www.csb.gov/videos/?SID=3592", s: "US CSB" },
    { t: "CSB YouTube channel (100+ safety videos)", u: "https://www.youtube.com/@USCSB", s: "YouTube" },
    { t: "Lockout Tagout training video (employee LOTO)", u: "https://www.youtube.com/watch?v=Np14M0du758", s: "YouTube" },
    { t: "OSHA Lockout-Tagout interactive training", u: "https://www.osha.gov/etools/lockout-tagout", s: "OSHA" },
    { t: "WorkSafeBC: Confined Spaces, Deadly Spaces (full)", u: "https://www.worksafebc.com/resources/health-safety/videos/confined-spaces-deadly-spaces/deadly-spaces-full-length?lang=en", s: "WorkSafeBC" },
    { t: "Search: carbon monoxide gas safety in steel plant", u: yt("carbon monoxide gas safety steel plant blast furnace"), s: "YouTube search", search: 1 },
    { t: "Search: SCBA donning procedure", u: yt("SCBA donning procedure training"), s: "YouTube search", search: 1 },
    { t: "Search: molten metal water explosion", u: yt("molten metal water explosion safety"), s: "YouTube search", search: 1 },
    { t: "Search: conveyor belt safety training", u: yt("conveyor belt safety training video"), s: "YouTube search", search: 1 },
    { t: "Search: work at height full body harness", u: yt("work at height full body harness training"), s: "YouTube search", search: 1 }
  ],
  psm: [
    { t: "OSHA 3132: Process Safety Management booklet", u: "https://www.osha.gov/Publications/osha3132.pdf", s: "OSHA" },
    { t: "OSHA 1910.119 standard text", u: "https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.119", s: "OSHA" },
    { t: "OSHA PSM: hazard recognition references", u: "https://osha.gov/process-safety-management/hazards", s: "OSHA" },
    { t: "CSB: Updated BP Texas City animation (PSM failures)", u: "https://www.csb.gov/videos/?SID=3610", s: "US CSB" },
    { t: "Search: process safety management 14 elements", u: yt("process safety management 14 elements OSHA 1910.119"), s: "YouTube search", search: 1 },
    { t: "Search: HAZOP study explained", u: yt("HAZOP study explained guide words"), s: "YouTube search", search: 1 },
    { t: "Search: pre-startup safety review PSSR", u: yt("pre startup safety review PSSR"), s: "YouTube search", search: 1 },
    { t: "Search: management of change MOC process safety", u: yt("management of change MOC process safety"), s: "YouTube search", search: 1 }
  ]
};
