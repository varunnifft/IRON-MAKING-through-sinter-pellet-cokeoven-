// Equipment / technology TYPES for sinter, pellet and coke oven areas.
window.TYPES = window.TYPES || {};
window.TYPES.sinter = {
  rm: [
    { id: "bed", n: "Bedding & blending yard (base mix)", tag: "Ores and reverts are stacked in many thin layers and reclaimed across the pile",
      what: "Ores, fluxes and reverts are stacked by a stacker in many thin layers (chevron or windrow). A bridge or drum reclaimer cuts across the full face, so each slice holds all layers. This gives very even chemistry before proportioning.",
      flow: [["truck", "Receipt", "Ores, fluxes, reverts arrive."], ["conveyor", "Stacker", "Stacker lays 300-500 thin layers."], ["bin", "Bed pile", "Chevron / windrow pile."], ["drum", "Reclaimer", "Cuts across the face: mixed slice."], ["bin", "Proportioning bins", "Base mix + coke + flux dosed."]],
      eq: ["Stacker", "Bridge / drum reclaimer", "Sampling station"], par: [["Layers per bed", "Hundreds"], ["Fe variation after bedding", "Within ±0.3-0.5%"]],
      pro: ["Very stable chemistry", "Fewer feeder corrections"], con: ["Large yard, capital cost"], ops: ["Follow stacking plan; sample each bed"], mnt: ["Stacker, reclaimer"], saf: ["Mobile machine zones"], vid: ["bedding blending yard stacker reclaimer", "chevron stacking"] },
    { id: "direct", n: "Direct proportioning from bins", tag: "Each material is dosed from its own bin without a blending yard",
      what: "Each ore, flux and fuel has a bin with a weigh feeder; the recipe is set by feeder ratios. Common in smaller plants. Chemistry depends on how uniform each ore lot is.",
      flow: [["bin", "Material bins", "One bin per material."], ["conveyor", "Weigh feeders", "Each feeder doses per recipe."], ["conveyor", "Collecting belt", "All materials on one belt."], ["drum", "Mixing drum", "To mixing."]],
      eq: ["Bins", "Weigh feeders", "Collecting conveyor"], par: [["Feeder accuracy", "±1%"]],
      pro: ["Low cost, flexible"], con: ["Chemistry varies with ore lots"], ops: ["Frequent lab correction"], mnt: ["Feeder calibration"], saf: ["Bin entry"], vid: ["sinter plant proportioning bins"] }
  ],
  mix: [
    { id: "two", n: "Two drums (mixing + nodulising)", tag: "One drum mixes, a second longer drum forms granules",
      what: "The primary drum mixes and adds most water. The secondary drum rolls the mix for granulation (micro-pellets).",
      flow: [["conveyor", "Raw mix", "Dosed materials."], ["drum", "Primary drum", "Mixing + water."], ["drum", "Secondary drum", "Nodulising 3-5 mm granules."], ["strand", "To strand", "Charging."]],
      eq: ["Primary drum", "Secondary drum", "Water sprays, moisture meter"], par: [["Total time", "4-6 min"]], pro: ["Good granulation"], con: ["Two machines to maintain"], ops: ["Moisture control"], mnt: ["Tyres, girth gear"], saf: ["Rotating drum"], vid: ["sinter mixing nodulising drum"] },
    { id: "one", n: "Single drum", tag: "One drum does both mixing and granulation",
      what: "A single long drum mixes and granulates. Simpler, used in smaller plants.",
      flow: [["conveyor", "Raw mix", "Materials."], ["drum", "Mixing drum", "Mixes and granulates."], ["strand", "To strand", "Charging."]],
      eq: ["Single drum"], par: [["Time", "3-4 min"]], pro: ["Simple"], con: ["Less granulation control"], ops: ["Moisture"], mnt: ["Drum"], saf: ["Rotating drum"], vid: ["sinter plant mixing drum"] },
    { id: "intensive", n: "Intensive mixer + drum", tag: "A high-speed mixer prepares very fine ores before the drum",
      what: "An intensive (high-shear) mixer blends fine concentrates and binder thoroughly before granulation in a drum. Used when ores are very fine.",
      flow: [["conveyor", "Raw mix", "Fine ores."], ["mill", "Intensive mixer", "High-shear mixing."], ["drum", "Granulating drum", "Granulation."], ["strand", "To strand", "Charging."]],
      eq: ["Intensive mixer", "Drum"], par: [["Mixer speed", "High"]], pro: ["Handles fine ore"], con: ["Wear of mixer tools"], ops: ["Moisture"], mnt: ["Tool wear"], saf: ["Rotating parts"], vid: ["intensive mixer sinter plant"] }
  ],
  ignition: [
    { id: "line", n: "Line / multi-slit burner hood", tag: "Rows of burners across the strand width give an even flame band",
      what: "Burners arranged in lines (or multi-slit) across the strand width create an even, short flame on the bed surface; modern design saves fuel.",
      flow: [["gas", "Gas & air", "Fuel gas and air supplied."], ["burner", "Burner rows", "Even flame across width."], ["strand", "Bed surface", "Top layer ignited at 1,100-1,200 °C."]],
      eq: ["Line burners", "Hood", "Flame scanners"], par: [["Ignition fuel", "0.04-0.06 GJ/t"]], pro: ["Even ignition, low fuel"], con: ["Burner cleaning needed"], ops: ["Flame pattern"], mnt: ["Burner tips"], saf: ["CO, flame failure"], vid: ["sinter ignition hood burner"] },
    { id: "bfg", n: "BF gas fired hood", tag: "Lean blast furnace gas is the only fuel for ignition",
      what: "Many Indian plants use BF gas only. Lower calorific value needs larger flows and good air preheat to reach ignition temperature.",
      flow: [["gas", "BF gas", "Lean gas (about 750-850 kcal/Nm³)."], ["fan", "Air", "Combustion air (preheated if possible)."], ["burner", "Burners", "Flame on bed."], ["strand", "Bed", "Ignition."]],
      eq: ["BF gas line, seals", "Burners"], par: [["Gas CV", "About 750-850 kcal/Nm³"]], pro: ["Uses plant gas"], con: ["CO hazard, lower flame temperature"], ops: ["Gas pressure watch"], mnt: ["Gas valves"], saf: ["CO-rich gas"], vid: ["sinter ignition blast furnace gas"] }
  ],
  strand: [
    { id: "dl", n: "Straight-line (Dwight-Lloyd) machine", tag: "Pallets travel in a straight line on an endless loop",
      what: "The common type: pallets run on rails from feed end to discharge end and return underneath. Windboxes below pull air down through the bed.",
      flow: [["bin", "Charging", "Hearth layer + mix."], ["burner", "Ignition", "Top ignited."], ["strand", "Sintering", "Flame front moves down."], ["fan", "Windboxes / fan", "Air pulled down; gas to ESP."], ["crusher", "Discharge", "Cake falls and is crushed."]],
      eq: ["Pallets", "Sprockets", "Windboxes", "Main fan", "ESP"], par: [["Strand area", "Plant size (m²)"]], pro: ["Proven, large capacity"], con: ["Air leakage at seals"], ops: ["BTP control"], mnt: ["Pallets, seals"], saf: ["Moving pallets"], vid: ["dwight lloyd sinter machine animation"] },
    { id: "circ", n: "Circular sinter machine", tag: "Pallets move in a ring around the centre",
      what: "Compact ring-shaped strand. Lower air leakage due to fewer seals; used in some smaller plants.",
      flow: [["bin", "Charging", "Mix charged."], ["burner", "Ignition", "Ignited."], ["strand", "Ring strand", "Sintering around the ring."], ["crusher", "Discharge", "Tipping and crushing."]],
      eq: ["Circular trolley ring"], par: [["Leakage", "Lower"]], pro: ["Less leakage, compact"], con: ["Size limit"], ops: ["BTP"], mnt: ["Ring trolleys"], saf: ["Moving parts"], vid: ["circular sinter machine"] },
    { id: "egr", n: "Machine with waste gas recirculation", tag: "Part of the off-gas is returned to the bed to cut emissions and fuel",
      what: "A hood over part of the strand returns selected waste gas (e.g. EOS / selective recirculation). Reduces off-gas volume, dust, dioxins and fuel.",
      flow: [["strand", "Strand", "Sintering."], ["fan", "Recirculation fan", "Selected windbox gas returned."], ["pipe", "Hood", "Gas re-enters bed."], ["filter", "ESP / stack", "Less gas to clean."]],
      eq: ["Recirculation hood", "Fan"], par: [["Off-gas reduction", "Up to about 30-40%"]], pro: ["Less emissions, fuel"], con: ["O2 control needed"], ops: ["O2 above minimum in hood"], mnt: ["Hood seals"], saf: ["CO in recirculated gas"], vid: ["sinter waste gas recirculation"] }
  ],
  cooler: [
    { id: "circular", n: "Circular (annular) cooler", tag: "A rotating ring of trolleys under fan-blown air",
      what: "Hot sinter is fed into a rotating annular trough; fans blow air up through the bed. Hot air can be recovered.",
      flow: [["crusher", "Hot sinter", "From crusher."], ["cooler", "Annular cooler", "Rotates while air cools sinter."], ["fan", "Fans", "Air blown upwards."], ["screen", "Screens", "Cold sinter screened."]],
      eq: ["Ring trolleys", "Cooling fans", "Hoods for heat recovery"], par: [["Discharge temperature", "Below 120 °C"]], pro: ["Compact", "Heat recovery"], con: ["Seal leakage"], ops: ["Speed vs feed"], mnt: ["Trolleys"], saf: ["Hot sinter"], vid: ["sinter circular cooler"] },
    { id: "straight", n: "Straight-line cooler", tag: "A linear moving grate cools sinter after the machine",
      what: "Sinter travels on a straight cooling strand with fans. Easier heat recovery zoning.",
      flow: [["crusher", "Hot sinter", "Fed."], ["grate", "Linear cooler", "Moves along."], ["fan", "Fans", "Air."], ["screen", "Screens", "Product."]],
      eq: ["Linear cooler", "Fans"], par: [["Temperature", "Below 120 °C"]], pro: ["Heat recovery zoning"], con: ["Long"], ops: ["Bed depth"], mnt: ["Pallets"], saf: ["Hot sinter"], vid: ["straight line sinter cooler"] }
  ]
};
window.TYPES.pellet = {
  grind: [
    { id: "dry", n: "Dry grinding", tag: "Ore is dried first, then ground in a ball mill with air classification",
      what: "A rotary dryer reduces moisture to about 1-2%; a ball mill with air classifier and bag filter produces fine powder.",
      flow: [["bin", "Ore feed", "Ore fines."], ["dryer", "Dryer", "Moisture to 1-2%."], ["mill", "Ball mill", "Grinding."], ["filter", "Classifier + bag filter", "Fine product collected."], ["bin", "Product bin", "To mixing."]],
      eq: ["Dryer", "Ball mill", "Classifier", "Bag filter"], par: [["Blaine", "1,600-2,000 cm²/g"]], pro: ["No filtration"], con: ["Dryer fuel"], ops: ["Moisture, Blaine"], mnt: ["Liners, bags"], saf: ["Dust, hot dryer"], vid: ["dry grinding iron ore pellet plant"] },
    { id: "wet", n: "Wet grinding + filtration", tag: "Ore is ground as slurry and the water is pressed out in filters",
      what: "Ore is ground with water in a ball mill, classified by hydrocyclones, thickened and filtered (pressure or vacuum filters) to about 8.5-9.5% moisture.",
      flow: [["bin", "Ore feed", "Ore + water."], ["mill", "Ball mill (wet)", "Slurry grinding."], ["tank", "Hydrocyclone + thickener", "Classification, thickening."], ["filter", "Filter press", "Cake at 8.5-9.5% moisture."], ["bin", "Cake bin", "To mixing."]],
      eq: ["Wet ball mill", "Hydrocyclones", "Thickener", "Filters"], par: [["Filter cake moisture", "8.5-9.5%"]], pro: ["No dryer", "Good for beneficiated ore"], con: ["Filter cloth upkeep"], ops: ["Slurry density"], mnt: ["Cloths, pumps"], saf: ["Slurry pressure"], vid: ["wet grinding filter press pellet plant"] },
    { id: "hpgr", n: "HPGR / roller press", tag: "Two high-pressure rolls raise fineness and surface area",
      what: "A high-pressure grinding roll crushes particles between two rolls, creating cracks and fines; often used after the ball mill to raise Blaine.",
      flow: [["bin", "Feed", "Ground ore."], ["crusher", "HPGR", "High-pressure rolls."], ["bin", "Product", "Higher Blaine."]],
      eq: ["HPGR rolls", "Hydraulics"], par: [["Blaine increase", "Several hundred cm²/g"]], pro: ["Energy efficient"], con: ["Roll stud wear"], ops: ["Pressure setting"], mnt: ["Roll surface"], saf: ["Pinch zone"], vid: ["HPGR iron ore pellet feed"] }
  ],
  balling: [
    { id: "disc", n: "Disc pelletizer", tag: "An inclined rotating pan classifies balls by itself",
      what: "An inclined disc rotates; balls grow and the largest roll over the rim. Self-classifying, easy to control.",
      flow: [["bin", "Mix feed", "Mix with bentonite."], ["water", "Water spray", "Moisture added."], ["disc", "Disc", "Balls grow and discharge."], ["screen", "Roller screen", "On-size balls to grate."]],
      eq: ["Disc", "Scrapers", "Water sprays"], par: [["Disc angle", "45-50°"]], pro: ["Self-classifying"], con: ["Many discs for big plants"], ops: ["Water, speed"], mnt: ["Scrapers, liner"], saf: ["Rotating disc"], vid: ["disc pelletizer iron ore"] },
    { id: "drum", n: "Balling drum", tag: "A long rotating drum with a screen in closed circuit",
      what: "A slightly inclined drum forms balls; a roller screen returns undersize. High capacity per unit; used in large plants.",
      flow: [["bin", "Feed", "Mix."], ["drum", "Balling drum", "Balls form while rolling."], ["screen", "Roller screen", "Undersize returned."], ["grate", "To grate", "On-size balls."]],
      eq: ["Drum", "Roller screen", "Recirculation belt"], par: [["Recirculating load", "100-200%"]], pro: ["High capacity"], con: ["High recirculation"], ops: ["Feed and water"], mnt: ["Drum scraper"], saf: ["Rotating drum"], vid: ["balling drum pellet plant"] }
  ],
  grate: [
    { id: "gk", n: "Grate-kiln (travelling grate + kiln)", tag: "The grate only dries and preheats; firing happens in a rotary kiln",
      what: "Green balls are dried and preheated on a travelling grate, then fired in a rotary kiln and cooled in an annular cooler.",
      flow: [["disc", "Green balls", "On-size balls."], ["grate", "Travelling grate", "UDD, DDD, TPH, PH zones."], ["kiln", "Rotary kiln", "Firing at 1,250-1,320 °C."], ["cooler", "Annular cooler", "Cooling and heat recovery."]],
      eq: ["Grate", "Kiln", "Annular cooler"], par: [["PH strength", "Above 50 kg"]], pro: ["Uniform firing, good quality"], con: ["Kiln accretion"], ops: ["Zone temperatures"], mnt: ["Grate plates"], saf: ["Hot gas"], vid: ["grate kiln pellet plant animation"] },
    { id: "sg", n: "Straight grate", tag: "The whole drying, firing and cooling happens on one long grate",
      what: "A single long travelling grate carries a stationary bed through drying, firing and cooling zones. Needs a hearth layer of fired pellets.",
      flow: [["disc", "Green balls", "With hearth & side layer."], ["grate", "Drying zones", "Up and down draft drying."], ["burner", "Firing zone", "Burner hoods fire the bed."], ["fan", "Cooling zones", "Air cools pellets; heat recycled."]],
      eq: ["Long grate", "Burner hoods", "Process fans"], par: [["Hearth layer", "Needed"]], pro: ["No kiln, very large capacity"], con: ["Bed top/bottom quality difference"], ops: ["Fan balance"], mnt: ["Grate cars"], saf: ["Hot gas"], vid: ["straight grate pelletizing animation"] }
  ],
  kiln: [
    { id: "coal", n: "Coal-fired kiln", tag: "Pulverised coal burner at the discharge end",
      what: "Coal is ground and blown into the kiln burner. Cheap fuel but coal ash can cause accretion rings.",
      flow: [["mill", "Coal mill", "Coal ground."], ["burner", "Burner", "Coal flame."], ["kiln", "Kiln", "Firing."], ["cooler", "Cooler", "Secondary air back to kiln."]],
      eq: ["Coal mill", "Burner"], par: [["Coal ash", "Low preferred"]], pro: ["Cheap fuel"], con: ["Accretion, dust explosion risk"], ops: ["Flame shape"], mnt: ["Burner tip"], saf: ["Coal dust"], vid: ["rotary kiln coal burner"] },
    { id: "gas", n: "Gas / oil-fired kiln", tag: "Burns natural gas, producer gas or fuel oil",
      what: "Gas or oil flame is cleaner; less accretion. Fuel cost may be higher.",
      flow: [["gas", "Fuel gas / oil", "Supplied."], ["burner", "Burner", "Clean flame."], ["kiln", "Kiln", "Firing."]],
      eq: ["Gas train", "Burner"], par: [["Flame length", "Adjustable"]], pro: ["Clean, less rings"], con: ["Fuel cost"], ops: ["Burner settings"], mnt: ["Gas train"], saf: ["Gas leak"], vid: ["gas fired rotary kiln"] }
  ]
};
window.TYPES.coke = {
  battery: [
    { id: "top", n: "Top-charged by-product battery", tag: "Coal is dropped through holes in the oven roof",
      what: "A charging car on the battery top drops loose coal through charging holes; tall ovens (up to 7-8 m). Gas goes to the by-product plant.",
      flow: [["bin", "Coal tower", "Blended coal."], ["car", "Charging car", "Charges through roof holes."], ["oven", "Ovens", "Carbonisation 16-24 h."], ["car", "Pusher", "Pushes coke."], ["gas", "Raw gas", "To by-product plant."]],
      eq: ["Charging car", "Pusher", "Guide car", "Collecting main"], par: [["Bulk density", "About 0.72-0.78 t/m³"]], pro: ["Large ovens"], con: ["Needs good coking coal"], ops: ["Smokeless charging"], mnt: ["Car maintenance"], saf: ["Battery top gas"], vid: ["top charged coke oven battery animation"] },
    { id: "stamp", n: "Stamp-charged battery", tag: "Coal is compacted into a cake and pushed in from the side",
      what: "Fine wet coal is stamped into a dense cake in a box and inserted from the pusher side. Higher density lets weaker coals make good coke. Common in India.",
      flow: [["bin", "Fine coal", "About 90% below 3.2 mm, 9-11% moisture."], ["crusher", "Stamping machine", "Coal stamped into a cake."], ["car", "SCP machine", "Cake inserted from side."], ["oven", "Oven", "Carbonisation 22-26 h."], ["car", "Push", "Coke pushed out."]],
      eq: ["Stamping machine", "Stamping-charging-pushing (SCP) machine"], par: [["Cake density", "About 1.0-1.15 t/m³"]], pro: ["Uses cheaper coals"], con: ["Cake collapse risk"], ops: ["Cake stability"], mnt: ["Stamper hammers"], saf: ["Cake collapse, door handling"], vid: ["stamp charging coke oven battery"] },
    { id: "nr", n: "Non-recovery / heat-recovery ovens", tag: "Volatiles burn inside the oven; heat makes steam and power",
      what: "Horizontal ovens under slight negative pressure. Volatile matter burns above the coal and in sole flues; hot flue gas goes to waste heat boilers. No by-product plant.",
      flow: [["car", "Charging", "Coal (often stamped) charged."], ["oven", "Oven", "Volatiles burn in crown and sole flues."], ["stack", "Hot gas", "To waste heat boiler."], ["steam", "Power", "Steam to turbine."], ["car", "Push & quench", "Coke pushed and quenched."]],
      eq: ["Horizontal ovens", "Sole flues", "Waste heat boilers"], par: [["Coking time", "About 48-72 h"]], pro: ["No by-product effluents", "Power generation"], con: ["Large area"], ops: ["Draft control"], mnt: ["Oven crowns"], saf: ["Hot gas ducts"], vid: ["heat recovery coke oven animation"] }
  ],
  quench: [
    { id: "wet", n: "Conventional wet quenching", tag: "Water sprayed from a tower over the car",
      what: "Quench car under tower; water spray for 60-120 s; coke drains on the wharf.",
      flow: [["car", "Quench car", "Hot coke."], ["water", "Tower spray", "Water quench."], ["steam", "Steam", "Rises through tower baffles."], ["conveyor", "Wharf", "Coke drains and goes to screens."]],
      eq: ["Quench tower, baffles", "Pumps, settling pond"], par: [["Moisture", "Below 5%"]], pro: ["Simple"], con: ["Steam, dust"], ops: ["Quench time"], mnt: ["Nozzles"], saf: ["Steam"], vid: ["coke wet quenching tower"] },
    { id: "csq", n: "Coke stabilisation quenching (CSQ)", tag: "Water floods from below and above for fast, uniform quenching",
      what: "A special quench car holds coke deeper; water is applied from top and bottom. More uniform moisture and less dust.",
      flow: [["car", "CSQ car", "Deep coke bed."], ["water", "Top + bottom water", "Fast quench."], ["conveyor", "Wharf", "Stable coke."]],
      eq: ["CSQ car", "Water system"], par: [["Moisture", "Stable"]], pro: ["Stronger, uniform coke"], con: ["Special car"], ops: ["Water sequence"], mnt: ["Car nozzles"], saf: ["Steam"], vid: ["coke stabilization quenching"] },
    { id: "cdq", n: "Coke dry quenching (CDQ)", tag: "Inert gas cools coke in a closed chamber and makes steam",
      what: "Red coke is lifted into a chamber; circulating inert gas cools it to about 200 °C; the hot gas raises steam in a boiler for power.",
      flow: [["car", "Bucket car", "Red coke."], ["oven", "CDQ chamber", "Coke cooled by gas."], ["fan", "Circulating fan", "Inert gas loop."], ["steam", "Boiler", "Steam & power."], ["conveyor", "Discharge", "Dry coke."]],
      eq: ["Chamber", "Boiler", "Circulating fan", "Dust catchers"], par: [["Coke out", "About 200 °C"]], pro: ["CSR +2-4", "Energy recovery"], con: ["Cost, complexity"], ops: ["Gas composition"], mnt: ["Boiler, chamber"], saf: ["CO/H2 explosion, asphyxiation"], vid: ["coke dry quenching CDQ animation"] }
  ],
  byproduct: [
    { id: "as", n: "Ammonium sulphate route", tag: "Ammonia is absorbed in sulphuric acid to make fertiliser",
      what: "Gas passes a saturator with sulphuric acid; ammonia forms ammonium sulphate crystals, which are centrifuged and dried.",
      flow: [["gas", "Raw gas", "From PGC/ETP."], ["tank", "Saturator", "NH3 + H2SO4."], ["drum", "Centrifuge & dryer", "Crystals."], ["product", "Fertiliser", "Ammonium sulphate."]],
      eq: ["Saturator", "Centrifuge", "Dryer"], par: [["Acid strength", "Plant spec"]], pro: ["Saleable product"], con: ["Acid handling"], ops: ["Acid level"], mnt: ["Corrosion"], saf: ["Acid burns"], vid: ["ammonium sulphate coke oven by product"] },
    { id: "strip", n: "Ammonia stripping & incineration", tag: "Ammonia is washed out with water, stripped by steam and destroyed",
      what: "Water washes NH3 out of the gas; a steam stripper removes it from the liquor; ammonia vapour is cracked or burnt (often with H2S to sulphur in a Claus unit).",
      flow: [["gas", "Raw gas", "Gas."], ["water", "NH3 scrubber", "Washed."], ["tank", "Stripper", "Steam strips NH3."], ["burner", "Cracker / Claus", "NH3 destroyed, S recovered."]],
      eq: ["Scrubbers", "Stripper", "Cracker / Claus"], par: [["Clean gas NH3", "Low"]], pro: ["No acid"], con: ["Complex"], ops: ["Steam ratio"], mnt: ["Stripper trays"], saf: ["H2S, NH3"], vid: ["ammonia stripping coke oven gas"] }
  ],
  screen: [
    { id: "vib", n: "Vibrating screens", tag: "Electric exciters shake a deck to separate sizes",
      what: "Single or double deck vibrating screens split BF coke, nut coke and breeze.",
      flow: [["conveyor", "Coke", "From wharf."], ["screen", "Vibrating screen", "Sizing."], ["bin", "Bins", "BF coke, nut coke, breeze."]],
      eq: ["Screens", "Exciters"], par: [["Cut sizes", "25 and 10 mm"]], pro: ["Common"], con: ["Panel wear"], ops: ["Feed rate"], mnt: ["Decks"], saf: ["Vibration, dust"], vid: ["coke screening plant vibrating screen"] },
    { id: "roll", n: "Roller (disc) screens", tag: "Rotating shafts with discs move coke gently",
      what: "Rotating discs carry oversize forward while fines fall through; gentle, less degradation and no blinding with wet coke.",
      flow: [["conveyor", "Coke", "Feed."], ["screen", "Roller screen", "Discs rotate."], ["bin", "Bins", "Sized coke."]],
      eq: ["Disc shafts", "Drives"], par: [["Gap", "Set to cut size"]], pro: ["Gentle, no blinding"], con: ["Disc wear"], ops: ["Gap check"], mnt: ["Disc replacement"], saf: ["Rotating shafts"], vid: ["roller screen coke"] }
  ]
};
