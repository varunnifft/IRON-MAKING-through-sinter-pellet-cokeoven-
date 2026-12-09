// Part D - Pellet plant
window.PLANTS = window.PLANTS || [];
window.PLANTS.push({
  id: "pellet",
  name: "Pellet Plant",
  short: "Pellet",
  color: "#6a1b9a",
  scene: "pellet",
  intro: "The pellet plant grinds fine iron ore, rolls it into 8-16 mm green balls with a binder and hardens them by firing at 1,250-1,320 °C. Pellets give the BF a uniform, strong, high-iron burden. Indian plants mostly use the grate-kiln process.",
  flow: ["Ore receipt", "Drying", "Grinding (ball mill)", "Mixing with bentonite & flux", "Balling disc", "Roller screen", "Travelling grate", "Rotary kiln", "Annular cooler", "Pellets to BF"],
  quality: { head: ["Pellet property", "Typical target"], rows: [
    ["Fe", "63-65%"], ["Size 8-16 mm", "Above 90%"], ["Cold crushing strength", "Above 220-250 kg/pellet"], ["Tumbler index (+6.3 mm)", "Above 92-94%"], ["Abrasion index (-0.5 mm)", "Below 5%"], ["Porosity", "20-25%"], ["RI", "Above 65%"], ["Swelling index", "Below 15-20%"], ["RDI (-3.15 mm)", "Below 15-20%"]
  ]},
  areas: [
    {
      id: "grind", name: "Drying & grinding", focus: "grind",
      purpose: "Dry ore to about 1-2% moisture (dry route) and grind it fine enough for good balling and strong pellets.",
      table: { head: ["Parameter", "Typical target"], rows: [["Blaine surface", "1,600-2,000 cm²/g"], ["Fineness", "70-85% below 45 µm"], ["Mill product moisture (dry)", "Below 1%"], ["Filter cake moisture (wet)", "8.5-9.5%"]] },
      equipment: ["Rotary dryer", "Ball mill", "Classifier / cyclone", "Bag filter", "Thickener, slurry pumps, filters (wet route)"],
      hazards: ["Mill rotation: inching only under permit", "Ball charging: heavy lifts and crane work", "Liner change in confined space", "Noise above 90 dB", "Hot dryer shell and burner gas"]
    },
    {
      id: "balling", name: "Mixing & balling", focus: "balling",
      purpose: "Add binder and moisture and roll the mix into uniform green balls. Disc angle 45-50°, speed, feed, water sprays and scrapers control ball size.",
      table: { head: ["Parameter", "Typical target"], rows: [["Bentonite", "0.5-1.0%"], ["Green ball moisture", "8.5-9.5%"], ["Green ball size", "8-16 mm (>90%)"], ["Drop number (450 mm)", "Above 4-5"], ["Green crushing strength", "Above 1 kg/ball"], ["Dry crushing strength", "Above 4-5 kg/ball"]] },
      problems: [["Big weak sticky balls", "Oversize, deformation", "Reduce water / feed"], ["Small balls, dust", "Undersize recycle high", "Increase water, check bentonite"]],
      hazards: ["Rotating disc and scrapers", "Water spray near electricals", "Roller screen nip points"]
    },
    {
      id: "grate", name: "Travelling grate", focus: "grate",
      purpose: "Dry and preheat a 180-200 mm bed of green balls with hot gas from the kiln, zone by zone.",
      table: { head: ["Zone", "Gas temperature", "Purpose"], rows: [["Updraft drying (UDD)", "250-400 °C", "Remove surface moisture slowly"], ["Downdraft drying (DDD)", "350-450 °C", "Remove remaining moisture"], ["Tempered preheat (TPH)", "600-800 °C", "Start magnetite oxidation"], ["Preheat (PH)", "1,000-1,100 °C", "Strength to survive kiln"]] },
      note: "Too fast heating bursts wet pellets (spalling). Preheated strength must exceed about 50 kg/pellet before the kiln.",
      hazards: ["Hot gas leaks", "Grate maintenance at heat", "Hood and windbox entry", "CO from burners"]
    },
    {
      id: "kiln", name: "Rotary kiln", focus: "kiln",
      purpose: "Fire pellets at 1,250-1,320 °C so grains bond and pellets reach full strength.",
      table: { head: ["Parameter", "Typical value", "Watch for"], rows: [["Burning zone", "1,250-1,320 °C", "Above 1,350 °C melts pellets, accretion"], ["Kiln speed", "0.8-1.5 rpm", "Residence time"], ["Shell temperature", "Below 300-350 °C", "Hot spot = refractory failure"], ["Outlet O2", "Above 4-6%", "Low O2 harms oxidation"]] },
      note: "Accretion (ring formation) is the main kiln problem: caused by high temperature, fines, coal ash. Signs: rising back-end pressure, falling throughput.",
      hazards: ["Hot shell", "Rotating kiln tyres and rollers", "Coal dust explosion in coal grinding and firing", "Burner flashback", "Refractory work: heat stress and confined space"]
    },
    {
      id: "pcooler", name: "Annular cooler & product", focus: "pcooler",
      purpose: "Cool pellets from about 1,200 °C to below 100-120 °C. Hot air returns to the kiln as secondary air and to the grate.",
      hazards: ["Hot pellet spills roll far", "Belt fires", "Fan maintenance"],
      controls: ["Covered footwear, stay off spill walkways", "Check product temperature before belts"]
    }
  ],
  procedures: [
    {
      title: "Kiln drive failure: keep the kiln turning", area: "Rotary kiln",
      ppe: ["Heat PPE", "Helmet"],
      permit: "Emergency SOP",
      steps: [
        { t: "Alarm", d: "Main drive trips: alarm in control room." },
        { t: "Start auxiliary drive", d: "Start the auxiliary (DG-backed) drive at once.", w: "A hot kiln left still bends (shell sag) within minutes." },
        { t: "Cut fuel", d: "Stop main burner fuel; keep primary air for burner protection as per SOP." },
        { t: "Turn regularly", d: "If aux drive also fails, rotate the kiln a part turn every few minutes by manual / crane method as per SOP." },
        { t: "Stop feed", d: "Stop grate feed and balling to avoid pile-up." },
        { t: "Restart", d: "After fault repair, restart main drive, relight burner, ramp temperature slowly." }
      ]
    },
    {
      title: "Balling disc adjustment for target size", area: "Balling",
      ppe: ["Helmet", "Goggles", "Safety shoes"],
      permit: "Operation only (no entry into disc)",
      steps: [
        { t: "Sample", d: "Take a green ball sample from the roller screen discharge and do size analysis." },
        { t: "Check moisture", d: "Measure green ball moisture (target 8.5-9.5%)." },
        { t: "Adjust water", d: "Too big: reduce water sprays. Too small: add water near the feed point." },
        { t: "Adjust feed & speed", d: "Change feed rate or disc speed in small steps; wait 10-15 minutes for effect." },
        { t: "Test strength", d: "Do drop number and green crushing strength tests and record.", w: "Never put hands near scrapers while disc is running." }
      ]
    },
    {
      title: "Kiln heat-up after shutdown", area: "Rotary kiln",
      ppe: ["Heat PPE", "CO monitor"],
      permit: "Refractory and burner checks complete",
      steps: [
        { t: "Pre-checks", d: "Refractory cured, burner checked, kiln free to rotate, ID fan and cooler ready." },
        { t: "Purge", d: "Purge kiln and hood with air before lighting." },
        { t: "Light burner", d: "Light with oil/gas at low firing and rotate kiln intermittently." },
        { t: "Follow heat-up curve", d: "Raise temperature as per refractory heat-up curve (e.g. about 30-50 °C/h).", w: "Fast heating cracks new refractory." },
        { t: "Start feed", d: "At operating temperature, start grate and pellet feed at low rate, then ramp." }
      ]
    }
  ],
  emergencies: [
    ["Kiln drive failure", "Start auxiliary drive, keep kiln turning, cut fuel"],
    ["Power failure", "Aux drive on DG, stop burner, keep fans on emergency power if available"],
    ["Coal mill fire / CO rise in coal bin", "Inert with N2/CO2, stop feed, isolate, call fire team"],
    ["Burner flame failure", "Fuel trips; purge before relight"],
    ["Hot pellet spill", "Barricade, cool per SOP, do not walk on spill"]
  ],
  quiz: [
    { q: "Typical bentonite addition:", o: ["0.5-1.0%", "5%", "10%", "None"], a: 0, e: "Small amount gives green ball strength." },
    { q: "If the kiln main drive fails you must:", o: ["Leave the kiln stopped", "Start the auxiliary drive and keep it turning", "Open the hood", "Spray the shell"], a: 1, e: "Prevents shell bending." },
    { q: "Fired pellet CCS should exceed:", o: ["50 kg", "220-250 kg/pellet", "1,000 kg", "10 kg"], a: 1, e: "Strength to survive handling and BF load." },
    { q: "Too fast heating of wet green balls causes:", o: ["Spalling / bursting", "Higher strength", "Lower FeO", "Nothing"], a: 0, e: "Steam pressure inside bursts the ball." },
    { q: "Typical Blaine surface for pelletising:", o: ["200 cm²/g", "1,600-2,000 cm²/g", "10,000 cm²/g", "Not measured"], a: 1, e: "Fineness drives balling quality." },
    { q: "Rising kiln back-end pressure and falling output suggests:", o: ["Accretion ring", "Good operation", "Low feed", "Cold cooler"], a: 0, e: "Rings narrow the kiln." },
    { q: "Burning zone temperature range:", o: ["800-900 °C", "1,250-1,320 °C", "1,600 °C", "500 °C"], a: 1, e: "Above 1,350 °C pellets melt and stick." }
  ]
});
