// Part B - Coke oven and by-product plant
window.PLANTS = window.PLANTS || [];
window.PLANTS.push({
  id: "coke",
  name: "Coke Oven & By-product Plant",
  short: "Coke Oven",
  color: "#5d4037",
  scene: "coke",
  intro: "The coke oven heats a blend of coking coals without air at about 1,000-1,100 °C for 16-24 hours. The coal becomes strong, porous coke for the blast furnace. Volatile matter leaves as raw coke oven gas, which the by-product plant cleans into fuel gas, tar, ammonium sulphate and benzol. Non-recovery / heat-recovery ovens burn the gas inside and raise steam for power instead.",
  flow: ["Coal yard", "Crushing & blending", "Coal tower", "Charging / stamping", "Carbonisation", "Pushing", "Quenching (wet / CDQ)", "Coke screening", "BF coke / nut coke / breeze"],
  quality: { head: ["Coke property", "Typical target"], rows: [
    ["CSR", "Above 62-65"], ["CRI", "Below 25"], ["M40 / M10", "Above 85 / below 7"], ["Ash", "Below 13%"], ["Moisture", "Below 5%"], ["Sulphur", "Below 0.6%"], ["BF coke size", "25 (30) - 80 mm"]
  ]},
  areas: [
    {
      id: "coal", name: "Coal handling & preparation", focus: "coal",
      purpose: "Receive, store, crush and blend coking coals to make a uniform oven charge.",
      equipment: ["Wagon tipplers", "Stacker-reclaimers", "Coal bunkers", "Weigh feeders", "Hammer / reversible crushers", "Blending conveyors", "Dust extraction"],
      table: { head: ["Parameter", "Typical target", "Why it matters"], rows: [
        ["Crushing fineness", "80-90% below 3.2 mm", "Bulk density and coke strength"],
        ["Charge moisture", "8-10% top charge; 9-11% stamp charge", "High moisture lowers output and wastes heat"],
        ["Blend ash", "Below 10% (plant specific)", "Ash lowers fixed carbon and raises BF slag"],
        ["Blend VM", "23-26%", "Coke yield and gas generation"],
        ["Blend sulphur", "Below 0.7%", "Sulphur goes into hot metal"],
        ["Fluidity, MMR, CSN", "Per blend design", "Decide coke strength (CSR)"]
      ]},
      problems: [["Crusher choking", "Motor amps high, no discharge", "Stop, isolate, clear under permit"], ["Wrong blend ratio", "Lab shows VM/ash off", "Check weigh feeders and bunker levels"], ["Stockpile fire", "Smoke, hot spots", "Compact, spray water, remove hot coal"]],
      hazards: ["Coal dust explosion in closed areas", "Spontaneous combustion in stockpiles", "Conveyor entanglement", "Engulfment in bunkers"]
    },
    {
      id: "battery", name: "Coke oven battery", focus: "battery",
      purpose: "Carbonise coal into coke inside rows of narrow ovens heated through the walls by flues. Flues burn mixed gas or BF gas; air and gas preheat in regenerators and flow direction reverses every 20-30 minutes.",
      equipment: ["Silica brick ovens (400-500 mm wide)", "Heating flues & regenerators", "Reversing system", "Charging car / stamping charging car", "Pusher car", "Coke guide car", "Quench car", "Door extractors", "Gas collecting main"],
      table: { head: ["Parameter", "Typical value", "Note"], rows: [
        ["Flue temperature", "1,250-1,350 °C", "Never exceed silica brick limit"],
        ["Coking time", "16-24 h top; 22-26 h stamp", "Short time = weak, under-coked coke"],
        ["End coke temperature", "About 1,000 °C at centre", "Under-coked gives green push"],
        ["Collecting main pressure", "About 8-12 mmWC positive", "High = door leaks; low = air ingress"],
        ["Pushing current", "Plant specific", "High amps warns of sticker"],
        ["Reversal interval", "20-30 min", "Missed reversal overheats regenerators"]
      ]},
      problems: [["Sticker", "Ram amps rise sharply", "Stop pushing at once; inform shift in-charge; check temperatures"], ["Green push", "Black smoke and flame", "Check flue temperature and coking time"], ["Door leakage", "Smoke from door", "Clean seal, adjust door, check main pressure"], ["Carbon in ascension pipe", "High oven pressure", "Decarbonise as per SOP"], ["Wall damage", "Hot spots, gas through wall", "Ceramic welding, adjust schedule"]],
      hazards: ["CO and coke oven gas at top and doors", "Benzene / PAH emissions (cancer risk)", "Radiant heat", "Falls from battery top", "Hit by pusher, guide or quench car", "Burns from hot coke"],
      controls: ["Car interlocks: no push until guide car and quench car aligned and doors off", "Horn and flashing light before car movement", "Respirators and stand upwind of open charging holes", "Limit and rotate time on battery top", "Never step over open charging holes"]
    },
    {
      id: "quench", name: "Quenching (wet / CDQ)", focus: "quench",
      purpose: "Cool red-hot coke. Wet quenching sprays water for 60-120 s under the quench tower. Coke dry quenching (CDQ) cools coke with circulating inert gas and raises steam.",
      table: { head: ["Item", "Wet quenching", "CDQ"], rows: [
        ["Coke moisture", "Below 5% target", "Near 0%"], ["Coke strength", "Base", "CSR rises 2-4 points"], ["Energy", "Lost as steam", "Recovered as steam / power"], ["Main hazard", "Scalding steam, hot coke fires", "CO/H2 build-up, asphyxiation"]
      ]},
      hazards: ["Scalding steam", "Red-hot coke reaching belts", "CO and H2 explosion risk in CDQ gas loop", "Asphyxiation around CDQ chamber"],
      controls: ["Check wharf for red-hot coke and spray hot spots", "Monitor CO, H2, O2 in CDQ circulating gas", "Confined space rules for chamber entry"]
    },
    {
      id: "screen", name: "Coke screening & handling", focus: "screen",
      purpose: "Screen coke into size fractions for each user.",
      table: { head: ["Fraction", "Size", "User"], rows: [["BF coke", "25 (30)-80 mm", "Blast furnace"], ["Nut coke", "10-25 mm", "BF (mixed with ore) or sinter"], ["Breeze", "Below 10 mm", "Sinter fuel (crushed to 0-3 mm)"]] },
      hazards: ["Screen vibration and nip points", "Dust", "Hot coke belt fires"]
    },
    {
      id: "byproduct", name: "By-product plant", focus: "byproduct",
      purpose: "Clean raw coke oven gas and recover tar, ammonia, sulphur and benzol. Clean CO gas: about 55-60% H2, 23-27% CH4, 5-8% CO, CV 4,200-4,500 kcal/Nm³.",
      table: { head: ["Unit", "Function", "Main hazard"], rows: [
        ["Gooseneck & collecting main", "Cool raw gas with flushing liquor (~80 °C)", "Gas leaks, hot liquor"],
        ["Primary gas cooler", "Cool gas to ~30 °C, condense tar & water", "Naphthalene choking"],
        ["Exhauster", "Draw gas from ovens and push to users", "Pressure swings, rotating parts"],
        ["Electrostatic tar precipitator", "Remove tar fog", "High voltage, explosion if O2 enters"],
        ["NH3 / H2S removal", "Ammonium sulphate or stripping", "Acid burns, toxic H2S and NH3"],
        ["Benzol plant", "Recover benzene, toluene, xylene", "Benzene: carcinogenic, flammable"],
        ["Tar storage", "Store tar", "Fire, hot tar burns"],
        ["Gas holder", "Balance supply", "Gas release, explosion"]
      ]},
      controls: ["Hazardous zone classification, flameproof electricals only", "No mobile phones in hazardous zones", "O2 in gas below 1% (ETP trips on high O2)", "Benzene exposure monitoring, chemical PPE", "Spill kits and safety showers"]
    }
  ],
  procedures: [
    {
      title: "Pushing and charging one oven (top charge)", area: "Coke oven battery",
      ppe: ["Heat-resistant jacket", "Face shield", "CO monitor", "Respirator on top side"],
      permit: "Pushing schedule + car interlocks healthy",
      steps: [
        { t: "Confirm oven", d: "Check oven number on the pushing schedule and that net coking time is complete. Check flue temperatures are in range." },
        { t: "Isolate from main", d: "Close the gooseneck (damper) to the collecting main and open the standpipe lid to vent.", w: "Stand upwind: gas and flame come out of the standpipe." },
        { t: "Remove doors", d: "Remove pusher-side and coke-side doors with the door extractors. Look for leaks and damage on seals." },
        { t: "Align cars", d: "Align coke guide car and quench car with the oven. Confirm interlock lamp green; sound horn.", w: "Nobody on tracks or between cars." },
        { t: "Push", d: "Push coke with the ram while watching ram current.", w: "If amps rise sharply (sticker), STOP. Do not repeat pushing. Inform shift in-charge." },
        { t: "Clean & close doors", d: "Clean door and frame seals of carbon and tar, refit both doors." },
        { t: "Charge", d: "Charging car aligns over charging holes, opens lids, discharges coal with smokeless charging (aspiration on)." },
        { t: "Level & seal", d: "Level the charge with the levelling bar, close lids and seal with clay slurry. Reopen gooseneck to the main." },
        { t: "Record", d: "Record push time, amps, charge weight and any abnormality in the log book." }
      ]
    },
    {
      title: "Handling a sticker oven", area: "Coke oven battery",
      ppe: ["Heat PPE", "CO monitor"],
      permit: "Shift in-charge permission",
      steps: [
        { t: "Stop", d: "Stop the ram at once when current crosses the limit. Withdraw the ram." },
        { t: "Inform", d: "Inform shift in-charge and battery heating team. Mark the oven as sticker." },
        { t: "Investigate", d: "Check flue temperatures, coking time, charge moisture and oven wall condition through the doors." },
        { t: "Decide", d: "Raise heating or extend coking time as per SOP. Re-push only once approved and within the allowed number of attempts.", w: "Repeated pushing can damage oven walls permanently." },
        { t: "Repair", d: "After pushing, inspect walls; plan ceramic welding if damaged." }
      ]
    },
    {
      title: "Exhauster trip response", area: "By-product plant / battery",
      ppe: ["CO monitor", "SCBA on standby"],
      permit: "Emergency SOP",
      steps: [
        { t: "Alarm", d: "Exhauster trip alarm: inform battery and gas users at once." },
        { t: "Control oven pressure", d: "Open bleeder stacks / flare to release gas safely; prevent high collecting main pressure.", w: "High pressure pushes gas out of doors and lids." },
        { t: "Stop operations", d: "Stop charging and pushing until suction is restored." },
        { t: "Keep liquor flowing", d: "Keep flushing liquor running (emergency pump / DG) to protect collecting main." },
        { t: "Restart", d: "Restart the exhauster only after checks; close bleeders gradually and normalise pressure." }
      ]
    }
  ],
  emergencies: [
    ["Exhauster trip", "Open bleeders / flare, inform battery, stop charging, follow trip SOP"],
    ["Power failure", "Battery on natural draft, open standpipe lids/bleeders per SOP, stop pushing, keep flushing liquor on DG"],
    ["Sticker oven", "Stop, do not repush beyond limit, follow sticker SOP"],
    ["Gas leak on battery top", "Evacuate upwind, SCBA isolation, inform gas safety"],
    ["Fire in tar / benzol area", "Isolate supply, foam, call fire brigade"],
    ["Collecting main high pressure", "Check exhauster, open bleeder, reduce charging"]
  ],
  quiz: [
    { q: "CSR of BF coke should typically be:", o: ["Below 40", "Above 62-65", "Exactly 25", "Not measured"], a: 1, e: "High CSR keeps coke strong in the BF lower zone." },
    { q: "Ram current rises sharply during pushing. This means:", o: ["Normal push", "A sticker: stop pushing", "Coke too cold to matter", "Door leak"], a: 1, e: "Repeated pushing of a sticker damages walls." },
    { q: "Black smoke during pushing shows:", o: ["Green (under-coked) push", "Over-coked oven", "Wet coal", "Normal"], a: 0, e: "Unfinished carbonisation releases volatile matter." },
    { q: "Why must O2 in raw gas stay below ~1% at the ETP?", o: ["Save power", "Prevent explosion in the high-voltage precipitator", "Improve tar", "No reason"], a: 1, e: "Gas + O2 + high voltage sparks = explosion." },
    { q: "Typical crushing fineness of coal blend:", o: ["80-90% below 3.2 mm", "50% below 25 mm", "100% below 0.1 mm", "Uncrushed"], a: 0, e: "Controls bulk density and coke strength." },
    { q: "Coke breeze below 10 mm is mainly used in:", o: ["BF tuyeres", "Sinter plant as fuel", "Dumped", "Stoves"], a: 1, e: "Crushed to 0-3 mm for sinter." },
    { q: "Main advantage of CDQ over wet quenching:", o: ["More moisture", "Higher coke strength and energy recovery", "Cheaper to build", "No equipment"], a: 1, e: "CSR rises 2-4 points and heat makes steam." },
    { q: "Coke oven gas flame in daylight can be hard to see because it is rich in:", o: ["Nitrogen", "Hydrogen", "CO2", "Argon"], a: 1, e: "About 55-60% H2." }
  ]
});
