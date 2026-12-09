// Operation & Maintenance knowledge: pellet plant and blast furnace.
window.OM = window.OM || {};
window.OM_NEW = window.OM_NEW || {};
window.OM_PROCS = window.OM_PROCS || {};
window.OM_KPI = window.OM_KPI || {};

window.OM.pellet = {
  grind: {
    ops: ["Hold mill feed rate steady; watch mill amps and sound (ear / acoustic sensor).", "Test product Blaine and -45 µm every 2 hours; adjust classifier speed or feed.", "Check dryer outlet moisture and burner (dry route).", "Watch bag filter differential pressure and mill outlet temperature."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Ball mill grinding media", "Ball make-up to keep power draw", "Daily / weekly"], ["Mill liners", "Wear measurement; replace in planned stop", "Monthly check"], ["Trunnion bearings", "Oil pressure, temperature, lubrication", "Every shift"], ["Girth gear", "Spray lubrication, tooth contact check", "Daily / quarterly"], ["Bag filter", "Bags, pulse valves, hopper", "Weekly"], ["Rotary dryer", "Tyres, rollers, burner", "Weekly"]] },
    fails: [["Mill over-load / choking", "Feed too high, wet feed", "Cut feed, check moisture"], ["High trunnion bearing temperature", "Oil failure", "Check lube system, stop if alarm"], ["Liner bolt leakage", "Loose / broken bolts", "Retighten, replace at stop"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Blaine", "1,600-2,000 cm²/g", "Ball charge, classifier"], ["Grinding power", "About 20-30 kWh/t", "Ball size mix, feed size"], ["Mill availability", "Above 95%", "Liner and lube maintenance"]] },
    tips: ["Steady fineness gives steady balling; balling problems often start in grinding."]
  },
  balling: {
    ops: ["Sample green balls every hour: size, moisture, drop number, strength.", "Adjust water, feed and disc speed in small steps.", "Check bentonite dosing rate against target.", "Watch recirculating load (undersize/oversize)."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Balling disc", "Bottom liner and build-up, scrapers", "Weekly scraper / monthly liner"], ["Disc gearbox", "Oil level and temperature", "Daily"], ["Roller screen", "Roll gap, roll coating, drives", "Weekly"], ["Mixer", "Paddles / ploughs wear", "Monthly"]] },
    fails: [["Oversize balls", "Excess water", "Reduce water"], ["Weak balls", "Low bentonite, coarse feed", "Check dosing and Blaine"], ["Roller screen gaps wide", "Roll wear", "Reset or replace rolls"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Green balls 9-16 mm", "Above 85-90%", "Water, disc settings, roller screen"], ["Drop number", "Above 4-5", "Bentonite, moisture"], ["Bentonite consumption", "As low as allowed by strength", "Fine grinding, good mixing"]] },
    tips: ["Bentonite adds SiO2: use the minimum that gives the needed green strength."]
  },
  grate: {
    ops: ["Keep bed depth and grate speed matched to feed.", "Watch zone temperatures and pressures (UDD, DDD, TPH, PH).", "Check preheated pellet strength each shift."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Grate plates and side plates", "Replace broken plates", "Planned stop"], ["Grate chain and sprockets", "Wear, lubrication", "Weekly"], ["Process fans", "Vibration, impeller", "Daily"], ["Hood refractory", "Inspection", "Planned stop"]] },
    fails: [["Spalling / bursting", "Too fast drying", "Lower UDD temperature, adjust flow"], ["Grate plate failure", "Overheating", "Check PH gas temperature, replace plates"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Preheated pellet strength", "Above 50 kg/pellet", "PH temperature, residence time"], ["Grate availability", "Above 95%", "Plate and chain maintenance"]] },
    tips: ["Dry slowly, preheat thoroughly: a strong preheated pellet survives the kiln."]
  },
  kiln: {
    ops: ["Keep burning zone at 1,250-1,320 °C with a stable flame shape.", "Watch shell scanner for hot spots and ring growth.", "Check back-end temperature and outlet O2.", "Watch kiln drive amps (ring or load change)."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Tyres and support rollers", "Alignment, creep, lubrication, hot alignment survey", "Daily check / yearly survey"], ["Thrust rollers", "Kiln float, hydraulics", "Daily"], ["Girth gear and pinion", "Lubrication, alignment", "Daily / quarterly"], ["Inlet and outlet seals", "Wear, gaps", "Weekly"], ["Refractory", "Thickness by scanner trend, relining", "Continuous / shutdown"], ["Burner", "Tip, axial/radial air", "Weekly"]] },
    fails: [["Hot spot on shell", "Refractory loss", "Lower temperature in zone, plan relining"], ["Accretion ring", "High temperature, fines, coal ash", "Reduce fines, control temperature, remove at stop"], ["Tyre creep abnormal", "Wear, temperature", "Adjust shims, lubricate"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Fired pellet CCS", "Above 220-250 kg", "Burning temperature, time"], ["Kiln availability", "Above 95%", "Accretion control, refractory life"], ["Heat consumption", "Plant specific (magnetite needs less)", "Heat recovery from cooler"]] },
    tips: ["Never stop a hot kiln from turning.", "Low fines entering the kiln is the best defence against accretion."]
  },
  pcooler: {
    ops: ["Check pellet discharge temperature below 100-120 °C.", "Check cooler speed, bed depth and fan pressure.", "Check product size and CCS every shift."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Cooler trolleys / pallets", "Wheels, plates, seals", "Weekly"], ["Cooling fans", "Vibration, impeller", "Daily"], ["Discharge and conveyors", "Chutes, belts", "Weekly"]] },
    fails: [["Hot pellets on belt", "Low air, fast cooler", "Check fans, slow cooler"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Product temperature", "Below 100-120 °C", "Air flow, bed depth"], ["Fines -5 mm", "Below 3-5%", "Strong pellets, gentle handling"]] },
    tips: ["Hot air from the cooler is free energy for the kiln and grate."]
  }
};
window.OM_NEW.pellet = [{
  id: "fuel", name: "Coal grinding & firing system", focus: "kiln",
  purpose: "Many grate-kiln plants fire pulverised coal. The coal mill, bag filter, bins and burner line form a dust explosion hazard and need strict inerting, temperature and CO control.",
  table: { head: ["Parameter", "Typical limit", "Why"], rows: [["Mill outlet temperature", "Below 70-80 °C", "Ignition risk"], ["O2 in mill system (inerted)", "Below about 12%", "Prevent explosion"], ["CO in coal bin / bag filter", "Alarm on rise", "Early fire warning"], ["Pulverised coal fineness", "About 80-90% below 90 µm", "Combustion"]] },
  ops: ["Check outlet temperature, O2 and CO each hour.", "Watch bin levels; never leave coal idle in a hot bin.", "Inert with N2 / CO2 on CO rise as per SOP."],
  maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Coal mill", "Rollers / table or balls, classifier", "Monthly"], ["Explosion vents", "Inspection", "Quarterly"], ["Bag filter", "Bags, earthing", "Monthly"], ["Rotary feeders", "Wear, seals", "Weekly"]] },
  kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Coal fineness", "Plant target", "Classifier setting"], ["Fire / explosion incidents", "Zero", "Inerting, housekeeping"]] },
  hazards: ["Coal dust explosion", "Fire in bins and filter", "CO"],
  controls: ["Inerting system", "Explosion vents", "No dust accumulation", "Earthing and bonding"],
  tips: ["Housekeeping: a thin layer of coal dust on beams is enough for a secondary explosion."]
}];
window.OM_PROCS.pellet = [
  { title: "Ball mill liner change", area: "Grinding", type: "Maintenance", ppe: ["Helmet", "Gloves", "Ear protection", "Dust mask"], permit: "Mechanical + electrical isolation, confined space permit, crane permit",
    steps: [
      { t: "Run out and stop", d: "Grind out the mill, stop, LOTO main motor and inching drive." },
      { t: "Lock the mill", d: "Inch to the right position and apply the mill lock / turning gear brake.", w: "A mill can rotate by itself due to unbalanced charge: lock it." },
      { t: "Remove balls if needed", d: "Discharge balls through the manhole as per plan." },
      { t: "Ventilate and test", d: "Ventilate, check O2 and dust before entry; standby person outside." },
      { t: "Change liners", d: "Remove liner bolts, use liner handler to remove and fit liners; new bolts and seals." },
      { t: "Box up", d: "Clear tools and people, close manhole, recharge balls." },
      { t: "Test run", d: "Remove locks, run empty briefly, check bolt leaks, then feed." }
    ]},
  { title: "Kiln tyre & support roller check", area: "Rotary kiln", type: "Maintenance", ppe: ["Heat gloves", "Helmet", "Infrared thermometer"], permit: "Operation only (kiln running): stay outside guards",
    steps: [
      { t: "Measure temperatures", d: "Take tyre, roller bearing and shell temperatures with IR gun." },
      { t: "Check creep", d: "Measure tyre creep per revolution (chalk mark method)." },
      { t: "Check contact", d: "Look for full-width contact and no edge loading." },
      { t: "Lubricate", d: "Apply roller / tyre lubricant (graphite block or spray) as per chart." },
      { t: "Report", d: "Record readings; raise a work order for alignment if trends change." }
    ]},
  { title: "Pellet plant shift operating routine", area: "Rotary kiln", type: "Operation", ppe: ["Helmet", "CO monitor", "Heat PPE"], permit: "Shift handover signed",
    steps: [
      { t: "Handover", d: "Read the log: Blaine, ball size, kiln temperatures, shell hot spots, equipment issues." },
      { t: "Field round", d: "Mill, discs, roller screen, grate, kiln drive and tyres, cooler, coal system." },
      { t: "Hourly control", d: "Ball size and moisture, zone temperatures, burning zone, O2." },
      { t: "Quality", d: "CCS, size, tumbler: compare with target." },
      { t: "Close", d: "Record production, fuel, bentonite, stoppages; hand over." }
    ]}
];
window.OM_KPI.pellet = { head: ["Plant KPI", "Typical good value", "Main levers"], rows: [
  ["Plant availability", "Above 92-95%", "Kiln, grate and mill maintenance"],
  ["Fired pellet CCS", "Above 220-250 kg", "Burning, preheat"],
  ["Size 9-16 mm", "Above 90%", "Balling control"],
  ["Bentonite", "0.5-1.0%", "Grinding fineness"],
  ["Grinding power", "20-30 kWh/t", "Media and feed"],
  ["Fines -5 mm at dispatch", "Below 3-5%", "Strength, handling"]
]};

window.OM.bf = {
  stockhouse: {
    ops: ["Check bin inventory each hour; plan raw material calls.", "Watch screens for holes and overloading.", "Zero-check weigh hoppers each shift.", "Verify the charging matrix and coke moisture correction."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Vibrating screens", "Deck panels, springs, motors", "Weekly"], ["Vibro-feeders", "Liners, springs, amplitude", "Weekly"], ["Weigh hoppers", "Load cell calibration", "Monthly"], ["Gates and cylinders", "Leaks, limit switches", "Weekly"], ["Main charging conveyor", "Belt, joints, idlers, pull cords", "Daily patrol"]] },
    fails: [["High fines to furnace", "Torn screen deck", "Replace decks"], ["Weighing error", "Build-up, load cell", "Clean, recalibrate"], ["Conveyor belt damage", "Sharp material, misalignment", "Belt repair, tracking"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Fines <5 mm charged", "Below 3-5%", "Screen maintenance, screening time"], ["Charging availability", "Above 99%", "Spare decks, belt monitoring"]] },
    tips: ["Each 1% extra fines in the burden harms permeability: screen well."]
  },
  top: {
    ops: ["Keep stockline at target; never run a low stockline.", "Follow the charging pattern (ring angles, coke/ore distribution).", "Watch top gas temperatures across the radius and top pressure.", "Check gearbox cooling and seal valve status."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Seal valves", "Seal condition, leak check", "Weekly / planned stop"], ["Rotating chute", "Liner wear inspection", "Planned stop"], ["Chute gearbox", "Cooling water/N2, oil, temperature", "Every shift"], ["Equalising and relief valves", "Function, seats", "Weekly"], ["Stock rods / radar", "Calibration", "Monthly"], ["Top hydraulics", "Oil, filters, leaks", "Weekly"]] },
    fails: [["Seal valve leakage", "Seal damage, abrasion", "Replace seal at stop"], ["Gearbox overheating", "Cooling failure", "Restore cooling, reduce temperature"], ["Wrong distribution", "Chute wear, angle error", "Inspect chute, recalibrate"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Top equipment availability", "Above 99%", "Planned seal and chute changes"], ["Gas utilisation ηCO", "45-50%", "Correct charging pattern"]] },
    tips: ["The charging pattern is the cheapest productivity lever: centre gas flow, stable wall."]
  },
  stoves: {
    ops: ["Follow cycle times; change stoves on time.", "Keep dome temperature below limit, waste gas below 350-400 °C.", "Tune combustion (low excess O2 in waste gas).", "Keep hot blast temperature at target with minimum mixing."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Hot blast valve", "Water cooling flow, seat, packing", "Daily / planned change"], ["Burner and gas valves", "Leak test, operation", "Weekly"], ["Checker / grid", "Pressure drop trend", "Monthly"], ["Combustion air fan", "Vibration, bearings", "Daily"], ["Dome thermocouples", "Check and replace", "Monthly"]] },
    fails: [["Low HBT", "Short gas period, poor combustion, checker choking", "Tune combustion, extend on-gas"], ["Valve water leak", "Cooling failure", "Isolate stove, repair"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Hot blast temperature", "1,150-1,250 °C", "Combustion tuning, enrichment"], ["Stove efficiency", "Above 80%", "Air-fuel ratio, waste heat recovery"]] },
    tips: ["Each +100 °C of blast temperature saves roughly 15-20 kg/tHM of coke (rule of thumb)."]
  },
  tuyere: {
    ops: ["Look through every peep sight each hour; report dark or leaking tuyeres.", "Check cooling water flow and ΔT for each tuyere.", "Check PCI distribution and lance position.", "Watch blast volume, pressure and O2 enrichment trends."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Tuyere cooling circuit", "Flow, ΔT, leak test", "Every shift"], ["Blowpipes / tuyere stocks", "Refractory, bellows, skin temperature", "Daily"], ["PCI lances", "Wear, position", "Weekly"], ["Peep sights", "Glass cleaning", "Daily"]] },
    fails: [["Tuyere burnt", "Liquid iron contact, poor cooling", "Change tuyere, check hearth condition"], ["Blowpipe hot spot", "Refractory failure", "Cool externally, change at stop"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Tuyere failures", "Below 1-2 per month", "Water quality, stable furnace"], ["PCI rate", "180-270 kg/tHM", "Coal quality, O2, distribution"]] },
    tips: ["Even blast and coal distribution around the tuyeres gives a symmetric furnace."]
  },
  body: {
    ops: ["Watch stave / plate temperatures and heat loads by zone.", "Watch burden descent and shaft pressure differences.", "Check cooling water flow, pressure, quality and make-up."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Cooling water pumps", "Standby test, vibration", "Weekly"], ["Cooling towers / heat exchangers", "Fouling, fans", "Monthly"], ["Strainers", "Cleaning", "Daily / weekly"], ["Shell", "Hot spot survey, grouting", "Monthly / as needed"], ["Thermocouples", "Check", "Monthly"]] },
    fails: [["Water leak into furnace", "Stave / cooler failure", "Leak test, isolate element"], ["Shell hot spot", "Refractory loss", "External cooling, grouting"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Cooling water leaks", "Zero", "Water quality, leak detection"], ["Heat load stability", "Steady", "Stable gas flow"]] },
    tips: ["Water quality (hardness, chlorides) decides cooling element life."]
  },
  casthouse: {
    ops: ["Follow the cast plan (number of casts, alternate tapholes).", "Watch taphole length and clay consumption every cast.", "Take HM samples and temperature; watch slag fluidity.", "Keep runners clean and dry between casts."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Mud gun", "Nozzle, hydraulic cylinders, clay piston, hoses", "Every cast check / weekly service"], ["Drilling machine", "Bit and rod, hammer, carriage", "Every cast / weekly"], ["Main trough", "Wear measurement, repair or reline", "Per trough campaign"], ["Runners and skimmer", "Repair castable", "Daily / weekly"], ["Cast house extraction", "Fans, ducts, filters", "Weekly"], ["Cast house crane", "Statutory checks, ropes, brakes", "Daily / as per rule"]] },
    fails: [["Short taphole", "Poor clay, early plugging", "Better clay, full mud gun stroke"], ["Taphole blow-out", "Wet clay, weak hole", "Check clay storage"], ["Trough breakout", "Overworn lining", "Measure wear, reline in time"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Taphole length", "Plant target ± 0.2 m", "Clay quality, mud gun"], ["Dry hearth / casting index", "Close to 1", "Cast frequency, taphole size"], ["Trough campaign life", "Plant specific (kt HM)", "Castable quality, repair"]] },
    tips: ["A dry hearth keeps blast pressure stable and lets the furnace accept more blast."]
  },
  gcp: {
    ops: ["Control top pressure with septum valve / TRT.", "Watch scrubber water flow, pressure and pH.", "Discharge dust catcher on schedule.", "Check clean gas dust content."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Dust catcher valve", "Operation, seat", "Weekly"], ["Venturi / scrubber", "Nozzles, throat", "Planned stop"], ["Demister", "Cleaning", "Monthly"], ["Pumps", "Seals, vibration", "Weekly"], ["TRT", "Blades, bearings, governor", "Daily / shutdown"]] },
    fails: [["High dust in clean gas", "Low water, nozzle choking", "Restore flow, clean nozzles"], ["Top pressure swings", "Septum / TRT control", "Tune control"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Clean gas dust", "Below 5-10 mg/Nm³", "Scrubber maintenance"], ["TRT power", "About 25-40 kWh/tHM", "High top pressure, availability"]] },
    tips: ["Higher top pressure slows gas, cuts dust losses and raises output."]
  },
  sgp: {
    ops: ["Check granulation water pressure and flow before each cast.", "Watch slag temperature and flow.", "Check drum filter or dewatering and conveyors."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Blowing box nozzles", "Wear, choking", "Weekly"], ["Granulation pumps", "Vibration, seals", "Daily"], ["Drum filter / dewatering", "Screen, drive", "Weekly"], ["Cooling tower", "Fans, fill", "Monthly"]] },
    fails: [["Water failure", "Pump trip", "Divert slag to pit"], ["Wet product", "Filter screen blinded", "Clean screen"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Glass content", "Above 90%", "Water ratio, temperature"], ["Product moisture", "Below 10-15%", "Dewatering"]] },
    tips: ["Good granulated slag is sold to cement: it is revenue, not waste."]
  }
};
window.OM_NEW.bf = [
  { id: "pci", name: "PCI plant", focus: "tuyere",
    purpose: "Pulverised coal injection replaces part of the coke. Coal is dried and ground, collected in a bag filter, held in pressurised injection vessels and blown through lances into each tuyere.",
    table: { head: ["Parameter", "Typical value", "Why"], rows: [["Mill outlet temperature", "About 80-90 °C (plant limit)", "Drying vs fire risk"], ["O2 in mill system", "Below about 12% (inerted)", "Explosion prevention"], ["Coal fineness", "About 80% below 75-90 µm", "Burnout in raceway"], ["Injection rate", "180-270 kg/tHM", "Coke replacement"], ["Coal moisture", "Below about 1-2%", "Flow and burnout"]] },
    ops: ["Hourly: mill temperature, O2, CO in bag filter and bins.", "Check injection rate and distribution to each tuyere.", "Watch vessel pressure and conveying gas."],
    maint: { head: ["Equipment", "Preventive task", "Frequency"], rows: [["Coal mill", "Rollers, table, classifier", "Monthly"], ["Bag filter", "Bags, pulse valves", "Weekly"], ["Injection vessels", "Valves, pressure tests", "Weekly / statutory"], ["Lances and hoses", "Wear, blockage", "Weekly"]] },
    fails: [["Lance blockage", "Wet coal, low velocity", "Purge, check moisture"], ["CO rise in bin", "Smouldering coal", "Inert with N2, empty bin"]],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["PCI rate", "180-270 kg/tHM", "O2 enrichment, HBT, coal quality"], ["Replacement ratio", "About 0.8-0.9 kg coke/kg coal", "Fine grinding, good burnout"]] },
    hazards: ["Coal dust explosion", "Fire in bins", "High-pressure vessels", "N2 asphyxiation"],
    controls: ["Inerting with N2", "CO and O2 monitoring", "Explosion vents", "Pressure vessel testing"],
    tips: ["Never stop blast with PCI running: PCI and O2 stop first."] },
  { id: "control", name: "Furnace process control & burden", focus: "body",
    purpose: "The shift engineer keeps the furnace thermally stable and permeable. Thermal state is read from HM temperature and Si; permeability from blast pressure, shaft pressure drop and burden descent; gas use from ηCO and top temperature.",
    table: { head: ["Signal", "Means", "Typical action"], rows: [["HM Si rising, temp high", "Furnace getting hot", "Cut fuel slightly (PCI/coke), raise blast"], ["HM Si falling, temp low", "Furnace cooling", "Raise fuel, HBT, reduce blast or O2"], ["Blast pressure rising, descent irregular", "Permeability loss / hanging", "Reduce blast, check burden fines, correct distribution"], ["ηCO falling", "Poor gas use / channelling", "Adjust charging pattern"], ["Slag basicity off target", "Burden chemistry", "Correct flux / sinter basicity"]] },
    ops: ["Every hour: blast, pressure, descent, top temperatures, ηCO.", "Every cast: HM temperature, Si, S; slag analysis.", "Every shift: burden calculation update, raw material quality review.", "Coordinate with sinter, coke and stock house on quality and stock."],
    kpi: { head: ["KPI", "Target", "How to improve"], rows: [["Productivity", "3-5 t/m³ WV/day", "Burden quality, O2, HBT, top pressure"], ["Fuel rate", "About 500-530 kg/tHM", "Gas use, HBT, burden quality"], ["Coke rate (with PCI)", "About 280-350 kg/tHM", "PCI rate, CSR"], ["Slag rate", "250-350 kg/tHM", "Higher Fe burden, low ash coke"], ["HM Si variation", "Low (±0.1%)", "Stable burden and fuel"]] },
    hazards: ["CO during field checks", "Molten metal sampling"],
    controls: ["Personal CO monitor", "Aluminised PPE for sampling"],
    tips: ["Stability beats peak output: small, early corrections.", "Good sinter and coke quality are the foundation of BF productivity."] }
];
window.OM_PROCS.bf = [
  { title: "Main trough repair / relining", area: "Cast house", type: "Maintenance", ppe: ["Aluminised PPE", "Dust mask", "Gloves"], permit: "Cast house work permit; trough isolated from casting",
    steps: [
      { t: "Plan", d: "Measure trough wear; plan repair between casts or reline on the scheduled stop." },
      { t: "Drain and cool", d: "Drain residual iron, let lining cool to safe level, remove skull." },
      { t: "Break out", d: "Remove damaged castable with breaker; keep the safety lining intact." },
      { t: "Place former", d: "Fit the steel former; check dimensions and skimmer position." },
      { t: "Cast", d: "Mix castable exactly per maker (water %), vibrate, fill without breaks." },
      { t: "Dry", d: "Cure and dry with burners per the heat-up curve.", w: "Undried castable + molten iron = steam explosion." },
      { t: "Hand over", d: "Inspect and hand back to operation; record trough campaign start." }
    ]},
  { title: "Mud gun preventive maintenance", area: "Cast house", type: "Maintenance", ppe: ["Heat PPE", "Gloves", "Goggles"], permit: "Mechanical permit + hydraulic isolation; other taphole in use",
    steps: [
      { t: "Isolate", d: "Swing gun to parking, isolate hydraulic power, release stored pressure." },
      { t: "Nozzle", d: "Check and replace nozzle; clean clay from barrel mouth." },
      { t: "Cylinders and hoses", d: "Check for leaks, hose damage, mounting bolts." },
      { t: "Clay piston", d: "Check piston seal and stroke; clean barrel." },
      { t: "Test", d: "Restore power, test swing, clamp and full piston stroke." }
    ]},
  { title: "BF shift operating routine", area: "Cast house", type: "Operation", ppe: ["Aluminised PPE for cast house", "CO monitor"], permit: "Shift handover signed",
    steps: [
      { t: "Handover", d: "Thermal state, permeability, cast status, tuyere condition, equipment faults." },
      { t: "Field round", d: "Stock house, top, stoves, tuyere platform (peep sights), cast house, GCP, SGP." },
      { t: "Hourly control", d: "Blast parameters, descent, top temperatures, ηCO, cooling water." },
      { t: "Cast control", d: "Taphole length, HM temp, Si, slag; adjust fuel if needed." },
      { t: "Coordination", d: "Sinter, coke, pellet stocks and quality; SMS ladle plan." },
      { t: "Close", d: "Production, fuel rate, delays; hand over in writing." }
    ]}
];
window.OM_KPI.bf = { head: ["Plant KPI", "Typical good value", "Main levers"], rows: [
  ["Productivity", "3-5 t/m³ WV/day", "Burden quality, O2, HBT, top pressure"],
  ["Fuel rate", "500-530 kg/tHM", "Gas utilisation, HBT, burden"],
  ["Coke rate / PCI", "280-350 / 180-270 kg/tHM", "Coke CSR, PCI system"],
  ["Hot blast temperature", "1,150-1,250 °C", "Stove operation"],
  ["Slag rate", "250-350 kg/tHM", "Fe in burden, coke ash"],
  ["Availability", "Above 98%", "Planned maintenance, no unplanned stops"],
  ["HM quality", "Si 0.3-0.6%, S below 0.04%", "Thermal stability, slag basicity"]
]};
