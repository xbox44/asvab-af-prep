window.EXAMS = {
  afqt: {
    title: "AFQT",
    kicker: "Enlistment score",
    fullN: 32,
    fullMin: 70,
    focusN: 16,
    focusMin: 35,
    pass: 0.7,
    summary: "Word Knowledge, Paragraph Comprehension, Arithmetic Reasoning, and Mathematics Knowledge. These four subtests become the AFQT percentile the Air Force uses for enlistment eligibility."
  },
  technical: {
    title: "Technical",
    kicker: "MAGE subtests",
    fullN: 30,
    fullMin: 30,
    focusN: 16,
    focusMin: 20,
    pass: 0.7,
    summary: "General Science, Electronics Information, Auto Information, Shop Information, Mechanical Comprehension, and Assembling Objects. These feed Air Force job composites. They do not enter the AFQT."
  }
};

window.TOPICS = {
  afqt: [
    { id: "wk", short: "WK", label: "Word Knowledge", weight: 15 / 55, sectionN: 12, paceSec: 36, official: "15 scored questions, 9 minutes", source: "CAT-ASVAB Word Knowledge" },
    { id: "pc", short: "PC", label: "Paragraph Comprehension", weight: 10 / 55, sectionN: 8, paceSec: 162, official: "10 scored questions, 27 minutes", source: "CAT-ASVAB Paragraph Comprehension" },
    { id: "ar", short: "AR", label: "Arithmetic Reasoning", weight: 15 / 55, sectionN: 10, paceSec: 220, official: "15 scored questions, 55 minutes", source: "CAT-ASVAB Arithmetic Reasoning" },
    { id: "mk", short: "MK", label: "Mathematics Knowledge", weight: 15 / 55, sectionN: 10, paceSec: 124, official: "15 scored questions, 31 minutes", source: "CAT-ASVAB Mathematics Knowledge" }
  ],
  technical: [
    { id: "gs", short: "GS", label: "General Science", weight: 15 / 80, sectionN: 10, paceSec: 48, official: "15 scored questions, 12 minutes", source: "CAT-ASVAB General Science" },
    { id: "ei", short: "EI", label: "Electronics Information", weight: 15 / 80, sectionN: 10, paceSec: 40, official: "15 scored questions, 10 minutes", source: "CAT-ASVAB Electronics Information" },
    { id: "auto", short: "AI", label: "Auto Information", weight: 10 / 80, sectionN: 8, paceSec: 42, official: "10 scored questions, 7 minutes", source: "CAT-ASVAB Auto Information" },
    { id: "shop", short: "SI", label: "Shop Information", weight: 10 / 80, sectionN: 8, paceSec: 36, official: "10 scored questions, 6 minutes", source: "CAT-ASVAB Shop Information" },
    { id: "mc", short: "MC", label: "Mechanical Comprehension", weight: 15 / 80, sectionN: 10, paceSec: 88, official: "15 scored questions, 22 minutes", source: "CAT-ASVAB Mechanical Comprehension" },
    { id: "ao", short: "AO", label: "Assembling Objects", weight: 15 / 80, sectionN: 8, paceSec: 72, official: "15 scored questions, 18 minutes", source: "CAT-ASVAB Assembling Objects" }
  ]
};

window.MAGE = [
  {
    id: "M",
    name: "Mechanical",
    parts: "Arithmetic Reasoning, Auto & Shop, Mechanical Comprehension, and Verbal Expression (Word Knowledge + Paragraph Comprehension)",
    inputs: [
      { id: "ar", label: "Arithmetic Reasoning", topics: ["ar"] },
      { id: "as", label: "Auto & Shop", topics: ["auto", "shop"] },
      { id: "mc", label: "Mechanical Comprehension", topics: ["mc"] },
      { id: "ve", label: "Verbal Expression", topics: ["wk", "pc"] }
    ]
  },
  {
    id: "A",
    name: "Administrative",
    parts: "Mathematics Knowledge and Verbal Expression",
    inputs: [
      { id: "ve", label: "Verbal Expression", topics: ["wk", "pc"] },
      { id: "mk", label: "Mathematics Knowledge", topics: ["mk"] }
    ]
  },
  {
    id: "G",
    name: "General",
    parts: "Arithmetic Reasoning and Verbal Expression",
    inputs: [
      { id: "ve", label: "Verbal Expression", topics: ["wk", "pc"] },
      { id: "ar", label: "Arithmetic Reasoning", topics: ["ar"] }
    ]
  },
  {
    id: "E",
    name: "Electronics",
    parts: "Arithmetic Reasoning, Electronics Information, General Science, and Mathematics Knowledge",
    inputs: [
      { id: "ar", label: "Arithmetic Reasoning", topics: ["ar"] },
      { id: "mk", label: "Mathematics Knowledge", topics: ["mk"] },
      { id: "ei", label: "Electronics Information", topics: ["ei"] },
      { id: "gs", label: "General Science", topics: ["gs"] }
    ]
  }
];

window.FACTS = {
  afqtHs: 31,
  afqtGed: 50,
  scoreYears: 2,
  retest: "One month before a second attempt, another month before a third, then six months.",
  afqtPage: "https://www.airforce.com/asvab",
  catPage: "https://www.officialasvab.com/applicants/what-to-expect/",
  scorePage: "https://www.officialasvab.com/applicants/cat-asvab/"
};

// Line scores from DAFECD, 31 October 2025, Attachment 4 (MAGE percentiles).
// A composite shared by several jobs is one gate with a level per minimum.
window.CAREERS = {
  asOf: "31 October 2025",
  directory: "Department of the Air Force Enlisted Classification Directory, Attachment 4",
  sourceUrl: "https://tmd.texas.gov/Data/Sites/1/media/tmd-jobs/ang-dsg-vacancy/fy26/quarter-1/5763-dafecd--31-october-25-v2.5-final.pdf",
  tracks: [
    {
      id: "flight",
      name: "Flight crew",
      summary: "Enlisted aircrew. Mobility and special-mission flying jobs share a Mechanical minimum. Multi-domain aircrew uses Electronics. Executive airlift needs Mechanical and Administrative together, and the major command sets hiring.",
      jobs: [
        {
          afsc: "1A1X2",
          title: "Mobility Force Aviator",
          detail: "Loadmaster, boom operator, and flight engineer on mobility aircraft",
          gates: [{ id: "M", min: 60 }]
        },
        {
          afsc: "1A1X3",
          title: "Special Mission Aviator",
          detail: "Flight engineer, loadmaster, and aerial gunner on special-mission aircraft",
          gates: [{ id: "M", min: 60 }]
        },
        {
          afsc: "1A1X4",
          title: "Multi-Domain Operations Aviator",
          detail: "Airborne mission systems, sensors, and battle management",
          gates: [{ id: "E", min: 65 }]
        },
        {
          afsc: "1A1X8",
          title: "Executive Mission Aviator",
          detail: "Executive airlift crew. The major command sets who can be hired",
          gates: [{ id: "M", min: 60 }, { id: "A", min: 50 }]
        }
      ]
    },
    {
      id: "avionics",
      name: "Avionics",
      summary: "Flightline integrated avionics uses an Electronics minimum of 65. The avionics test station uses 70.",
      jobs: [
        {
          afsc: "2A3X4",
          title: "Fighter Aircraft Integrated Avionics",
          detail: "A-10, U-2, F-15, and F-16 avionics",
          gates: [{ id: "E", min: 65 }]
        },
        {
          afsc: "2A3X5",
          title: "Advanced Fighter Aircraft Integrated Avionics",
          detail: "F-22 and F-35 avionics",
          gates: [{ id: "E", min: 65 }]
        },
        {
          afsc: "2A9X4",
          title: "Heavy Aircraft Integrated Avionics",
          detail: "Airlift, bomber, tanker, vertical-lift, and special-mission avionics",
          gates: [{ id: "E", min: 65 }]
        },
        {
          afsc: "2A2X1",
          title: "MHU-139 Electrical, Environmental and Avionics Technician",
          detail: "Communication, navigation, and mission systems on the MHU-139",
          gates: [{ id: "E", min: 65 }]
        },
        {
          afsc: "2A0X1",
          title: "Avionics Test Station, Components, and Electronic Warfare Systems",
          detail: "Bench test stations, avionics components, and electronic warfare systems",
          gates: [{ id: "E", min: 70 }]
        }
      ]
    }
  ]
};

window.STUDY_NOTES = {
  wk: {
    title: "Word Knowledge",
    facts: [
      "Most items ask for the closest meaning: a synonym, or the sense of a word in one sentence.",
      "Read the whole sentence before you pick. A familiar word can be used in a less common sense.",
      "Reject a choice that is only related (a topic the word reminds you of) if it is not a synonym.",
      "Prefixes help when you do not know the word: un- and in- often negate, re- repeats, pre- is before, mis- is wrong.",
      "If two choices seem possible, the narrower one that could replace the word in the sentence is the one to keep."
    ],
    traps: [
      "A word that sounds like the stem (candid / candy, novice / novel) is often a distractor.",
      "Opposite meanings show up on purpose. Do not rush because the word feels familiar."
    ]
  },
  pc: {
    title: "Paragraph Comprehension",
    facts: [
      "The answer has to come from the passage. Outside knowledge that the passage never states is not the answer.",
      "Main idea is the point of the whole paragraph, not one detail and not the first sentence by default.",
      "A detail question uses words like “according to the passage.” Match the wording; do not upgrade it.",
      "An inference must be supported. “Suggests” is still tied to evidence, not a guess.",
      "For a word in context, the passage’s use wins over a dictionary meaning that does not fit."
    ],
    traps: [
      "A choice can be true in real life and still be wrong because the passage did not say it.",
      "“NOT supported” items: the correct choice is the one the passage does not back up. The other three are in the text."
    ]
  },
  ar: {
    title: "Arithmetic Reasoning",
    facts: [
      "Translate the story into an operation before you calculate. Write the units down.",
      "“Percent of” means multiply. A percent increase compares the change to the original, not to the new amount.",
      "If you are given the price after a percent increase, divide by 1 plus the rate. A 20% increase means divide by 1.20.",
      "Together-work problems add rates. A job in 6 hours is a rate of 1/6 of the job per hour.",
      "Fence posts and similar counts: number of spaces is length divided by spacing; posts including both ends are spaces plus one.",
      "Average is the sum divided by how many numbers you added. Do not average the averages unless the groups are the same size."
    ],
    traps: [
      "Subtracting the percent from the new price is not how you undo a markup.",
      "On a rate problem, dividing by the minutes instead of the hours (or the reverse) is the usual wrong answer sitting in the choices."
    ]
  },
  mk: {
    title: "Mathematics Knowledge",
    facts: [
      "Order of operations: parentheses, exponents, multiply and divide left to right, then add and subtract left to right.",
      "A negative times a negative is positive. Subtracting a negative is the same as adding.",
      "Triangle area is one-half base times height. Rectangle area is length times width. Perimeter walks the outside.",
      "Pythagorean theorem: a² + b² = c², and c is the hypotenuse, the side opposite the right angle.",
      "Angles in a triangle sum to 180°. A quadrilateral sums to 360°. Complementary angles sum to 90°. Supplementary angles sum to 180°.",
      "Slope is rise over run: (y2 − y1) / (x2 − x1). When you add fractions, get a common denominator first."
    ],
    traps: [
      "Forgetting the one-half in triangle area, or treating (x + 3)(x − 3) as x² + 9 instead of x² − 9.",
      "The square root symbol asks for the principal (non-negative) root. √81 is 9, not −9."
    ]
  },
  gs: {
    title: "General Science",
    facts: [
      "At sea level, water freezes at 0°C and boils at 100°C. At higher altitude, lower air pressure means a lower boiling point.",
      "Earth’s atmosphere is mostly nitrogen, then oxygen. Photosynthesis takes in carbon dioxide and releases oxygen.",
      "In a typical animal cell the genetic material is in the nucleus. Mitochondria release usable energy from food.",
      "Arteries carry blood away from the heart. That is the definition; it is not “always oxygen-rich,” because the pulmonary artery is the exception.",
      "pH below 7 is acidic, 7 is neutral, above 7 is basic. Burning is a chemical change. Melting ice is physical.",
      "Newton’s first law is inertia. The second is F = ma. The third is an equal and opposite reaction. Sound does not travel in a vacuum."
    ],
    traps: [
      "“Closest planet to the Sun” is Mercury, not Venus. The Sun is a star.",
      "Ice floats because solid water is less dense than liquid water, not because cold things are always lighter."
    ]
  },
  ei: {
    title: "Electronics Information",
    facts: [
      "Ohm’s law: voltage = current × resistance (V = IR). Power = voltage × current (P = VI).",
      "In series, current is the same everywhere and resistances add. In parallel, voltage is the same across each branch.",
      "Two equal resistors in parallel have an equivalent resistance of half of one of them.",
      "A fuse is a deliberate weak point that opens when current is too high. An open circuit draws no current. A short has very low resistance and high current.",
      "Direct current keeps one direction. Alternating current reverses. A diode conducts mainly one way. A capacitor stores charge.",
      "Copper is a conductor. Rubber and glass are insulators. A larger AWG number is a thinner wire. A voltmeter goes in parallel; an ammeter goes in series."
    ],
    traps: [
      "Using only one resistor’s value when the circuit has two resistors in series.",
      "Thinking parallel resistors add the way series resistors do. They do not."
    ]
  },
  auto: {
    title: "Auto Information",
    facts: [
      "A four-stroke cycle is intake, compression, power, exhaust. The spark fires near the end of compression, and the power stroke is the one that drives the piston down.",
      "The starter cranks the engine. Once it is running, the alternator recharges the battery. A typical car battery is 12 volts.",
      "Engine oil reduces friction. Coolant carries heat to the radiator. Antifreeze lowers the freezing point and raises the boiling point.",
      "On a disc brake, the pads squeeze the rotor. Brake fluid transmits force in a hydraulic brake system.",
      "A manual clutch disconnects the engine from the transmission. A differential lets the drive wheels turn at different speeds in a corner.",
      "Higher viscosity oil is thicker. Tire tread channels water and provides grip."
    ],
    traps: [
      "Mixing up the starter and the alternator. One cranks; the other charges.",
      "Calling the compression stroke the power stroke because both can have the valves closed. Power is the stroke with ignition driving the piston."
    ]
  },
  shop: {
    title: "Shop Information",
    facts: [
      "A Phillips screwdriver has a cross-head tip. A slotted screwdriver has one flat blade. A cross-head tip is sometimes called a cross slot. It is still a screwdriver.",
      "A hacksaw cuts metal. A crosscut saw cuts wood across the grain. A rip saw cuts with the grain. A crosscut saw is not a Phillips screwdriver.",
      "A higher sandpaper grit number is a finer grit. A center punch marks metal so a drill bit does not walk.",
      "A tap cuts internal threads. A die cuts external threads. A C-clamp holds work to the bench.",
      "A level checks horizontal and plumb. A combination square can check 90 degrees.",
      "Wear eye protection in the shop. Pliers grip; a wrench is the tool that should turn a hex nut."
    ],
    traps: [
      "“Higher grit” does not mean more aggressive. It means finer.",
      "Tap and die are easy to swap. Internal threads: tap. External threads: die.",
      "Cross-head and crosscut are different tools. Cross-head is the Phillips tip. Crosscut is the wood saw."
    ]
  },
  mc: {
    title: "Mechanical Comprehension",
    facts: [
      "A first-class lever has the fulcrum between the effort and the load (a seesaw). Ideal effort × effort arm = load × load arm.",
      "A second-class lever has the load between the fulcrum and the effort (a wheelbarrow). Ideal mechanical advantage is greater than 1.",
      "A third-class lever has the effort between the fulcrum and the load (tweezers). You use more force than the load and gain movement.",
      "A single fixed pulley changes direction only. Ideal mechanical advantage is 1. A movable pulley supported by two strands has an ideal mechanical advantage of 2.",
      "External gears turn in opposite directions. Speed is inverse to the number of teeth: a 10-tooth gear driving a 40-tooth gear turns the large gear at one-fourth the speed.",
      "Pressure = force / area. A longer, gentler ramp needs less force to reach the same height. A lower center of gravity is more stable. Friction opposes sliding."
    ],
    traps: [
      "Multiplying teeth instead of dividing when you want the driven gear’s speed.",
      "Forgetting that external gears reverse direction, so “same rpm, same direction” is wrong even when the sizes match."
    ]
  },
  ao: {
    title: "Assembling Objects",
    facts: [
      "Match the marked points first. A correct join puts the marks together; a near miss that only looks compact is still wrong.",
      "Rotation turns a shape. Reflection flips it. A flip is not a rotation, even when the outline looks familiar.",
      "Clockwise from 12 is toward 3. A 180° turn points the opposite way: 12 goes to 6, 3 goes to 9, up goes to down.",
      "A 90° clockwise turn sends up to the right, right to down, down to the left, and left to up.",
      "Two squares joined along a full edge make a rectangle that is not a square. Overlap is not a join along an edge."
    ],
    traps: [
      "Picking the assembly that touches, but at the wrong marks.",
      "Treating a mirror image as “close enough” when the marks only match after a flip the problem did not allow."
    ]
  }
};

// Free ASVAB lessons for the current focus: auto, shop tools, electronics, mechanical.
// A clip is offered after a session only when that subtest is under the 70% study target.
window.VIDEOS = {
  auto: [
    {
      title: "Engine strokes and injection",
      source: "ColfaxMath",
      minutes: 2,
      url: "https://www.youtube.com/watch?v=jl00uU8ZFYE&t=206s"
    },
    {
      title: "Auto and shop practice, from the first question",
      source: "Grammar Hero",
      minutes: 16,
      url: "https://www.youtube.com/watch?v=U_l5GBpCqyU&t=76s"
    }
  ],
  shop: [
    {
      title: "Which screwdriver fits a cross-shaped screw head",
      source: "Grammar Hero",
      minutes: 1,
      url: "https://www.youtube.com/watch?v=otxxSyBhZB4"
    },
    {
      title: "Hand tools, fasteners, and shop safety",
      source: "ColfaxMath",
      minutes: 2,
      url: "https://www.youtube.com/watch?v=jl00uU8ZFYE&t=61s"
    }
  ],
  ei: [
    {
      title: "Parallel resistance with Ohm's law",
      source: "Grammar Hero",
      minutes: 1,
      url: "https://www.youtube.com/watch?v=0Cpr4dqm8oo"
    },
    {
      title: "Electronics Information practice test",
      source: "Grammar Hero",
      minutes: 18,
      url: "https://www.youtube.com/watch?v=xrvlUNVCBak"
    }
  ],
  mc: [
    {
      title: "Levers, gears, pulleys, and the usual traps",
      source: "U.S. Military Test Prep",
      minutes: 6,
      url: "https://www.youtube.com/watch?v=dN4iJEaG6Dk"
    },
    {
      title: "Pulleys and levers",
      source: "Mometrix",
      minutes: 6,
      url: "https://www.youtube.com/watch?v=LVp5S2cILQ4&t=738s"
    }
  ]
};
