// Types for the remaining areas, so every plant area has a type selector.
window.TYPES = window.TYPES || {};
window.TYPES.coke.coal = [
  { id: "conv", n: "Conventional crushing & blending (top charge)", tag: "Coals are blended first and the whole blend is crushed",
    what: "Coals are reclaimed in the blend ratio and the blend is crushed in hammer crushers to 80-85% below 3.2 mm for top charging.",
    flow: [["bin", "Coal piles", "Each grade stored."], ["conveyor", "Blending", "Weigh feeders dose blend."], ["crusher", "Hammer crusher", "Blend crushed."], ["bin", "Coal tower", "To charging car."]],
    eq: ["Weigh feeders", "Hammer crushers"], par: [["Fineness", "80-85% -3.2 mm"]], pro: ["Simple"], con: ["Hard coals under-crushed"], ops: ["Fineness sampling"], mnt: ["Hammers"], saf: ["Dust"], vid: ["coal preparation coke oven crushing"] },
  { id: "sel", n: "Selective / fine crushing (stamp charge)", tag: "Coal is crushed finer, about 90% below 3.2 mm, for stamping",
    what: "Stamp charging needs fine coal (about 88-92% below 3.2 mm) and controlled moisture (9-11%) so the cake holds together. Selective crushing grinds hard (inert-rich) coals finer.",
    flow: [["bin", "Coal piles", "Grades."], ["crusher", "Pre-crush", "Hard coal crushed separately."], ["conveyor", "Blending", "Blend."], ["crusher", "Fine crusher", "90% -3.2 mm."], ["water", "Moisture control", "9-11%."]],
    eq: ["Two-stage crushers", "Moisture control"], par: [["Fineness", "88-92% -3.2 mm"]], pro: ["Strong cake, better coke"], con: ["More power"], ops: ["Moisture"], mnt: ["Crushers"], saf: ["Dust"], vid: ["stamp charging coal preparation"] },
  { id: "cmc", n: "Coal moisture control / preheating", tag: "Coal is dried with waste heat before charging",
    what: "Waste heat dries the coal to about 5-6% moisture, raising bulk density and cutting heating fuel and coking time.",
    flow: [["bin", "Coal", "Wet blend."], ["dryer", "Dryer", "Waste heat drying."], ["filter", "Dust control", "Dust captured."], ["bin", "Coal tower", "Dry coal."]],
    eq: ["Fluid bed / rotary dryer", "Bag filter"], par: [["Moisture", "About 5-6%"]], pro: ["Higher output, less fuel"], con: ["More dust"], ops: ["Moisture target"], mnt: ["Dryer"], saf: ["Coal dust explosion"], vid: ["coal moisture control coke oven"] }
];
window.TYPES.coke.heating = [
  { id: "cog", n: "Coke oven gas heating", tag: "Rich hydrogen gas is burnt in the flues",
    what: "Rich COG (4,200-4,500 kcal/Nm³) burns directly; regenerators only preheat air.", flow: [["gas", "COG", "Rich gas."], ["fan", "Air via regenerator", "Preheated air."], ["burner", "Flues", "Combustion."], ["stack", "Waste gas", "Through regenerators to stack."]],
    eq: ["Gas nozzles", "Regenerators (air)"], par: [["Flue temperature", "1,250-1,350 °C"]], pro: ["Easy control"], con: ["Uses valuable COG"], ops: ["Cock adjustment"], mnt: ["Nozzles"], saf: ["COG leaks"], vid: ["coke oven battery heating system"] },
  { id: "mixed", n: "Mixed gas / BF gas underfiring", tag: "Lean gas is preheated in regenerators with the air",
    what: "Lean BF gas (or BFG+COG mix) and air are both preheated in separate regenerators, saving COG for other users.", flow: [["gas", "BF / mixed gas", "Lean gas."], ["checker", "Gas regenerator", "Gas preheated."], ["checker", "Air regenerator", "Air preheated."], ["burner", "Flues", "Combustion."]],
    eq: ["Twin regenerators", "Reversing system"], par: [["Gas CV", "Stable"]], pro: ["Saves COG"], con: ["More complex reversal"], ops: ["CV and pressure"], mnt: ["Regenerator"], saf: ["CO-rich gas"], vid: ["compound coke oven heating"] }
];
window.TYPES.sinter.control = [
  { id: "manual", n: "Operator-based control", tag: "The operator adjusts from trends and lab results",
    what: "Operators read BTP, suction and lab chemistry and change speed, coke and flux manually using rules.", flow: [["control", "DCS trends", "BTP, suction."], ["product", "Lab results", "Chemistry, TI."], ["control", "Operator decides", "Rule-based change."], ["strand", "Action", "Speed, coke, flux."]],
    eq: ["DCS", "Lab"], par: [["Response", "Slower"]], pro: ["Flexible"], con: ["Depends on experience"], ops: ["Use control charts"], mnt: ["Instruments"], saf: ["—"], vid: ["sinter plant control room"] },
  { id: "expert", n: "Automatic / expert system", tag: "Software controls BTP, FeO and basicity automatically",
    what: "Model-based control adjusts strand speed for BTP, coke rate for FeO / heat and flux for basicity continuously.", flow: [["control", "Sensors", "Thermocouples, analysers."], ["control", "Model", "Calculates corrections."], ["strand", "Actuators", "Speed, feeders."], ["product", "Stable sinter", "Less variation."]],
    eq: ["Level-2 automation", "Online analysers"], par: [["BTP variation", "Smaller"]], pro: ["Stable quality"], con: ["Needs good instruments"], ops: ["Watch model mode"], mnt: ["Calibration"], saf: ["—"], vid: ["sinter plant expert system"] }
];
window.TYPES.pellet.pcooler = [
  { id: "annular", n: "Annular cooler (grate-kiln)", tag: "Rotating ring cooler after the kiln",
    what: "Fired pellets drop into a rotating annular cooler; hot air returns to kiln and grate.", flow: [["kiln", "Kiln", "Fired pellets."], ["cooler", "Annular cooler", "Cooling."], ["fan", "Fans", "Air."], ["conveyor", "Product", "Cold pellets."]],
    eq: ["Ring trolleys", "Fans"], par: [["Discharge", "Below 100-120 °C"]], pro: ["Heat recovery"], con: ["Seals"], ops: ["Bed depth"], mnt: ["Trolleys"], saf: ["Hot pellets"], vid: ["annular cooler pellet plant"] },
  { id: "sgzone", n: "Cooling zone of straight grate", tag: "Pellets are cooled on the same grate",
    what: "In straight-grate plants the last zones of the grate blow air up through the bed.", flow: [["grate", "Firing zone", "Hot bed."], ["fan", "Cooling fans", "Air up."], ["conveyor", "Discharge", "Product and hearth layer split."]],
    eq: ["Cooling hoods", "Fans"], par: [["Discharge", "Below 120 °C"]], pro: ["Integrated"], con: ["Long grate"], ops: ["Fan balance"], mnt: ["Grate cars"], saf: ["Hot gas"], vid: ["straight grate cooling zone"] }
];
window.TYPES.pellet.fuel = [
  { id: "vrm", n: "Vertical roller mill coal grinding", tag: "Rollers grind coal on a rotating table with hot gas drying",
    what: "Coal is ground and dried in one machine; classifier controls fineness; inert gas loop keeps O2 low.", flow: [["bin", "Raw coal", "Feed."], ["mill", "VRM", "Grinding + drying."], ["filter", "Bag filter", "Collected."], ["bin", "PC bin", "Inerted bin."], ["burner", "Burner", "To kiln."]],
    eq: ["VRM", "Classifier", "Bag filter"], par: [["O2 in system", "Below about 12%"]], pro: ["Efficient"], con: ["Roller wear"], ops: ["Outlet temperature"], mnt: ["Rollers"], saf: ["Dust explosion"], vid: ["vertical roller mill coal grinding"] },
  { id: "ball", n: "Ball mill coal grinding", tag: "A tube mill with balls grinds and dries coal",
    what: "Ball mill with hot air sweep; robust but higher power.", flow: [["bin", "Coal", "Feed."], ["mill", "Ball mill", "Grinding."], ["filter", "Filter", "Collected."], ["burner", "Burner", "To kiln."]],
    eq: ["Ball mill", "Separator"], par: [["Fineness", "80-90% -90 µm"]], pro: ["Robust"], con: ["More power"], ops: ["Mill outlet temperature"], mnt: ["Liners"], saf: ["Dust explosion"], vid: ["coal ball mill"] }
];
window.TYPES.bf.control = [
  { id: "manual", n: "Operator-based control", tag: "Shift engineer reads trends and adjusts fuel and blast",
    what: "Decisions from HM temperature/Si, pressure, descent and top gas trends using SOP rules.", flow: [["control", "Trends", "Pressure, descent, top gas."], ["ladle", "Cast data", "HM temp, Si."], ["control", "Decision", "Rule-based."], ["tuyere", "Action", "Fuel, blast, O2."]],
    eq: ["DCS", "Lab"], par: [["Si variation", "Target ±0.1%"]], pro: ["Flexible"], con: ["Experience dependent"], ops: ["Small, early changes"], mnt: ["Instruments"], saf: ["—"], vid: ["blast furnace control room operation"] },
  { id: "expert", n: "Expert system / Level-2 models", tag: "Models predict thermal state and suggest actions",
    what: "Heat and mass balance, burden distribution and thermal models predict Si/temperature and advise fuel changes.", flow: [["control", "Data", "All sensors."], ["control", "Models", "Thermal & burden models."], ["control", "Advice", "Suggested action."], ["tuyere", "Action", "Operator confirms."]],
    eq: ["Level-2 server", "Models"], par: [["Prediction horizon", "Hours"]], pro: ["Stable furnace"], con: ["Needs data quality"], ops: ["Validate advice"], mnt: ["Model tuning"], saf: ["—"], vid: ["blast furnace expert system"] }
];
