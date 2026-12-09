// Part C - Sinter plant
window.PLANTS = window.PLANTS || [];
window.PLANTS.push({
  id: "sinter",
  name: "Sinter Plant",
  short: "Sinter",
  color: "#c62828",
  scene: "sinter",
  intro: "The sinter plant turns iron ore fines, fluxes, coke breeze and plant reverts into strong, porous, fluxed lumps called sinter. A down-draft burns coke in the bed at 1,250-1,350 °C, partly melting the mix to bond the particles. Sinter is usually 60-80% of a BF's iron-bearing burden.",
  flow: ["Proportioning bins", "Mixing drum", "Nodulising drum", "Hearth layer + mix charging", "Ignition hood", "Sinter strand", "Crusher", "Cooler", "Cold screening", "Sinter to BF"],
  quality: { head: ["Sinter property", "Typical target", "Effect on BF"], rows: [
    ["Fe", "55-58%", "Iron per tonne of burden"], ["Basicity CaO/SiO2", "1.8-2.2", "Strength, reducibility, slag"], ["MgO", "1.8-2.5%", "Slag fluidity"], ["Al2O3", "Below 3%", "High raises RDI and slag viscosity"], ["FeO", "7-10%", "High = poor RI; low = weak sinter"], ["TI (+6.3 mm)", "Above 70-75%", "Handling strength"], ["RDI (-3.15 mm)", "Below 28-30%", "Upper shaft breakdown"], ["RI", "Above 65-70%", "Ease of reduction"], ["Mean size", "18-25 mm", "Permeability"]
  ]},
  areas: [
    {
      id: "rm", name: "Raw materials & proportioning", focus: "rm",
      purpose: "Feed each material in the right ratio, continuously and accurately.",
      table: { head: ["Material", "Typical share", "Role"], rows: [
        ["Iron ore fines (0-10 mm)", "55-65%", "Iron source"], ["Return fines", "20-30%", "Seeds, permeability"], ["Limestone (0-3 mm)", "8-12%", "CaO for basicity"], ["Dolomite / pyroxenite (0-3 mm)", "3-6%", "MgO for slag"], ["Coke breeze (0-3 mm)", "4.5-6%", "Fuel"], ["Mill scale, LD sludge, flue dust", "2-5%", "Recycled Fe and C"], ["Burnt lime", "0-3%", "Granulation binder"]
      ]},
      equipment: ["Proportioning bins", "Weigh / table feeders", "Belt scales", "Coke breeze rod mill / four-roll crusher", "Flux hammer mills"],
      controls: ["Calibrate weigh feeders regularly", "Coke breeze ~80% in 0-3 mm", "Flux above 90% below 3 mm", "Never let bin level fall below minimum"],
      hazards: ["Bin and chute entry (bridging, engulfment)", "Crusher and conveyor nip points", "Dust", "Burnt lime: heat and skin burns with water"]
    },
    {
      id: "mix", name: "Mixing & nodulising", focus: "mix",
      purpose: "Mix evenly, add water and roll fines into 3-5 mm granules so air can pass through the bed.",
      table: { head: ["Parameter", "Typical target"], rows: [["Mix moisture", "6.5-8% (ore dependent)"], ["Mixing time", "2-4 min total"], ["Granule mean size", "3-5 mm"], ["Mix temperature", "Above 50-60 °C (steam / hot water)"]] },
      problems: [["Too much water", "Sticky mix, low permeability, high suction", "Reduce water"], ["Too little water", "Fines, dust, high suction", "Increase water"]],
      hazards: ["Rotating drum", "Drum entry for cleaning needs full isolation and confined space permit", "Steam burns"]
    },
    {
      id: "ignition", name: "Charging & ignition", focus: "ignition",
      purpose: "Lay a 30-50 mm hearth layer of 10-20 mm sinter on grate bars, charge 600-800 mm mix bed, then ignite the top at 1,100-1,200 °C for 1-1.5 minutes. Many Indian plants fire the hood with BF gas.",
      table: { head: ["Parameter", "Typical value"], rows: [["Ignition temperature", "1,100-1,200 °C"], ["Hood pressure", "-1 to -5 mmWC"], ["Ignition fuel", "0.04-0.06 GJ/t sinter"], ["Bed height", "600-800 mm"]] },
      hazards: ["CO from BF gas burners", "Flame failure: gas entering hot hood", "Radiant heat"],
      controls: ["Flame failure protection with auto gas shut-off", "Purge before any relight", "CO monitors around hood"]
    },
    {
      id: "strand", name: "Sinter strand & main fan", focus: "strand",
      purpose: "Pull air down through the bed so the flame front travels top to bottom while pallets move to the discharge end.",
      equipment: ["Pallet cars and grate bars", "Drive & discharge sprockets", "Windboxes and dampers", "Main gas duct", "ESP", "Main exhaust (ID) fan", "Sealing system"],
      table: { head: ["Parameter", "Typical range", "Tells you"], rows: [
        ["Strand speed", "1.5-4 m/min", "Finish burn just before discharge"], ["Burn-through point (BTP)", "Last 2-3 windboxes", "Early = lost capacity; late = raw mix"], ["Main suction", "1,300-1,700 mmWC", "High = poor permeability"], ["Waste gas temp", "110-150 °C", "Low = acid condensation, ESP corrosion"], ["Productivity", "1.3-1.6 t/m²/h", "Performance"], ["Air leakage", "Below 40-45%", "Fan power waste"]
      ]},
      problems: [["BTP moving forward", "Peak temperature earlier", "Increase speed or bed height"], ["BTP moving back", "Raw mix at discharge", "Reduce speed; check moisture and coke"], ["High suction, low flow", "Poor permeability", "Check moisture, granulation, returns"], ["Broken grate bars", "Spillage, leakage", "Replace at planned stop"], ["ESP trip", "Dust at stack", "Inform environment; reduce rate"]],
      hazards: ["Pallet movement (crushing)", "Hot sinter", "Grate bar change near heat", "ESP high voltage", "CO in waste gas ducts"]
    },
    {
      id: "cooler", name: "Crushing, cooling & screening", focus: "cooler",
      purpose: "Single-roll crusher breaks the cake below 150-200 mm. The cooler blows air through 700-800 °C sinter to cool it below 100-120 °C. Cold screens split product (5-50 mm), hearth layer (10-20 mm) and return fines (<5 mm).",
      table: { head: ["Fraction", "Size", "Use"], rows: [["Product sinter", "5-50 mm", "Blast furnace"], ["Hearth layer", "10-20 mm", "Back to strand"], ["Return fines", "Below 5 mm", "Back to proportioning"]] },
      hazards: ["Hot sinter spills", "Belt fires", "Dust", "Crusher entanglement"],
      controls: ["Check sinter temperature at cooler discharge", "Spray only as per SOP (water raises RDI)"]
    }
  ],
  procedures: [
    {
      title: "Sinter machine start-up", area: "Sinter strand",
      ppe: ["Helmet", "Safety shoes", "CO monitor", "Heat jacket near hood"],
      permit: "All permits closed; equipment handed back by maintenance",
      steps: [
        { t: "Pre-checks", d: "Confirm all permits closed, guards fitted, pull cords healthy, people clear of strand and cooler." },
        { t: "Start downstream first", d: "Start product conveyors, cold screens, cooler and cooler fans, then crusher." },
        { t: "Start ESP and main fan", d: "Start ESP; start main exhaust fan with damper closed, then open gradually." },
        { t: "Ignition hood", d: "Purge the hood, check gas pressure, light pilot burners then main burners. Bring temperature to 1,100-1,200 °C.", w: "No flame within the trial time = close gas, purge again before retrying." },
        { t: "Hearth layer & mix", d: "Start hearth layer feeding, then mixing drums and proportioning at reduced rate." },
        { t: "Start strand", d: "Start strand at low speed. Watch bed surface ignition and windbox temperatures." },
        { t: "Ramp up", d: "Raise rate step by step while holding BTP at the last 2-3 windboxes and suction in range." }
      ]
    },
    {
      title: "Ignition hood lighting (BF gas)", area: "Ignition hood",
      ppe: ["CO monitor", "Face shield", "SCBA nearby"],
      permit: "Gas lighting authorised person",
      steps: [
        { t: "Check", d: "Combustion air fan running, gas pressure normal, flame scanners healthy, hood negative pressure set." },
        { t: "Purge", d: "Purge hood with air for the set time (normally 3-5 volume changes)." },
        { t: "Light pilot", d: "Light pilot/igniter and confirm flame on scanner." },
        { t: "Open main gas", d: "Open main gas slowly to each burner and confirm stable flame.", w: "Never open gas into a hot hood without a proven pilot flame." },
        { t: "Set temperature", d: "Adjust gas/air ratio to reach 1,100-1,200 °C at bed surface." }
      ]
    },
    {
      title: "Grate bar replacement (planned stop)", area: "Sinter strand",
      ppe: ["Heat-resistant gloves", "Harness where needed", "Helmet"],
      permit: "Mechanical permit + LOTO of strand drive",
      steps: [
        { t: "Stop and empty", d: "Run out the strand, stop feed and ignition, stop strand." },
        { t: "Isolate", d: "LOTO strand drive and main fan; block pallets against movement." },
        { t: "Cool", d: "Allow pallets to cool; check surface temperature before touching." },
        { t: "Replace", d: "Remove broken grate bars and fit new ones; check gaps and side plates." },
        { t: "Restore", d: "Remove blocks and locks, test-run strand at low speed, close permit." }
      ]
    }
  ],
  emergencies: [
    ["Main exhaust fan trip", "Stop strand and feed, cut ignition gas, purge hood before relight"],
    ["Ignition flame failure", "Auto gas shut-off; check, purge, relight per SOP"],
    ["BF gas leak at hood", "Evacuate upwind, isolate gas, SCBA team"],
    ["Belt fire from hot sinter", "Stop belt, isolate, water spray / extinguisher, check downstream"],
    ["Power failure", "Close ignition gas, stop feed, cooler fan on DG if available"],
    ["ESP fire / CO rise", "Trip ESP, inform environment and gas safety"]
  ],
  quiz: [
    { q: "Burn-through point should be at:", o: ["The first windbox", "The last 2-3 windboxes", "The ignition hood", "The cooler"], a: 1, e: "Uses the full strand without leaving raw mix." },
    { q: "Main suction rises while airflow falls. Likely cause:", o: ["Poor bed permeability", "Higher strand speed", "ESP working well", "More hearth layer"], a: 0, e: "Check moisture and granulation." },
    { q: "Typical sinter basicity (CaO/SiO2) for BF use:", o: ["0.5", "1.0", "1.8-2.2", "4.0"], a: 2, e: "Fluxed sinter carries the BF's flux." },
    { q: "High RDI of sinter causes:", o: ["Better permeability", "Breakdown in upper shaft and poorer permeability", "Lower slag rate", "No effect"], a: 1, e: "RDI fines block gas flow." },
    { q: "Hearth layer protects:", o: ["The ignition hood", "Grate bars from heat and stops fines falling", "The ESP", "The cooler"], a: 1, e: "30-50 mm of 10-20 mm sinter." },
    { q: "Typical mix moisture:", o: ["1-2%", "6.5-8%", "15-20%", "0%"], a: 1, e: "Depends on ore type." },
    { q: "Waste gas temperature too low causes:", o: ["Acid condensation and ESP corrosion", "Higher output", "Better sinter", "Nothing"], a: 0, e: "Keep above about 110 °C." },
    { q: "Before relighting the ignition hood after flame failure you must:", o: ["Open gas fully", "Purge the hood", "Spray water", "Stop the cooler"], a: 1, e: "Unburnt gas in a hot hood can explode." }
  ]
});
