// Belt indicates when the technique is typically introduced/becomes relevant
// Based on IBJJF rules, common curricula, and general BJJ pedagogy
const tree = {
  n: "BJJ Techniques", b: null,
  c: [
    { n: "Takedowns", c: [
      { n: "Double Leg", b: "W" }, { n: "Single Leg", b: "W" },
      { n: "Judo Techniques", b: "B", c: [
        { n: "O Soto Gari", b: "W" }, { n: "O Goshi", b: "W" },
        { n: "Tani Otoshi", b: "B" }, { n: "Seoi Nage", b: "B" }
      ]},
      { n: "Pulling Guard", b: "W" }, { n: "Jump To Guard", b: "P" }
    ]},
    { n: "Positions", c: [
      { n: "Guard", c: [
        { n: "Half Guard", c: [
          { n: "Standard", b: "W" }, { n: "Half Butterfly", b: "B" },
          { n: "Double Triangle", b: "P" }, { n: "Deep Half Guard", b: "P" },
          { n: "Z-Guard", b: "B" }, { n: "X-Guard", b: "P" },
          { n: "Sitting Half Guard", b: "B" }, { n: "Instep Guard", b: "P" }
        ]},
        { n: "Open Guard", c: [
          { n: "Butterfly Guard", b: "B" }, { n: "Cross Guard", b: "P" },
          { n: "De La Riva Guard", b: "B" }, { n: "Criss Guard", b: "P" },
          { n: "Grasshopper Guard", b: "P" }, { n: "Lasso Guard", b: "B" },
          { n: "Octopus Guard", b: "P" },
          { n: "Sitting Open Guard", b: "B" }, { n: "Spider Guard", b: "B" },
          { n: "Standard Open Guard", b: "W" }, { n: "Turtle Position", b: "W" },
          { n: "Upside Down Guard", b: "P" }, { n: "Basic Closed Guard", b: "W" },
          { n: "High Guard", b: "B" }, { n: "Leghook Guard", b: "P" }
        ]},
        { n: "Closed Guard", c: [
          { n: "The Meat Hook", b: "P" }, { n: "The New School", b: "P" },
          { n: "Rubber Guard", b: "P" }, { n: "Shawn Williams Guard", b: "P" },
          { n: "50/50 Guard", b: "P" }, { n: "Donkey Guard", b: "Bk" }
        ]}
      ]},
      { n: "Mount", c: [
        { n: "Full Mount", b: "W", c: [
          { n: "S-Mount", b: "B" }, { n: "Full Hooks", b: "W" }
        ]},
        { n: "Back Mount", b: "W", c: [
          { n: "From Back", b: "W" }, { n: "From Front", b: "B" },
          { n: "Body Lock", b: "B" }, { n: "Body Triangle", b: "P" },
          { n: "Reversed", b: "P" }, { n: "Inverted", b: "Br" },
          { n: "Side", b: "B" }, { n: "From Behind", b: "W" },
          { n: "Over Turtle", b: "B" }, { n: "North South", b: "B" }
        ]}
      ]},
      { n: "Side Control / Side Mount", b: "W", c: [
        { n: "Scarf Hold / Kesa Gatame", b: "W" }
      ]},
      { n: "North South Position", b: "W" }
    ]},
    { n: "Grappling Holds", c: [
      { n: "Bear Hug", b: "W", c: [
        { n: "Front Bear Hug", b: "W" }, { n: "Rear Bear Hug", b: "W" }
      ]},
      { n: "Clinch Hold", b: "W", c: [
        { n: "Collar Tie", b: "W" }, { n: "Overhook", b: "W" },
        { n: "Pinch Grip Tie", b: "B" }, { n: "Underhook", b: "W" }
      ]},
      { n: "Pain Compliance Hold", b: "B" }, { n: "Pinning Hold", b: "W" },
      { n: "Submission Hold", b: "W" }, { n: "Choke Hold", b: "W" },
      { n: "Joint Locks", b: "W" }
    ]},
    { n: "Grips", c: [
      { n: "Calm Hand Grip (5 finger)", b: "W" }, { n: "Figure Four Hold", b: "W" },
      { n: "Gable Grip", b: "W" }, { n: "S-Grip", b: "W" }, { n: "4 Finger Grip", b: "B" }
    ]},
    { n: "Sweeps", c: [
      { n: "Elevator Sweep", b: "B" }, { n: "Flower Sweep", b: "B" },
      { n: "Foot Lift Sweep", b: "B" }, { n: "Hip Bump Sweep", b: "W" },
      { n: "Kimura Sweep", b: "B" }, { n: "Knee Grip Sweep", b: "B" },
      { n: "Old School Sweep", b: "P" }, { n: "Pendulum Sweep", b: "B" },
      { n: "Reverse Sweep", b: "P" }, { n: "Scissor Sweep", b: "W" },
      { n: "Shin Sweep", b: "B" }, { n: "Sit-up Guard Sweep", b: "B" },
      { n: "Spider Guard Sweep", b: "P" }
    ]},
    { n: "Guard Passes", c: [
      { n: "Arm Behind Back Pass", b: "P" }, { n: "Cart Wheel Guard Pass", b: "P" },
      { n: "Knee Slide Guard Pass", b: "W" }, { n: "Margarida Guard Pass", b: "P" },
      { n: "No-Hand Pass", b: "Br" }, { n: "Stack Pass", b: "B" },
      { n: "Walid Ismail Butterfly Guard Pass", b: "P" }
    ]},
    { n: "Escapes", c: [
      { n: "Bridge and Roll / Upa", b: "W" }, { n: "Cartwheel", b: "P" },
      { n: "Climb the Ladder", b: "B" }, { n: "Hook and Roll (from Side Mount)", b: "W" },
      { n: "Jail Break", b: "B" }, { n: "Monkey Roll", b: "P" },
      { n: "Sprawl", b: "W" }, { n: "Wheelbarrow Escape", b: "P" },
      { n: "Wrestler's Cradle", b: "B" }, { n: "Wrestler's Sit Out (from Turtle)", b: "W" }
    ]},
    { n: "Submissions", c: [
      { n: "Chokes", c: [
        { n: "Air Chokes", b: "W" }, { n: "Blood Chokes / Sleeper Hold", b: "W" },
        { n: "Gi Only Chokes", b: "B" }, { n: "No Gi Only Chokes", b: "B" },
        { n: "Anaconda Choke", b: "P" }, { n: "Arm Triangle Choke", b: "B" },
        { n: "Baseball / Watts Choke", b: "P" }, { n: "Brabo / D'arce Choke", b: "P" },
        { n: "Cervical Choke", b: "Br" }, { n: "Cross Choke", b: "W" },
        { n: "Clock Choke / Okuri Eri Jime", b: "B", c: [
          { n: "Reverse Clock Choke", b: "P" }, { n: "Standard Clock Choke", b: "B" }
        ]},
        { n: "Ezequiel", b: "B" }, { n: "Gator Roll Choke", b: "P" },
        { n: "Gable Grip Choke", b: "B" }, { n: "Gift Wrap Choke", b: "P" },
        { n: "Gearlock", b: "Br" }, { n: "Gogoplata", b: "Br" },
        { n: "Guillotine Choke", b: "W" }, { n: "Kervat / Monty Python", b: "Br" },
        { n: "Locoplata", b: "Br" }, { n: "Loop Choke", b: "P" },
        { n: "Ninja Gi Choke", b: "P" }, { n: "North-South Choke", b: "P" },
        { n: "Peruvian Necktie", b: "P" }, { n: "Rape Choke", b: "W" },
        { n: "Rear Naked Choke / Mata Leon", b: "W" },
        { n: "Shaolin Gi Choke", b: "P" }, { n: "Sneaky Lapel Choke", b: "P" },
        { n: "Triangle Choke", b: "W" }, { n: "Von Flue Choke", b: "P" }
      ]},
      { n: "Locks", c: [
        { n: "Elbow Lock", b: "W", c: [
          { n: "Keylock / Bent Armlock", b: "W" },
          { n: "Kimura / Gyaku Ude-garami", b: "W" },
          { n: "Americana Lock", b: "W" }
        ]},
        { n: "Armlocks", b: "W", c: [
          { n: "Omoplata / Sankaku-garami", b: "B" }, { n: "Hammerlock", b: "B" },
          { n: "Cross Armlock / Juji-gatame", b: "W", c: [
            { n: "Elvis Armbar", b: "Br" }, { n: "Flying Armbar", b: "P" },
            { n: "Migliarese Armbar", b: "Br" }
          ]},
          { n: "Shoulder Lock", b: "B" }
        ]},
        { n: "Joint Locks", b: "W", c: [
          { n: "Chicken Wing", b: "B" }, { n: "Armbar", b: "W" }
        ]},
        { n: "Leglocks", c: [
          { n: "Ankle Lock", b: "B" },
          { n: "Heel Hook", b: "Br" },
          { n: "Kneebar", b: "Br" },
          { n: "Toe Hold", b: "Br" }
        ]},
        { n: "Head Locks", b: "W" },
        { n: "Small Joint Manipulation", b: "Bk" },
        { n: "Wrist Locks", b: "P" }
      ]},
      { n: "Spinal Locks / Cranks", c: [
        { n: "Neck Cranks", c: [
          { n: "Twister", b: "Br" }, { n: "Can Opener", b: "B" },
          { n: "Crucifix", b: "P" }, { n: "Cattle Catch", b: "Br" },
          { n: "Bas Rutten Neck Crank", b: "Br" },
          { n: "Paper Cutter / Gut Wrench", b: "P" }
        ]},
        { n: "Spine Crank / Spine Lock", b: "Br", c: [
          { n: "Boston Crab", b: "Br" }
        ]}
      ]},
      { n: "Compression Locks", c: [
        { n: "Achilles Lock", b: "B" },
        { n: "Biceps Slicer", b: "Br" },
        { n: "Leg Slicer", b: "Br" }
      ]}
    ]},
    { n: "Uncategorized", c: [
      { n: "Arm Trap Triangle", b: "P" }, { n: "Banana Split", b: "Br" },
      { n: "Biceps Control", b: "B" }, { n: "Body Lock / Body Triangle", b: "B" },
      { n: "Calf Crank", b: "Br" }, { n: "Cowboy Walk (from Mount)", b: "B" },
      { n: "Cross Side Position", b: "W" }, { n: "Friendship Position", b: "P" },
      { n: "Ham Sandwich Submission", b: "P" }, { n: "Knee On Belly", b: "W" },
      { n: "Nelson Hold", b: "B" }, { n: "Scissor Me Timbers", b: "P" },
      { n: "Sit-up Guard", b: "B" }, { n: "Turtle Attacks", b: "B" },
      { n: "Turtle Escapes", b: "W" }, { n: "Prison Guard", b: "P" },
      { n: "Paintbrush Arm Lock", b: "P" },
      { n: "Collar Chokes", b: "W" }
    ]},
    { n: "Diseases & Injuries", c: [
      { n: "Ring Worm", b: "W" }, { n: "Cauliflower Ears", b: "B" }
    ]},
    { n: "Conditioning", c: [
      { n: "Push-Ups", b: "W" }, { n: "Sit-Ups", b: "W" },
      { n: "Jump Squats", b: "W" }, { n: "Burpees", b: "W" }
    ]}
  ]
};

export default tree;
