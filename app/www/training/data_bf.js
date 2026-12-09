// Part E - Blast furnace
window.PLANTS = window.PLANTS || [];
window.PLANTS.push({
  id: "bf",
  name: "Blast Furnace",
  short: "Blast Furnace",
  color: "#ef6c00",
  scene: "bf",
  intro: "The blast furnace is a counter-current shaft reactor. Burden (sinter, pellets, lump ore, coke, flux) is charged at the top and descends. Hot blast at 1,000-1,250 °C enters through tuyeres, burns coke and injected coal to CO, and the rising gas reduces iron oxide to iron. Hot metal at 1,450-1,520 °C and slag are tapped from the hearth.",
  flow: ["Stock house", "Skip / conveyor", "Furnace top", "Stack-belly-bosh", "Tuyeres (hot blast + PCI + O2)", "Hearth", "Cast house", "Hot metal to SMS", "Slag to SGP", "Top gas to GCP"],
  quality: { head: ["Indicator", "Normal", "Abnormal sign"], rows: [
    ["Burden descent", "Smooth, steady", "Hanging or slip"], ["Top gas temperature", "100-250 °C", "Very high = channelling"], ["Gas utilisation ηCO", "45-50%", "Falling = poor utilisation"], ["Hot metal Si", "0.3-0.6%", "High = hot; low = chilling"], ["Hot metal temperature", "1,450-1,520 °C", "Falling = cold furnace"], ["Slag basicity", "1.0-1.2", "Affects S removal and fluidity"]
  ]},
  areas: [
    {
      id: "stockhouse", name: "Stock house & charging", focus: "stockhouse",
      purpose: "Screen, weigh and deliver each burden material in the right sequence and quantity.",
      equipment: ["Storage bins", "Vibro-feeders", "Vibrating screens", "Weigh hoppers", "Skip car or main charging conveyor", "Fines conveyors"],
      table: { head: ["Control", "Typical target"], rows: [["Coke screening", "Remove below 25 mm"], ["Sinter / ore screening", "Remove below 5 mm"], ["Weighing accuracy", "±0.5%"], ["Coke moisture correction", "Automatic"]] },
      hazards: ["Bin entry (bridging)", "Screen and feeder vibration", "Conveyor nip points", "Dust", "Skip / conveyor movement"]
    },
    {
      id: "top", name: "Furnace top (bell-less)", focus: "top",
      purpose: "Distribute burden in rings across the throat to control gas flow.",
      equipment: ["Receiving hopper", "Upper and lower seal valves", "Material gate", "Rotating chute", "Stock rods / radar", "Equalising and relief valves", "Bleeders"],
      list: ["1. Material arrives in the receiving hopper.", "2. Upper seal opens, material enters top bunker, upper seal closes.", "3. Bunker pressurised (semi-clean gas, then N2) to top pressure.", "4. Lower seal opens, material gate opens to set position.", "5. Rotating chute distributes in rings at set angles.", "6. Gate and lower seal close; bunker depressurised."],
      hazards: ["CO at top platform (often >100 ppm near valves)", "Work at great height", "N2 asphyxiation", "High-pressure hot gas"],
      controls: ["SCBA-equipped, permit-holding teams only on top valves", "Continuous CO monitoring", "Buddy system"]
    },
    {
      id: "stoves", name: "Hot blast stoves", focus: "stoves",
      purpose: "Heat cold blast to 1,000-1,250 °C by storing heat in checker bricks. Each stove switches between on-gas (heating) and on-blast.",
      table: { head: ["Parameter", "Typical value"], rows: [["Dome temperature", "1,250-1,400 °C (below refractory limit)"], ["Waste gas temperature", "Below 350-400 °C"], ["Hot blast temperature", "1,000-1,250 °C"], ["On-gas period", "60-120 min"], ["On-blast period", "45-60 min"]] },
      hazards: ["Gas explosion if gas enters stove without flame", "Valve cooling water failure", "Hot blast main breakout", "CO at burners and valves"],
      controls: ["Never relight a burner without purging", "Valve interlocks for changeover sequence", "Dome and waste gas temperature limits"]
    },
    {
      id: "tuyere", name: "Tuyere platform & PCI", focus: "tuyere",
      purpose: "Deliver hot blast, coal and oxygen evenly into the furnace through 20-40 water-cooled copper tuyeres.",
      table: { head: ["Parameter", "Typical value", "Tells you"], rows: [["Blast pressure", "2.5-4.5 kg/cm²", "Rising = poor permeability / hanging"], ["O2 enrichment", "2-6%", "Flame temperature, productivity"], ["PCI rate", "180-270 kg/tHM", "Coke replacement"], ["RAFT", "2,050-2,300 °C", "Low = cold; high = hanging risk"], ["Cooling water ΔT", "Plant limits", "Rise or loss = burnt tuyere"]] },
      note: "Peep sight: bright and active = normal; dark = cold, scaffold or slag; flickering lumps = PCI lance issue; vapour or dark patch = leaking tuyere.",
      hazards: ["CO and hot gas back-flow when off blast", "Molten slag from tuyere", "Burns", "Heavy lifting", "Steam from water leaks"]
    },
    {
      id: "body", name: "Furnace body & cooling", focus: "body",
      purpose: "Staves or plate coolers with soft/DM water protect shaft, belly, bosh and hearth. Monitor stave temperatures, heat loads, hearth thermocouples, water flow and ΔT, and top gas H2 for leaks.",
      note: "A sudden rise in hearth or bottom temperature warns of hearth wear. Inform the section head at once.",
      hazards: ["Water leaks into furnace", "Hot gas leaks from shell", "Breakout risk at worn hearth"]
    },
    {
      id: "casthouse", name: "Cast house", focus: "casthouse",
      purpose: "Drain hot metal and slag from the hearth safely and on time.",
      equipment: ["Taphole", "Mud gun", "Drilling machine", "Main trough and skimmer", "Iron and slag runners", "Tilting runner", "Ladles (torpedo / open-top)", "Cast house extraction", "Cast house crane"],
      table: { head: ["Tapping parameter", "Typical target"], rows: [["Taphole length", "2.5-3.5 m"], ["Casting rate", "4-7 t/min"], ["Cast duration", "90-150 min"], ["HM temperature", "1,450-1,520 °C"], ["Dry cast", "No liquid left after plugging"]] },
      hazards: ["Molten metal splash / breakout", "Water contact with metal (explosion)", "Taphole blow-out", "CO and fume", "Runner overflow", "Overhead crane", "Slips on hot floor"],
      controls: ["Aluminised PPE, dry runners, no-go zones", "No water hoses near runners", "Remote / shielded mud gun and drill controls", "Watch runner level", "Marked walkways"]
    },
    {
      id: "gcp", name: "Gas cleaning plant", focus: "gcp",
      purpose: "Clean top gas from 10-20 g/Nm³ dust to below 5-10 mg/Nm³ for fuel use. BF gas is about 20-25% CO.",
      table: { head: ["Unit", "Function"], rows: [["Dust catcher", "Coarse dust by gravity"], ["Scrubber + venturi / bag filter", "Fine dust removal"], ["Septum valve / TRT", "Top pressure control; TRT makes power"], ["Demister", "Removes water droplets"], ["Seal pots / water seals", "Isolate and drain"]] },
      hazards: ["Very high CO", "Explosion if air enters during shutdown", "Water seal loss", "Dust catcher entry"]
    },
    {
      id: "sgp", name: "Slag granulation & ladles", focus: "sgp",
      purpose: "A high-pressure water jet granulates molten slag into glassy granules for cement. Ladles carry hot metal to SMS or pig casting.",
      list: ["Watch SGP water pressure and flow; divert slag to emergency pit if water fails.", "Never let molten slag enter an empty or low-water tank.", "Check ladle lining, number, dryness, loco and wagon brakes.", "Nobody between moving wagons; signal person controls movement."],
      hazards: ["Steam explosion", "Molten slag splash", "Rail movement"]
    }
  ],
  procedures: [
    {
      title: "Tapping (casting) the blast furnace", area: "Cast house",
      ppe: ["Aluminised suit", "Face shield with filter", "Leather gloves", "Gaiters", "CO monitor"],
      permit: "Cast house checklist signed",
      steps: [
        { t: "Prepare runners", d: "Check trough, runners and skimmer are dry, repaired and clear. Keep rice husk or covering compound ready.", w: "Any damp patch can cause a steam explosion." },
        { t: "Position ladles", d: "Correct ladle numbers in position, ladles empty, dry and preheated. Signal person ready." },
        { t: "Check mud gun & drill", d: "Mud gun filled and ready; drill bit correct size (45-65 mm)." },
        { t: "Clear line of fire", d: "Clear everyone from the taphole line and below runners." },
        { t: "Drill taphole", d: "Drill to set length. Oxygen lancing only if needed and as per SOP." },
        { t: "Monitor the cast", d: "Watch metal flow, taphole condition and slag. Switch the tilting runner as each ladle fills." },
        { t: "Plug", d: "When the furnace blows (gas and spray), plug with the mud gun and hold for the set time.", w: "Stand behind the shield during plugging." },
        { t: "Record", d: "Record cast time, tonnage, temperature, sample results and taphole length." }
      ]
    },
    {
      title: "Tuyere change", area: "Tuyere platform",
      ppe: ["Aluminised PPE", "CO monitor", "SCBA ready"],
      permit: "Shift in-charge permission + furnace off blast / reduced as per SOP",
      steps: [
        { t: "Decide & prepare", d: "Shift in-charge decides; tuyere change machine, new tuyere and gaskets ready." },
        { t: "Blast off", d: "Reduce or take blast off as per SOP. Confirm furnace under control.", w: "Gas can flow back out of tuyeres when off blast." },
        { t: "Isolate injection", d: "Isolate PCI and O2 to that tuyere; isolate and drain cooling water." },
        { t: "Remove blowpipe", d: "Remove the blowpipe (tuyere stock) with machine or crane." },
        { t: "Extract tuyere", d: "Pull the damaged tuyere, clean the seat, inspect the cooler." },
        { t: "Fit new tuyere", d: "Insert new tuyere, connect water, check flow and leak test." },
        { t: "Restore", d: "Refit blowpipe, reconnect PCI, restore blast slowly, confirm bright flame at peep sight." }
      ]
    },
    {
      title: "Stove changeover: gas to blast", area: "Hot blast stoves",
      ppe: ["CO monitor", "Helmet", "Gloves"],
      permit: "Stove operator, interlocks healthy",
      steps: [
        { t: "Gas off", d: "Close the BF gas valve, then the combustion air valve.", w: "Gas valve always closes first." },
        { t: "Chimney valves", d: "Close the chimney (waste gas) valves." },
        { t: "Pressurise", d: "Open the cold blast filling valve slowly until stove pressure equals blast pressure." },
        { t: "Open blast valves", d: "Open the cold blast valve and the hot blast valve." },
        { t: "Finish", d: "Close the filling valve; check hot blast temperature and mixer valve." }
      ]
    },
    {
      title: "Stove changeover: blast to gas", area: "Hot blast stoves",
      ppe: ["CO monitor", "Helmet", "Gloves"],
      permit: "Stove operator, interlocks healthy",
      steps: [
        { t: "Close blast", d: "Close the hot blast valve, then the cold blast valve." },
        { t: "Depressurise", d: "Open the blow-off (relief) valve slowly to release stove pressure." },
        { t: "Open chimney", d: "Open chimney valves once pressure is down." },
        { t: "Air first", d: "Open the combustion air valve and start air." },
        { t: "Gas & light", d: "Open the burner gas valve and confirm ignition and stable combustion.", w: "No ignition = close gas, purge, then retry." }
      ]
    }
  ],
  emergencies: [
    ["Hanging", "Reduce blast volume, follow slip/hanging SOP, inform shift in-charge"],
    ["Slip", "Clear top area, check top equipment, adjust charging"],
    ["Chilled hearth", "Raise fuel rate, raise blast temperature, adjust PCI/O2, frequent casts"],
    ["Tuyere burnt / water leak", "Reduce water to that tuyere, plan change at earliest stop"],
    ["Blower / power failure", "Stop PCI and O2 at once, open snort valve, stop charging, protect tuyeres, bleeders per SOP"],
    ["Cooling water failure", "Start emergency pumps / overhead tank, reduce or stop blast"],
    ["Gas leak at tuyere platform or top", "Evacuate upwind, SCBA team isolates"],
    ["Breakout at hearth / taphole", "Raise alarm, evacuate, take off blast, no water on metal"]
  ],
  quiz: [
    { q: "When the blower fails, first action at the tuyeres:", o: ["Increase PCI", "Stop PCI and oxygen at once", "Open the taphole", "Add water"], a: 1, e: "Coal and O2 without blast flow back and burn." },
    { q: "Stock rods stop and blast pressure rises. This is:", o: ["Slip", "Hanging", "Normal", "Tuyere leak"], a: 1, e: "Burden is not descending." },
    { q: "Stove changeover gas to blast: close first the:", o: ["Hot blast valve", "BF gas valve", "Cold blast valve", "Chimney valve"], a: 1, e: "Gas off before anything else." },
    { q: "Dark tuyere with water vapour seen at peep sight:", o: ["Burnt / leaking tuyere", "High flame temperature", "Good coal injection", "Normal"], a: 0, e: "Reduce water and plan change." },
    { q: "Why must runners and ladles be dry?", o: ["Appearance", "Water and molten metal cause steam explosions", "Save refractory", "No reason"], a: 1, e: "Water expands about 1,700 times as steam." },
    { q: "Typical hot metal temperature:", o: ["1,100-1,200 °C", "1,450-1,520 °C", "1,800 °C", "900 °C"], a: 1, e: "Low temperature warns of a cold furnace." },
    { q: "BF gas contains roughly what % CO?", o: ["1-2%", "20-25%", "60-70%", "0%"], a: 1, e: "Very toxic; treat all BF gas areas as CO zones." },
    { q: "High HM silicon usually means the furnace is:", o: ["Hot", "Cold", "Hanging", "Off blast"], a: 0, e: "Low Si indicates chilling." },
    { q: "Typical taphole drill bit size:", o: ["10 mm", "45-65 mm", "200 mm", "5 mm"], a: 1, e: "Plant-specific within this range." }
  ]
});
