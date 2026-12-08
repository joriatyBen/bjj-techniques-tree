// Belt indicates when the technique is typically introduced/becomes relevant
// Based on IBJJF rules, common curricula, and general BJJ pedagogy
//
// Shape: root → 6 areas (`id`, display name/intro live in i18n.js) → optional
// groups (`n`, `c`) → techniques (`n`, `b`). Max three levels below the root.
// Technique names are the keys of descriptions.js and grapplemapMapping.js.
const tree = {
  n: "BJJ Techniques",
  c: [
    { id: "standing", c: [
      { n: "Takedowns", c: [
        { n: "Double Leg", b: "W" }, { n: "Single Leg", b: "W" },
        { n: "O Soto Gari", b: "W" }, { n: "O Goshi", b: "W" },
        { n: "Seoi Nage", b: "B" }, { n: "Tani Otoshi", b: "B" },
        { n: "Sprawl", b: "W" }
      ]},
      { n: "Guard Pulls", c: [
        { n: "Pulling Guard", b: "W" }, { n: "Jump To Guard", b: "P" }
      ]},
      { n: "Grips & Clinch", c: [
        { n: "Collar Tie", b: "W" }, { n: "Overhook", b: "W" }, { n: "Underhook", b: "W" },
        { n: "Pinch Grip Tie", b: "B" }, { n: "Front Bear Hug", b: "W" }, { n: "Rear Bear Hug", b: "W" },
        { n: "Gable Grip", b: "W" }, { n: "S-Grip", b: "W" }, { n: "Figure Four Grip", b: "W" },
        { n: "Calm Hand Grip (5 finger)", b: "W" }, { n: "4 Finger Grip", b: "B" },
        { n: "Biceps Control", b: "B" }, { n: "Nelson Hold", b: "B" }
      ]}
    ]},
    { id: "positions", c: [
      { n: "Closed Guard", c: [
        { n: "Closed Guard", b: "W" }, { n: "High Guard", b: "B" }, { n: "Rubber Guard", b: "P" },
        { n: "Meat Hook", b: "P" }, { n: "New School", b: "P" },
        { n: "Shawn Williams Guard", b: "P" }, { n: "Prison Guard", b: "P" }
      ]},
      { n: "Open Guard", c: [
        { n: "Open Guard", b: "W" }, { n: "Sitting Guard", b: "B" }, { n: "Butterfly Guard", b: "B" },
        { n: "De La Riva Guard", b: "B" }, { n: "Spider Guard", b: "B" }, { n: "Lasso Guard", b: "B" },
        { n: "Cross Guard", b: "P" }, { n: "Criss Guard", b: "P" }, { n: "Grasshopper Guard", b: "P" },
        { n: "Octopus Guard", b: "P" }, { n: "Leghook Guard", b: "P" }, { n: "Upside Down Guard", b: "P" },
        { n: "X-Guard", b: "P" }, { n: "50/50 Guard", b: "P" }, { n: "Donkey Guard", b: "Bk" }
      ]},
      { n: "Half Guard", c: [
        { n: "Half Guard", b: "W" }, { n: "Half Butterfly", b: "B" }, { n: "Z-Guard", b: "B" },
        { n: "Sitting Half Guard", b: "B" }, { n: "Deep Half Guard", b: "P" },
        { n: "Double Triangle Half Guard", b: "P" }, { n: "Instep Guard", b: "P" }
      ]},
      { n: "Top Pins", c: [
        { n: "Mount", b: "W" }, { n: "S-Mount", b: "B" }, { n: "Grapevine Mount", b: "W" },
        { n: "Cowboy Walk (from Mount)", b: "B" }, { n: "Side Control", b: "W" },
        { n: "Scarf Hold / Kesa Gatame", b: "W" }, { n: "North South", b: "W" },
        { n: "Knee On Belly", b: "W" }, { n: "Wrestler's Cradle", b: "B" }
      ]},
      { n: "Back", c: [
        { n: "Back Control", b: "W" }, { n: "Body Lock", b: "B" }, { n: "Body Triangle", b: "P" },
        { n: "Back Take from Front", b: "B" }, { n: "Back Take from Turtle", b: "B" },
        { n: "Back Take from North-South", b: "B" }
      ]},
      { n: "Turtle", c: [
        { n: "Turtle", b: "W" }, { n: "Crucifix", b: "P" }
      ]}
    ]},
    { id: "sweeps", c: [
      { n: "From Closed Guard", c: [
        { n: "Scissor Sweep", b: "W" }, { n: "Hip Bump Sweep", b: "W" },
        { n: "Flower Sweep", b: "B" }, { n: "Kimura Sweep", b: "B" }
      ]},
      { n: "From Open Guard", c: [
        { n: "Elevator Sweep", b: "B" }, { n: "Sit-up Guard Sweep", b: "B" }, { n: "Foot Lift Sweep", b: "B" },
        { n: "Knee Grip Sweep", b: "B" }, { n: "Shin Sweep", b: "B" }, { n: "Spider Guard Sweep", b: "P" }
      ]},
      { n: "From Half Guard", c: [
        { n: "Old School Sweep", b: "P" }, { n: "Reverse Sweep", b: "P" }
      ]}
    ]},
    { id: "passes", c: [
      { n: "Knee Slide Guard Pass", b: "W" }, { n: "Stack Pass", b: "B" },
      { n: "Arm Behind Back Pass", b: "P" }, { n: "Cart Wheel Guard Pass", b: "P" },
      { n: "Margarida Guard Pass", b: "P" }, { n: "Walid Ismail Butterfly Guard Pass", b: "P" },
      { n: "No-Hand Pass", b: "Br" }
    ]},
    { id: "escapes", c: [
      { n: "Bridge and Roll / Upa", b: "W" }, { n: "Hook and Roll (from Side Mount)", b: "W" },
      { n: "Wrestler's Sit Out (from Turtle)", b: "W" }, { n: "Climb the Ladder", b: "B" },
      { n: "Jail Break", b: "B" }, { n: "Monkey Roll", b: "P" }, { n: "Cartwheel", b: "P" },
      { n: "Wheelbarrow Escape", b: "P" }
    ]},
    { id: "submissions", c: [
      { n: "Chokes", c: [
        { n: "Rear Naked Choke / Mata Leon", b: "W" }, { n: "Triangle Choke", b: "W" },
        { n: "Guillotine Choke", b: "W" }, { n: "Cross Choke", b: "W" }, { n: "Throat Push Choke", b: "W" },
        { n: "Arm Triangle Choke", b: "B" }, { n: "Ezequiel", b: "B" },
        { n: "Clock Choke / Okuri Eri Jime", b: "B" }, { n: "Gable Grip Choke", b: "B" },
        { n: "Reverse Clock Choke", b: "P" }, { n: "Arm Trap Triangle", b: "P" },
        { n: "Anaconda Choke", b: "P" }, { n: "Brabo / D'arce Choke", b: "P" },
        { n: "Baseball / Watts Choke", b: "P" }, { n: "Loop Choke", b: "P" },
        { n: "North-South Choke", b: "P" }, { n: "Peruvian Necktie", b: "P" },
        { n: "Gator Roll Choke", b: "P" }, { n: "Gift Wrap Choke", b: "P" },
        { n: "Ninja Gi Choke", b: "P" }, { n: "Shaolin Gi Choke", b: "P" },
        { n: "Sneaky Lapel Choke", b: "P" }, { n: "Von Flue Choke", b: "P" },
        { n: "Paper Cutter / Gut Wrench", b: "P" }, { n: "Cervical Choke", b: "Br" },
        { n: "Gogoplata", b: "Br" }, { n: "Locoplata", b: "Br" },
        { n: "Kervat / Monty Python", b: "Br" }, { n: "Gearlock", b: "Br" }
      ]},
      { n: "Arm Locks", c: [
        { n: "Armbar / Juji-gatame", b: "W" }, { n: "Kimura / Gyaku Ude-garami", b: "W" },
        { n: "Americana", b: "W" }, { n: "Omoplata / Sankaku-garami", b: "B" },
        { n: "Hammerlock", b: "B" }, { n: "Chicken Wing", b: "B" }, { n: "Flying Armbar", b: "P" },
        { n: "Paintbrush Arm Lock", b: "P" }, { n: "Wrist Lock", b: "P" },
        { n: "Elvis Armbar", b: "Br" }, { n: "Migliarese Armbar", b: "Br" }, { n: "Biceps Slicer", b: "Br" }
      ]},
      { n: "Leg Locks", c: [
        { n: "Straight Ankle Lock", b: "B" }, { n: "Kneebar", b: "Br" }, { n: "Toe Hold", b: "Br" },
        { n: "Heel Hook", b: "Br" }, { n: "Calf Crank", b: "Br" }, { n: "Leg Slicer", b: "Br" },
        { n: "Banana Split", b: "Br" }
      ]},
      { n: "Neck & Spine", c: [
        { n: "Can Opener", b: "B" }, { n: "Twister", b: "Br" }, { n: "Cattle Catch", b: "Br" },
        { n: "Bas Rutten Neck Crank", b: "Br" }, { n: "Boston Crab", b: "Br" }
      ]}
    ]}
  ]
};

export default tree;
