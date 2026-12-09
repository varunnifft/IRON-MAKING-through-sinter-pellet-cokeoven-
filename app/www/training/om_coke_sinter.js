// Operation & Maintenance (O&M) knowledge: coke oven and sinter plant.
// Per area: ops = operator shift jobs, maint = preventive maintenance schedule, fails = breakdowns,
// kpi = productivity KPIs and levers, tips = best practices.
window.OM = window.OM || {};
window.OM_NEW = window.OM_NEW || {};
window.OM_PROCS = window.OM_PROCS || {};
window.OM_KPI = window.OM_KPI || {};

window.OM.coke = {
  coal: {
    ops: [
      "Check incoming coal certificates and lab analysis (ash, VM, moisture, CSN, fluidity) before stacking.",
      "Stack each coal grade in its own pile; reclaim first-in first-out to avoid oxidised coal.",
      "Set the blend ratio on each weigh feeder as per the day's blend sheet; verify actual vs set every 2 hours.",
      "Take a crusher product sample every shift for fineness (-3.2 mm %); adjust crusher gap or hammer setting.",
      "Watch bunker levels; never let a bunker run empty (blend error and air ingress).",
      "Keep dust extraction, water sprays and magnetic separator / metal detector in service.",
      "Record tonnage, blend deviation, moisture and stoppages in the shift log."
    ],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [
      ["Hammer crusher", "Inspect hammers and grid bars for wear; rotate or replace in balanced sets", "Weekly"],
      ["Crusher bearings", "Check vibration and temperature; grease as per chart", "Daily check / weekly grease"],
      ["Belt conveyors", "Patrol idlers, belt joints, scrapers, skirt rubber, pull cords", "Every shift"],
      ["Weigh feeders", "Zero check; calibration with test weights or material run", "Weekly / monthly"],
      ["Stacker-reclaimer", "Bucket teeth, slew bearing greasing, wire ropes, limit switches", "Weekly"],
      ["Dust collector", "Bag differential pressure, pulse valves, hopper discharge", "Daily"],
      ["Chutes and liners", "Inspect for build-up and liner wear", "Monthly"]
    ]},
    fails: [["Crusher high vibration", "Broken or unequal hammers, bearing wear", "Stop, replace hammers in balanced sets, check bearing"], ["Belt slip / tear", "Low tension, tramp metal, jammed chute", "Correct tension, keep metal detector working, clear chute"], ["Weigh feeder drift", "Material build-up, load cell fault", "Clean, re-zero, recalibrate"], ["Chute choking", "Wet coal, worn liners", "Control moisture, replace liners, add air blaster"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [
      ["Crushing fineness", "80-90% below 3.2 mm", "Hammer condition, crusher speed, feed rate"],
      ["Blend deviation", "Within ±1% of design", "Calibrated feeders, steady bunker levels"],
      ["Charge moisture variation", "±0.5%", "Covered storage, drainage, steady reclaim"],
      ["Coal handling availability", "Above 95%", "Planned maintenance, spare idlers and belts"]
    ]},
    tips: ["Design blends on petrography and rheology, not just ash and VM.", "Oxidised coal loses fluidity: limit stockpile age.", "Steady moisture gives steady bulk density and coking time."]
  },
  battery: {
    ops: [
      "Follow the pushing schedule (e.g. 5-2 or 9-2 series); record push and charge time of every oven.",
      "Measure flue temperatures with a pyrometer every shift on pusher and coke side; report outliers above ±20 °C.",
      "Check reversal happens on time and all reversing cocks move fully.",
      "Hold collecting main pressure in range; adjust the pressure control valve.",
      "Clean doors, door frames and standpipes every push; seal lids with slurry.",
      "Check pushing amps of every oven and mark any oven trending high.",
      "Hand over: ovens delayed, stickers, hot/cold ovens, door leaks, car defects."
    ],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [
      ["Pusher car ram", "Rack and pinion wear, gearbox oil, ram shoe, travel wheels and brakes", "Daily check / weekly service"],
      ["Door extractors", "Hydraulics, latches, door lifting hooks", "Daily"],
      ["Oven doors", "Seal (knife edge) condition, door plug refractory, latch springs", "Each push (clean) / weekly repair round"],
      ["Charging car / SCP machine", "Telescopic sleeves, screw feeders, stamping hammers, aspiration", "Daily"],
      ["Car rails and power supply", "Rail alignment, current collectors / cable reel", "Weekly"],
      ["Reversing machine", "Wire ropes, cocks, limit switches, lubrication", "Daily"],
      ["Oven walls", "Wall survey; ceramic welding of damaged bricks", "Monthly survey / as needed"],
      ["Ascension pipes and goosenecks", "Decarbonising, liquor spray nozzles", "Each charge / weekly"]
    ]},
    fails: [["Sticker oven", "Under-coking, wall damage, high charge density", "Stop pushing, check heating, repair walls"], ["Door fires / leaks", "Damaged seal, poor cleaning, high main pressure", "Clean and adjust seal, check pressure"], ["Uneven heating", "Choked nozzles, damaged flues, regenerator chequer blockage", "Clean nozzles, adjust cocks, survey flues"], ["Pusher breakdown", "Gearbox / hydraulic failure", "Keep critical spares; use standby car if available"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [
      ["Pushing schedule adherence", "Above 98%", "Car availability, disciplined schedule"],
      ["Flue temperature uniformity", "Within ±20 °C", "Nozzle cleaning, cock adjustment"],
      ["Coke CSR", "Above 62-65", "Blend, uniform heating, full coking"],
      ["Heat consumption", "About 2.3-2.7 GJ/t coal", "Stable moisture, air-fuel ratio, insulation"],
      ["Leaking doors", "Below 5%", "Seal cleaning each push, door repair round"]
    ]},
    tips: ["Never shorten coking time below the safe minimum to chase output.", "Regular wall surveys prevent stickers and extend battery life.", "Keep a door repair team and spare doors ready."]
  },
  quench: {
    ops: ["Check quench water flow and time for every car; target coke moisture below 5%.", "Inspect wharf for red-hot coke; spray hot spots before belts.", "CDQ: watch circulating gas CO, H2, O2 and chamber pressure; add N2/air as per SOP.", "Clean quench tower baffles and settling pond as scheduled."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [
      ["Quench car", "Bottom plates, gates, wheels, brakes", "Weekly"],
      ["Quench tower", "Spray nozzles, baffles, pumps", "Monthly"],
      ["Settling pond", "Remove coke fines / sludge", "Monthly"],
      ["CDQ boiler", "Water chemistry, tube inspection", "Daily / annual"],
      ["CDQ chamber", "Refractory, charging and discharge devices", "Planned shutdown"]
    ]},
    fails: [["Wet coke", "Too long quench, choked drains", "Adjust time, clear drains"], ["Belt fire", "Red coke not quenched", "Stop belt, spray, check wharf gates"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Coke moisture", "Below 5%, stable ±1%", "Quench time control, drainage"], ["Hot spots reaching belts", "Zero", "Wharf inspection"]] },
    tips: ["Stable coke moisture lets the BF control its fuel rate accurately."]
  },
  screen: {
    ops: ["Check screen decks for holes and blinding every shift.", "Sample BF coke size and -25 mm fines daily.", "Keep drop heights low to reduce coke breakage."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Vibrating screens", "Deck panels, springs, exciter bearings", "Weekly"], ["Coke crusher (breeze)", "Roll / hammer wear", "Weekly"], ["Belts and chutes", "Liners, skirt, scrapers", "Weekly"]] },
    fails: [["High fines in BF coke", "Torn screen deck, overload", "Replace panels, control feed"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["BF coke yield", "About 85-90% of gross coke", "Gentle handling, good CSR"], ["Fines below 25 mm in BF coke", "Below 5%", "Screen maintenance"]] },
    tips: ["Every extra metre of drop creates fines: use rock boxes and lowered chutes."]
  },
  byproduct: {
    ops: ["Watch exhauster suction and collecting main pressure continuously.", "Check primary gas cooler outlet temperature (about 25-30 °C).", "Check ETP voltage, current and O2 in gas every hour.", "Check ammonia / H2S removal and benzol scrubber parameters.", "Watch gas holder level and balance with users."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Exhauster", "Vibration, bearing temperature, oil", "Every shift"], ["Primary gas cooler", "Naphthalene / tar washing of tubes", "As per schedule (weekly)"], ["ETP", "Electrode and insulator cleaning, steaming", "Monthly"], ["Pumps and acid lines", "Seals, leaks, corrosion", "Weekly"], ["Gas holder", "Seal, piston / water seal level", "Daily"]] },
    fails: [["Exhauster trip", "Bearing / power fault", "Bleeders open, standby exhauster"], ["High naphthalene in gas", "PGC fouling", "Wash PGC, check cooling water"], ["ETP trip", "High O2, insulator fouling", "Find air ingress, clean insulators"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Tar recovery", "About 3-4% of dry coal", "Good condensation, ETP efficiency"], ["Benzol recovery", "About 0.8-1.0% of coal", "Wash oil quality and temperature"], ["Clean gas H2S", "As per plant limit", "Desulphurisation unit efficiency"]] },
    tips: ["Stable exhauster suction is the base of good battery emissions control."]
  },
};
window.OM_NEW.coke = [{
  id: "heating", name: "Battery heating control", focus: "battery",
  purpose: "Battery heating sets coke quality and battery life. Mixed gas or BF gas burns in flues; regenerators preheat air and gas; temperatures are adjusted by gas cocks, nozzles and dampers.",
  table: { head: ["Parameter", "Typical value", "Why it matters"], rows: [["Heating gas CV", "Stable within ±3%", "Steady heat input"], ["Waste gas O2", "About 2-4%", "Low = incomplete combustion; high = heat loss"], ["Flue temperature", "1,250-1,350 °C", "Coking rate; brick limit"], ["Regenerator top temperature", "Plant limit", "Overheating damages chequers"], ["Reversal interval", "20-30 min", "Heat recovery balance"]] },
  ops: ["Read flue temperatures and plot the battery heating curve every shift.", "Adjust gas cocks / nozzles for cold or hot walls.", "Check waste gas O2 and draft at waste gas boxes.", "Change heating gas pressure when coking time changes."],
  maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Gas nozzles", "Cleaning and orifice check", "Monthly"], ["Waste gas boxes / dampers", "Free movement, sealing", "Weekly"], ["Regenerators", "Pressure drop survey, chequer cleaning", "Yearly / as needed"]] },
  kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Heating uniformity (K)", "Above 0.9", "Nozzle and cock balancing"], ["Specific heat consumption", "As low as practical", "Air-fuel ratio, insulation, stable moisture"]] },
  hazards: ["CO from heating gas", "Hot surfaces", "Gas explosion during reversal faults"],
  controls: ["Gas safety interlocks on reversal", "CO monitors at heating floor", "Purge before relighting"],
  tips: ["Heating changes act slowly: change in small steps and wait one full coking cycle."]
}];
window.OM_PROCS.coke = [
  { title: "Door and door-frame cleaning & door repair", area: "Coke oven battery", type: "Maintenance", ppe: ["Heat jacket", "Face shield", "Gloves", "Respirator"], permit: "Door repair work order; car movement controlled",
    steps: [
      { t: "Plan", d: "List leaking doors from the emission survey; arrange spare doors and seals." },
      { t: "Clean frame", d: "After the push, clean the door frame and seal face of carbon and tar with the cleaning machine or scrapers." },
      { t: "Inspect door", d: "Check knife-edge seal, plug refractory and latch springs on the removed door.", w: "Hot door: handle only with the extractor, never by hand." },
      { t: "Repair / replace", d: "Adjust seal pressure screws or replace the door with a repaired spare." },
      { t: "Refit and test", d: "Refit door, charge the oven, check for smoke after 15-30 minutes and readjust." },
      { t: "Record", d: "Update the door history card (oven no., defect, action)." }
    ]},
  { title: "Pusher ram weekly inspection & lubrication", area: "Coke oven battery", type: "Maintenance", ppe: ["Helmet", "Gloves", "Safety shoes"], permit: "Mechanical permit + LOTO of pusher car",
    steps: [
      { t: "Park and isolate", d: "Park the car at the service bay; LOTO travel and ram drives." },
      { t: "Inspect ram", d: "Check ram beam straightness, ram head shoe and rack teeth wear." },
      { t: "Lubricate", d: "Grease rack and pinion, guide rollers; check gearbox oil level and quality." },
      { t: "Check brakes and wheels", d: "Brake lining, travel wheel flanges and buffers." },
      { t: "Test", d: "Remove locks, test ram stroke and amps at no load, record readings." }
    ]},
  { title: "Battery shift operating routine", area: "Coke oven battery", type: "Operation", ppe: ["Heat PPE", "CO monitor"], permit: "Shift handover signed",
    steps: [
      { t: "Handover", d: "Read the log: delayed ovens, stickers, door leaks, car defects, heating changes." },
      { t: "Check cars", d: "Pusher, charging, guide and quench cars: interlocks, brakes, horn, hydraulics." },
      { t: "Run schedule", d: "Push and charge as per series; note push amps and times." },
      { t: "Heating round", d: "Take flue temperatures; report and correct deviations." },
      { t: "Emission round", d: "Doors, lids, standpipes: clean and seal." },
      { t: "Close the shift", d: "Record output, coking time, problems; hand over in writing." }
    ]}
];
window.OM_KPI.coke = { head: ["Plant KPI", "Typical good value", "Main levers"], rows: [
  ["Gross coke yield", "About 74-78% of dry coal", "Coal VM, full carbonisation"],
  ["BF coke CSR / CRI", "62-65+ / below 25", "Blend, heating, CDQ"],
  ["Coking time", "As designed (16-24 h top charge)", "Heating uniformity, pushing discipline"],
  ["Pushing schedule adherence", "Above 98%", "Car availability"],
  ["Heat consumption", "2.3-2.7 GJ/t coal", "Moisture, air-fuel ratio"],
  ["Battery availability / life", "30+ years with care", "Wall care, no stickers, stable heating"]
]};

window.OM.sinter = {
  rm: {
    ops: ["Check all bin levels every hour; call for material before minimum level.", "Compare weigh feeder actual vs set point; correct deviations above 2%.", "Sample the mix for Fe, SiO2, CaO, MgO and C every 2 hours; correct ratios using lab results.", "Check coke breeze and flux size every shift.", "Keep base-mix stacking by layers (bedding) for uniform chemistry."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Weigh feeders", "Belt tracking, load cell zero, calibration", "Daily zero / monthly calibration"], ["Four-roll crusher", "Roll gap setting (about 2-3 mm), roll re-turning", "Weekly gap / monthly turning"], ["Rod mill", "Rod make-up, liner wear", "Weekly"], ["Hammer mill (flux)", "Hammers and screen", "Weekly"], ["Bin vibrators / air blasters", "Function test", "Daily"]] },
    fails: [["Coarse coke breeze", "Worn crusher rolls, wide gap", "Re-turn rolls, reset gap"], ["Bin hang-up", "Wet sticky material", "Vibrators, air blasters, liner"], ["Feeder deviation", "Build-up, belt slip", "Clean, recalibrate"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Basicity variation", "Within ±0.05", "Bedding, feeder accuracy, frequent sampling"], ["Fe variation", "Within ±0.5%", "Ore blending yard"], ["Coke breeze -3 mm", "About 80%", "Crusher maintenance"]] },
    tips: ["Chemistry stability is the biggest single lever for sinter quality and BF stability."]
  },
  mix: {
    ops: ["Control mix moisture from the moisture meter; check by oven-dry sample each shift.", "Maintain steam / hot water to keep mix temperature above 50-60 °C.", "Check granule size and visual quality (no dry fines, no sticky lumps).", "Keep drum filling degree and speed as designed."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Drum tyres and rollers", "Alignment, wear, lubrication", "Weekly"], ["Girth gear and pinion", "Lubrication, backlash, tooth wear", "Daily lube / monthly check"], ["Drum lining", "Build-up removal, rubber / ceramic lining", "Planned stop"], ["Water nozzles", "Cleaning, spray pattern", "Daily"]] },
    fails: [["Build-up in drum", "Wet sticky mix", "Clean at stop, scraper, lining"], ["Uneven moisture", "Choked nozzles", "Clean nozzles"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Mix moisture variation", "Within ±0.2%", "Automatic water control"], ["Granulation (+3 mm)", "Plant target", "Moisture, burnt lime, mixing time"]] },
    tips: ["Burnt lime (1-3%) improves granulation and productivity strongly."]
  },
  ignition: {
    ops: ["Keep ignition temperature 1,100-1,200 °C and an even flame across the width.", "Check gas flow, air ratio and hood pressure each hour.", "Look at the bed surface after the hood: evenly ignited, no unburnt patches."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Burners", "Tip cleaning, flame pattern", "Weekly"], ["Hood refractory", "Inspection", "Planned stop"], ["Flame scanners", "Cleaning and test", "Weekly"], ["Gas valves", "Leak test, safety shut-off test", "Monthly"]] },
    fails: [["Uneven ignition", "Choked burners", "Clean burners"], ["Flame failure trips", "Scanner dirty, low gas pressure", "Clean scanner, check supply"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Ignition fuel", "0.04-0.06 GJ/t sinter", "Burner tuning, hood sealing"]] },
    tips: ["Over-ignition wastes fuel and makes a weak top layer; under-ignition gives raw mix."]
  },
  strand: {
    ops: ["Keep bed height and surface level even; check the levelling plate.", "Control strand speed to hold BTP in the last 2-3 windboxes.", "Watch windbox temperatures and suction each hour.", "Patrol pallets: broken grate bars, missing side walls, wheels.", "Check main fan amps, vibration and ESP readings."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Pallets", "Grate bars, side walls, wheels, wheel lubrication", "Daily patrol / auto-lube"], ["Sealing system", "Seal bars, springs, sliding plates", "Weekly"], ["Sprockets", "Tooth wear, drive gearbox oil", "Monthly"], ["Windbox dampers", "Free movement", "Monthly"], ["Main exhaust fan", "Vibration, bearing temp, impeller cleaning", "Daily / planned stop"], ["ESP", "Rapping, electrodes, hopper evacuation", "Daily / shutdown"]] },
    fails: [["High air leakage", "Worn seals, broken pallets", "Replace seals, repair pallets"], ["Pallet derailment", "Wheel / rail wear", "Replace wheels, align rail"], ["Fan vibration", "Dust build-up on impeller", "Clean impeller, balance"], ["ESP trips", "Hopper overflow, electrode fault", "Evacuate hoppers, repair"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Productivity", "1.3-1.6 t/m²/h", "Bed height, permeability, low leakage"], ["Machine availability", "Above 95%", "Preventive maintenance, spare pallets"], ["Solid fuel rate", "45-55 kg/t sinter", "Bed height, coke size, heat recovery"], ["Power", "About 30-40 kWh/t", "Air leakage control"], ["Return fines", "Below 25-30%", "Sinter strength"]] },
    tips: ["Every 10% cut in air leakage gives more air through the bed and more output.", "Higher bed height means stronger sinter and less fuel, if permeability allows."]
  },
  cooler: {
    ops: ["Match cooler speed to sinter flow; check sinter discharge temperature (below 120 °C).", "Check cooler fans and pressure.", "Check screen efficiency and product size every shift."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Single-roll crusher", "Teeth hard-facing, grid bars", "Monthly"], ["Cooler trolleys and rails", "Wheels, seals, bottom plates", "Weekly"], ["Cooler fans", "Vibration, impeller", "Daily"], ["Screens", "Deck panels, springs", "Weekly"]] },
    fails: [["Hot sinter on belts", "Low cooling air, fast cooler", "Check fans, slow cooler"], ["Poor screening", "Blinded / torn decks", "Replace panels"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Product temperature", "Below 120 °C", "Cooling air, cooler speed"], ["Fines <5 mm in product", "Below 5%", "Screen efficiency"]] },
    tips: ["Heat recovered from the cooler can preheat ignition air and cut fuel."]
  }
};
window.OM_NEW.sinter = [{
  id: "control", name: "Process control & quality", focus: "strand",
  purpose: "The sinter plant is run by a few control loops: moisture, coke rate (FeO), basicity, BTP / strand speed and return fines balance. Quality tests (TI, RDI, RI, size) close the loop with the blast furnace.",
  table: { head: ["If you see", "Likely cause", "Correct by"], rows: [["TI (strength) falling", "Low fuel, low FeO, low basicity", "Raise coke slightly, check basicity, bed height"], ["RDI rising", "High Al2O3, low FeO", "Adjust ore blend, slight FeO increase, CaCl2 spray if used"], ["FeO too high", "Excess coke", "Reduce coke rate"], ["Return fines rising", "Weak sinter", "Improve strength first, then rate"], ["Suction high, output low", "Poor permeability", "Moisture, granulation, burnt lime"]] },
  ops: ["Hourly: moisture, suction, BTP, speed, ignition.", "Every 2 h: chemistry correction from lab.", "Every shift: TI, size, RDI trend; return fines balance.", "Talk with BF shift on sinter quality and stock."],
  kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Sinter TI", "Above 70-75%", "Fuel, basicity, bed height"], ["RDI", "Below 28-30%", "Ore Al2O3, FeO control"], ["Return fines balance", "In = out", "Stable strength"]] },
  hazards: ["CO at ignition and waste gas", "Hot sinter sampling"],
  controls: ["CO monitor during sampling rounds", "Use sampling tools, not hands"],
  tips: ["Change one thing at a time and wait for the result (about one strand cycle).", "Keep a control chart of basicity and FeO in the control room."]
}];
window.OM_PROCS.sinter = [
  { title: "Pallet change-out", area: "Sinter strand", type: "Maintenance", ppe: ["Heat gloves", "Helmet", "Safety shoes"], permit: "Mechanical permit + LOTO of strand drive; crane permit",
    steps: [
      { t: "Identify", d: "Mark the defective pallet (broken grate bars, cracked body, worn wheels)." },
      { t: "Bring to change point", d: "Run empty pallet to the pallet change station at the discharge end." },
      { t: "Isolate", d: "Stop strand, LOTO drive, block sprockets.", w: "Never stand on or between pallets with the drive live." },
      { t: "Lift out", d: "Lift the pallet with the change crane / device using certified slings." },
      { t: "Fit spare", d: "Insert overhauled spare pallet; check wheels, grate bars, seals." },
      { t: "Restore", d: "Remove blocks and locks, run strand slowly, check alignment." },
      { t: "Overhaul", d: "Send removed pallet to workshop; record pallet number history." }
    ]},
  { title: "Main exhaust fan inspection (planned stop)", area: "Sinter strand", type: "Maintenance", ppe: ["Helmet", "Harness for impeller entry", "CO monitor"], permit: "Electrical isolation + confined space permit",
    steps: [
      { t: "Isolate", d: "Stop fan, rack out motor breaker, close dampers, LOTO." },
      { t: "Gas test", d: "Ventilate and test the fan casing and duct for CO and O2 before entry." },
      { t: "Inspect impeller", d: "Check blade wear, dust build-up and cracks; clean deposits." },
      { t: "Bearings and coupling", d: "Check bearing clearances, oil, coupling alignment." },
      { t: "Box up and test", d: "Close the casing, remove locks, run and record vibration." }
    ]},
  { title: "Sinter shift operating routine", area: "Sinter strand", type: "Operation", ppe: ["Helmet", "CO monitor", "Dust mask"], permit: "Shift handover signed",
    steps: [
      { t: "Handover", d: "Check log: chemistry trend, BTP, equipment faults, bin stock." },
      { t: "Field round", d: "Bins, drums, ignition flame, pallets, cooler, screens." },
      { t: "Hourly control", d: "Moisture, ignition temperature, suction, BTP, speed." },
      { t: "Chemistry correction", d: "Apply lab results to feeder ratios." },
      { t: "Quality check", d: "Review TI, size, return fines; inform BF." },
      { t: "Close", d: "Record production, fuel, stoppages and hand over." }
    ]}
];
window.OM_KPI.sinter = { head: ["Plant KPI", "Typical good value", "Main levers"], rows: [
  ["Productivity", "1.3-1.6 t/m²/h", "Permeability, bed height, leakage"],
  ["Machine availability", "Above 95%", "Pallet and seal maintenance"],
  ["Solid fuel rate", "45-55 kg/t", "Bed height, coke size, heat recovery"],
  ["Sinter TI / RDI", "70-75+ / below 28-30", "Fuel, basicity, Al2O3"],
  ["Return fines", "Below 25-30%", "Sinter strength"],
  ["Power consumption", "30-40 kWh/t", "Air leakage, fan efficiency"]
]};
