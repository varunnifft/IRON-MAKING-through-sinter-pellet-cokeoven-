// Part A - Common safety foundation
window.PLANTS = window.PLANTS || [];
window.PLANTS.push({
  id: "safety",
  name: "Common Safety",
  short: "Safety",
  color: "#d84315",
  scene: "safety",
  intro: "Carbon monoxide, molten material, moving machinery and stored energy cause most serious injuries in iron making. Complete this module first. It applies in every plant: coke oven, sinter, pellet and blast furnace.",
  flow: ["Know the hazard", "Wear the right PPE", "Get the permit", "Isolate (LOTO)", "Test the atmosphere", "Work safely", "Close the permit"],
  areas: [
    {
      id: "rules", name: "Life-saving rules", focus: "rules",
      purpose: "Ten rules that apply everywhere in the plant. Breaking any of them can kill. They are never negotiable.",
      list: [
        "Never enter a gas area without a working personal CO monitor and a buddy.",
        "Never work on equipment without isolation, lock, tag and try (LOTO).",
        "Never enter a confined space without a valid permit, gas test and standby person.",
        "Never work at height above 1.8 m without full body harness, double lanyard and anchor point.",
        "Never cross, sit on or clean a running conveyor. Use crossover bridges only.",
        "Never stand under a suspended load or in the line of fire of molten metal or slag.",
        "Never bypass an interlock, safety device or pull cord without written approval.",
        "Never put water on or near molten metal or slag unless the system is designed for it.",
        "Never work under the influence of alcohol or drugs, or when unfit.",
        "Always report a near miss, unsafe act or unsafe condition the same shift."
      ]
    },
    {
      id: "hazmap", name: "Hazard map", focus: "hazmap",
      purpose: "The main hazards of an integrated iron making complex, where they occur and the control for each.",
      table: { head: ["Hazard", "Where", "Possible result", "Main control"], rows: [
        ["Carbon monoxide (CO)", "BF top, tuyere platform, cast house, gas cleaning, stoves, coke oven battery top, gas mains, sinter ignition hood", "Unconsciousness and death within minutes", "Fixed detectors, personal monitors, gas permits, SCBA"],
        ["Molten metal and slag", "Cast house, runners, ladles, slag pots", "Burns, explosion on contact with water", "Aluminised PPE, dry tools, exclusion zones"],
        ["Hot surfaces / radiant heat", "Coke oven doors, sinter cooler, pellet kiln, stoves", "Burns, heat stress", "Insulation, guards, water and rest breaks"],
        ["Moving machinery", "Conveyors, crushers, pug mills, pallet cars, pusher cars", "Entanglement, crushing, amputation", "Guards, pull cords, LOTO"],
        ["Dust", "Raw material handling, crushing, sinter, pellet grinding", "Lung disease, coal dust explosion", "Dust extraction, ESP, masks"],
        ["Toxic gases (benzene, H2S, NH3, SO2)", "By-product plant, sinter off-gas", "Poisoning, long-term illness", "Closed systems, monitoring, respirators"],
        ["Work at height", "Bunker tops, BF top, stoves, galleries", "Falls", "Railings, harness, permits"],
        ["Electrical energy", "MCCs, substations, ESP, motors", "Shock, arc flash", "Electrical permit, arc-flash PPE, LOTO"],
        ["Pressurised systems", "Air receivers, hot blast, steam, N2, O2", "Burst, high-velocity release", "Statutory testing, relief valves"],
        ["Cranes and lifting", "Cast house, yards, maintenance bays", "Dropped loads, crushing", "Certified cranes and slings, banksman"],
        ["Nitrogen / oxygen", "BF cooling, purging, O2 enrichment", "Asphyxiation (N2), intense fire (O2)", "O2 check before entry, oil-free O2 fittings"]
      ]}
    },
    {
      id: "ppe", name: "PPE", focus: "ppe",
      purpose: "Personal protective equipment is the last barrier. Check it before every shift and replace damaged items at once. Torn or oily aluminised clothing does not protect.",
      table: { head: ["Area / task", "Mandatory PPE"], rows: [
        ["All plant areas", "Helmet with chin strap, safety shoes, cotton or FR coverall, goggles, ear plugs in noisy areas, personal CO monitor in gas areas"],
        ["Molten metal", "Aluminised jacket and trousers, face shield with heat filter, leather gloves, gaiters, FR inner clothing"],
        ["Hot coke / oven doors", "Heat-resistant jacket, face shield, heat-resistant gloves"],
        ["Dust areas", "N95 / P2 dust mask (P3 for silica-rich dust)"],
        ["Gas work", "SCBA or airline set, CO monitor"],
        ["Work at height", "Full body harness, double lanyard with shock absorber"],
        ["Chemical (by-product plant)", "Chemical goggles, PVC/nitrile gloves, apron, organic vapour respirator"],
        ["Electrical", "Arc-rated clothing, insulated gloves, voltage tester"]
      ]}
    },
    {
      id: "gas", name: "Gas safety (CO)", focus: "gas",
      purpose: "CO has no colour, smell or taste. You will not know it is there without a monitor. BF gas holds about 20-25% CO; coke oven gas is hydrogen-rich and burns with a nearly invisible flame.",
      table: { head: ["CO (ppm)", "Effect", "Action"], rows: [
        ["Up to 25", "Safe limit for 8-hour work (TWA)", "Work normally, keep monitoring"],
        ["50", "Short-term limit; headache possible", "Limit time; find the source"],
        ["100-200", "Headache, dizziness in 2-3 h", "Leave unless wearing SCBA"],
        ["400-800", "Severe headache, nausea, collapse in 1-2 h", "Evacuate; SCBA entry only"],
        ["1,600+", "Unconscious in 20 min, death within 1 h", "Evacuate; rescue with SCBA only"],
        ["12,800", "Death in 1-3 minutes", "Emergency rescue with SCBA only"]
      ]},
      list: [
        "Wear a bump-tested personal CO monitor in every gas zone.",
        "Work in pairs. One person watches the other.",
        "Know your escape route and wind direction (windsocks).",
        "Never try to rescue a collapsed person without SCBA. Raise the alarm first. Many gas deaths are rescuers.",
        "Before line opening: isolate (goggle valve, blind or water seal), purge with N2 or steam, test for CO and O2.",
        "Never purge air into a line that still holds gas: this makes an explosive mix.",
        "Signs of CO poisoning: headache, dizziness, nausea, confusion, collapse. Move to fresh air if safe, give oxygen, call medical."
      ],
      note: "Alarm settings in your plant may differ. Follow your plant gas safety standard where it is stricter."
    },
    {
      id: "confined", name: "Confined space", focus: "confined",
      purpose: "Bunkers, hoppers, chutes, gas mains, dust catchers, ESP chambers, tanks, sumps, pug mills, kiln and stove interiors and coke oven flues are confined spaces.",
      list: [
        "Isolate all inlets and outlets with blinds, not just closed valves.",
        "Ventilate, then test in order: O2 (19.5-23.5%), flammable (below 10% LEL), CO (below 25 ppm), H2S (below 10 ppm).",
        "Test at top, middle and bottom. CO and N2 can sit in pockets.",
        "Standby person at entry with rescue plan, tripod and harness line.",
        "Continuous gas monitoring while people are inside.",
        "In bunkers never stand on bridged material. Tie off above with a harness."
      ]
    },
    {
      id: "height", name: "Work at height & hot work", focus: "height",
      purpose: "Falls and fires are common causes of serious injury during maintenance.",
      list: [
        "Use fixed platforms with handrails where possible. Scaffolds must carry a green tag.",
        "100% tie-off with a double lanyard harness. Barricade below and use tool lanyards.",
        "Stop work in strong wind, rain on open structures or poor light.",
        "Hot work: gas test first in any gas or coal area.",
        "Remove or cover combustibles within 11 m. Keep extinguisher and fire watcher.",
        "Continue the fire watch 30 minutes after hot work ends.",
        "Never do hot work on a gas line, tar line or tank until isolated, purged and tested."
      ]
    },
    {
      id: "molten", name: "Molten metal & conveyors", focus: "molten",
      purpose: "Water plus molten metal causes steam explosions. Conveyors and rotating equipment cause entanglement injuries.",
      list: [
        "Keep tools, runners, ladles, moulds and floors dry. Preheat tools and additions.",
        "Stay out of the line of fire when tapping, flushing slag and filling ladles.",
        "Never look into a taphole or tuyere without a cobalt-blue or shaded glass.",
        "Guards on all head, tail, snub and take-up pulleys and drives.",
        "Pull cords along full length, tested every shift.",
        "Never clean spillage under a running belt or clear a jam by hand while running.",
        "Close-fitting clothes, long hair tied back, no loose cloth near nip points."
      ]
    },
    {
      id: "fire", name: "Fire & emergency", focus: "fire",
      purpose: "For a gas fire, stop the gas supply first. Do not put out a gas flame you cannot isolate: unburnt gas can collect and explode.",
      table: { head: ["Class", "Material", "Extinguisher"], rows: [
        ["A", "Wood, paper, cloth, rubber belts", "Water, foam, ABC powder"],
        ["B", "Oil, tar, benzol, grease", "Foam, CO2, DCP"],
        ["C", "Gas (CO gas, BF gas, LPG)", "Isolate gas first; DCP"],
        ["E", "Panels, motors, cables", "CO2, DCP; never water"],
        ["D", "Metals (molten metal, Mg)", "Dry sand, special powder"]
      ]},
      list: [
        "1. Raise the alarm: location, type of emergency, number of people involved.",
        "2. Make yourself safe. Move upwind and uphill for gas releases.",
        "3. Stop the source only if trained and safe.",
        "4. Go to the assembly point and report for head count.",
        "5. Rescue only with the right equipment (SCBA for gas).",
        "6. Follow the emergency controller's instructions."
      ]
    }
  ],
  procedures: [
    {
      title: "Lock, Tag and Try (LOTO) isolation", area: "All plants",
      ppe: ["Helmet", "Safety shoes", "Gloves", "Personal lock and tag"],
      permit: "Permit-to-work (mechanical / electrical)",
      steps: [
        { t: "Prepare", d: "Identify every energy source: electrical, mechanical, gas, steam, water, air, hydraulic and gravity (raised parts, counterweights)." },
        { t: "Inform", d: "Tell the control room and operators of the affected equipment. Stop it from the normal stop button." },
        { t: "Isolate", d: "Open the breaker / rack out the module at the MCC. Close and blind valves. Block or lower gravity loads.", w: "Closing a valve is not enough for gas. Use a blind, goggle valve or water seal." },
        { t: "Lock", d: "Every worker fixes a personal lock on the isolation point (multi-lock hasp). Only the owner removes their lock." },
        { t: "Tag", d: "Attach a tag with name, date, job and contact number." },
        { t: "Release stored energy", d: "Bleed pressure, drain lines, discharge capacitors, release spring tension, let hot parts cool." },
        { t: "Try", d: "Press the local start button to prove the equipment does not start. Return the switch to OFF.", w: "If it starts, stop at once: isolation failed. Report and re-isolate." },
        { t: "Work and restore", d: "After the job: clear people and tools, fit guards, remove locks one by one, normalise and test-run with the operator. Close the permit." }
      ]
    },
    {
      title: "Confined space entry", area: "Bunkers, gas mains, tanks, kilns",
      ppe: ["Harness with lifeline", "CO monitor", "Helmet", "SCBA on standby"],
      permit: "Confined space entry permit + gas test record",
      steps: [
        { t: "Plan", d: "Write the job, entry point, number of entrants, rescue plan and communication method on the permit." },
        { t: "Isolate", d: "Blind all inlets and outlets. LOTO all drives (feeders, screw conveyors, agitators)." },
        { t: "Ventilate", d: "Open manholes and run a blower or ejector for the set time." },
        { t: "Gas test", d: "Test O2 first (19.5-23.5%), then LEL (<10%), then CO (<25 ppm) and H2S (<10 ppm), at top, middle and bottom. Record the readings.", w: "Never test by putting your head inside." },
        { t: "Set up rescue", d: "Tripod and winch over the entry, standby person outside who does not enter, SCBA ready." },
        { t: "Enter", d: "Entrant wears harness and personal monitor. Keep continuous monitoring and voice contact." },
        { t: "Exit and close", d: "Count people and tools out. Close manholes only after confirming nobody is inside. Close the permit." }
      ]
    },
    {
      title: "Donning SCBA (breathing apparatus)", area: "Gas zones",
      ppe: ["SCBA set", "Helmet"],
      permit: "SCBA-trained persons only",
      steps: [
        { t: "Check cylinder", d: "Open the cylinder valve fully; gauge must read above 80-90% (about 270 bar on a 300 bar set)." },
        { t: "Leak test", d: "Close the cylinder valve and watch the gauge for 1 minute. A drop above 10 bar means a leak: do not use." },
        { t: "Wear the set", d: "Put on the back plate, tighten shoulder and waist straps." },
        { t: "Face mask", d: "Fit the mask, tighten straps from bottom to top. Do a negative pressure test: block the inlet and inhale; mask must pull in." },
        { t: "Connect and breathe", d: "Connect the demand valve, breathe normally. Check the whistle works." },
        { t: "Work and exit", d: "Leave the gas area when the low-pressure whistle sounds (about 50-55 bar). Always work with a partner." }
      ]
    },
    {
      title: "Hot work in a gas area", area: "All plants",
      ppe: ["Welding PPE", "CO monitor", "Fire extinguisher"],
      permit: "Hot work permit",
      steps: [
        { t: "Isolate", d: "Isolate and purge any gas, tar or oil line near the job." },
        { t: "Gas test", d: "LEL must be zero and CO below 25 ppm at the job and around it." },
        { t: "Prepare area", d: "Remove combustibles within 11 m, cover drains and cable trays with fire blankets." },
        { t: "Fire watch", d: "Fire watcher with extinguisher present all the time." },
        { t: "Work", d: "Re-test gas every 2 hours or as per permit; stop if alarm sounds." },
        { t: "Finish", d: "Fire watch continues 30 minutes after the job. Then close the permit." }
      ]
    }
  ],
  emergencies: [
    ["Gas leak / CO alarm", "Leave upwind, raise alarm, SCBA team isolates, nobody re-enters until cleared by gas safety"],
    ["Person collapsed in gas area", "Do not enter without SCBA. Raise alarm, call rescue team, give oxygen after rescue"],
    ["Fire", "Raise alarm, isolate fuel/power if safe, use correct extinguisher, call fire brigade"],
    ["Molten metal spill", "Move away, keep water away, barricade, inform shift in-charge"],
    ["Power failure", "Follow plant-specific trip SOP; check emergency power for critical drives"]
  ],
  quiz: [
    { q: "CO is dangerous mainly because it:", o: ["Smells strongly", "Has no colour or smell", "Is heavier than water", "Only burns the skin"], a: 1, e: "CO cannot be detected by human senses. Only a monitor tells you it is there." },
    { q: "The 8-hour safe exposure limit for CO used in this module is:", o: ["25 ppm", "200 ppm", "800 ppm", "1,600 ppm"], a: 0, e: "25 ppm is the common 8-hour TWA limit." },
    { q: "A colleague collapses in a gas area. Your first action is:", o: ["Run in and pull him out", "Raise the alarm and call the SCBA rescue team", "Give him water", "Wait for him to wake"], a: 1, e: "Untrained rescuers without SCBA often become the second victim." },
    { q: "Correct order of gas testing before confined space entry:", o: ["CO, O2, LEL", "O2, LEL, toxic gases", "LEL only", "No test if ventilated"], a: 1, e: "Oxygen first, because low O2 affects flammable gas sensor readings." },
    { q: "In LOTO, 'try' means:", o: ["Try to finish quickly", "Press start to prove the equipment cannot run", "Try the lock key", "Test the PPE"], a: 1, e: "Trying proves the isolation actually works." },
    { q: "A gas fire whose supply cannot be stopped should be:", o: ["Put out at once with DCP", "Allowed to burn under control while cooling surroundings", "Covered with water", "Left unattended"], a: 1, e: "Putting out the flame lets unburnt gas collect and explode." },
    { q: "Which extinguisher must never be used on an electrical panel?", o: ["CO2", "DCP", "Water", "Clean agent"], a: 2, e: "Water conducts electricity." },
    { q: "Free-fall protection is mandatory above:", o: ["0.5 m", "1.8 m", "5 m", "10 m"], a: 1, e: "Use a full body harness with 100% tie-off above 1.8 m." },
    { q: "When the SCBA low-pressure whistle sounds you must:", o: ["Finish the job", "Leave the gas area at once", "Remove the mask", "Shake the cylinder"], a: 1, e: "The whistle leaves just enough air to escape." },
    { q: "Fire watch after hot work continues for at least:", o: ["5 minutes", "30 minutes", "None", "1 week"], a: 1, e: "Smouldering fires often start after the job ends." }
  ]
});
