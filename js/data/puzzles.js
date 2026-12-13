window.HorizonData = window.HorizonData || {};

window.HorizonData.logicPuzzles = [
  {
    id: "logic-01",
    difficulty: "easy",
    title: "The Factory Timing Paradox",
    question:
      "If 5 automated machines take 5 minutes to manufacture 5 precision parts, how long would 100 machines take to manufacture 100 parts?",
    options: ["5 minutes", "20 minutes", "100 minutes", "1 minute"],
    correctIndex: 0,
    xp: 20,
    hint: "Calculate how long a single machine takes to make a single part.",
    explanation:
      "Each machine makes 1 part in 5 minutes independently. With 100 machines working in parallel, all 100 parts are finished together in 5 minutes."
  },
  {
    id: "logic-02",
    difficulty: "easy",
    title: "The Gear & Compass Pricing",
    question:
      "A travel compass and a leather journal together cost $1.10. The compass costs $1.00 more than the journal. How much does the journal cost?",
    options: ["$0.10", "$0.05", "$0.15", "$0.20"],
    correctIndex: 1,
    xp: 20,
    hint: "If the journal cost $0.10, the compass would cost $1.10, totaling $1.20.",
    explanation:
      "Let journal = x. Then compass = x + $1.00. So 2x + $1.00 = $1.10 -> 2x = $0.10 -> x = $0.05."
  },
  {
    id: "logic-03",
    difficulty: "easy",
    title: "The Alpine Cliff Climb",
    question:
      "A mountain climber ascends a 10-meter vertical ice wall. Each day she climbs 3 meters, and each night she slides down 2 meters while resting. On which day does she reach the top (10 meters)?",
    options: ["Day 10", "Day 9", "Day 8", "Day 7"],
    correctIndex: 2,
    xp: 20,
    hint: "Once she reaches 10 meters during the day, she has already exited the wall and doesn't slide back.",
    explanation:
      "After 7 full day-night cycles, she is at 7 meters. On the morning of Day 8, she climbs 3 meters to reach 10 meters and stands at the summit."
  },
  {
    id: "logic-04",
    difficulty: "easy",
    title: "The Lake Tekapo Lily",
    question:
      "A rare alpine water lily doubles in area every single day. If it takes 48 days to cover the entire pond, on which day did it cover exactly half the pond?",
    options: ["Day 24", "Day 36", "Day 46", "Day 47"],
    correctIndex: 3,
    xp: 20,
    hint: "Work backwards one day from Day 48.",
    explanation:
      "Because it doubles each day, the day right before full coverage (Day 47) must be exactly half of Day 48."
  },
  {
    id: "logic-05",
    difficulty: "easy",
    title: "The Marathon Overtake",
    question:
      "During a marathon in Zurich, you sprint past the runner who is currently in 2nd place. What position are you in now?",
    options: ["1st place", "2nd place", "3rd place", "4th place"],
    correctIndex: 1,
    xp: 20,
    hint: "You passed the person in 2nd place—not the leader.",
    explanation:
      "If you overtake the runner in 2nd place, you take their 2nd-place spot while the 1st-place runner remains ahead."
  },
  {
    id: "logic-06",
    difficulty: "easy",
    title: "Syllogism Check",
    question:
      "Premise 1: All Horizon camper vans have solar panels. Premise 2: Some off-grid vehicles are Horizon camper vans. Which conclusion MUST be true?",
    options: [
      "All vehicles with solar panels are Horizon camper vans.",
      "Some off-grid vehicles have solar panels.",
      "No off-grid vehicle lacks a solar panel.",
      "All camper vans are off-grid vehicles."
    ],
    correctIndex: 1,
    xp: 20,
    hint: "Focus only on the overlap guaranteed by 'Some off-grid vehicles are Horizon camper vans.'",
    explanation:
      "Those off-grid vehicles that are Horizon camper vans inherit every property of Horizon camper vans—so at least some off-grid vehicles have solar panels."
  },
  {
    id: "logic-07",
    difficulty: "medium",
    title: "The Swiss Station Clock",
    question:
      "At 3:15 PM exactly, what is the smaller angle (in degrees) between the hour hand and the minute hand of an analog Swiss station clock?",
    options: ["0°", "7.5°", "15°", "22.5°"],
    correctIndex: 1,
    xp: 30,
    hint: "Remember the hour hand moves smoothly as the minutes pass—it isn't still pointing straight at the 3.",
    explanation:
      "At 3:15, the minute hand is at 90°. The hour hand is at 3×30° + 15×0.5° = 97.5°. The angle between them is 97.5° − 90° = 7.5°."
  },
  {
    id: "logic-08",
    difficulty: "medium",
    title: "Java Cluster Throughput",
    question:
      "If 5 backend microservices process 500 API requests in 5 minutes (at a constant rate), how many microservices are needed to process 1,000 requests in 10 minutes?",
    options: ["5 servers", "10 servers", "20 servers", "2 servers"],
    correctIndex: 0,
    xp: 30,
    hint: "Find the rate of 1 microservice per minute first.",
    explanation:
      "5 servers do 500 requests in 5 min -> 1 server does 100 requests in 5 min (20 req/min). In 10 min, 1 server does 200 requests, so 5 servers do 1,000 requests."
  },
  {
    id: "logic-09",
    difficulty: "medium",
    title: "The Three Expedition Chests",
    question:
      "Three locked chests sit before you, and ONLY ONE statement is true:\n• Chest A: 'The key is in Chest A.'\n• Chest B: 'The key is NOT in Chest A.'\n• Chest C: 'The key is NOT in Chest C.'\nWhere is the key?",
    options: ["Chest A", "Chest B", "Chest C", "Impossible to determine"],
    correctIndex: 2,
    xp: 30,
    hint: "Test each chest one by one and count how many of the three statements become true.",
    explanation:
      "If the key is in A, both A and C are true (2 true). If in B, both B and C are true (2 true). Only when the key is in Chest C is exactly 1 statement (Chest B) true."
  },
  {
    id: "logic-10",
    difficulty: "medium",
    title: "The Founders' Handshake",
    question:
      "Eight software architects meet at a summit in Tokyo. Every architect shakes hands with every other architect exactly once. How many total handshakes occur?",
    options: ["64", "56", "32", "28"],
    correctIndex: 3,
    xp: 30,
    hint: "Use n × (n − 1) / 2 so you don't double-count mutual handshakes.",
    explanation:
      "Each of the 8 architects shakes hands with 7 others, and dividing by 2 removes duplicates: (8 × 7) / 2 = 28 handshakes."
  },
  {
    id: "logic-11",
    difficulty: "medium",
    title: "The Glacier Express & Drone",
    question:
      "Two trains are 120 km apart on the same track heading toward each other at 40 km/h and 20 km/h. A drone flying at 90 km/h flies back and forth between their noses until they meet. How far does the drone fly?",
    options: ["90 km", "120 km", "180 km", "240 km"],
    correctIndex: 2,
    xp: 30,
    hint: "Don't sum an infinite series—simply find the total time until the trains meet.",
    explanation:
      "Closing speed is 40 + 20 = 60 km/h, so the trains meet in 120 / 60 = 2 hours. Flying constantly at 90 km/h for 2 hours, the drone covers 180 km."
  },
  {
    id: "logic-12",
    difficulty: "medium",
    title: "Strict Logical Guarantee",
    question:
      "Premise 1: Every Horizon explorer has a passport.\nPremise 2: No one with a passport lacks travel insurance.\nWhich statement MUST be true?",
    options: [
      "Everyone with travel insurance is a Horizon explorer.",
      "Every Horizon explorer has travel insurance.",
      "Some Horizon explorers lack travel insurance.",
      "No one without a Horizon badge has a passport."
    ],
    correctIndex: 1,
    xp: 30,
    hint: "Read 'No one with X lacks Y' as 'Everyone with X has Y.'",
    explanation:
      "Horizon explorer -> has passport -> has travel insurance. Therefore every Horizon explorer must have travel insurance."
  },
  {
    id: "logic-13",
    difficulty: "hard",
    title: "The Cabin Light Switches",
    question:
      "Outside a sealed alpine cabin are 3 light switches; inside is 1 standard incandescent bulb. You may flip switches any way you like, then open the door ONCE. How can you be 100% certain which switch controls the bulb?",
    options: [
      "Flip all three ON, wait 1 minute, then enter.",
      "Turn Switch 1 ON for 5 minutes then OFF, turn Switch 2 ON, leave Switch 3 OFF, and enter.",
      "Turn Switch 1 and Switch 2 ON together and enter immediately.",
      "It is mathematically impossible in one entry."
    ],
    correctIndex: 1,
    xp: 45,
    hint: "An incandescent bulb emits two distinct physical signals: light and heat.",
    explanation:
      "Upon entering: if the bulb is glowing, it's Switch 2; if it's off and warm to the touch, it's Switch 1; if it's off and cold, it's Switch 3."
  },
  {
    id: "logic-14",
    difficulty: "hard",
    title: "The 100 Lockers Puzzle",
    question:
      "100 closed lockers are numbered 1 to 100. Person 1 opens every locker. Person 2 toggles every 2nd locker. Person 3 toggles every 3rd locker, continuing up to Person 100. How many lockers remain OPEN at the end?",
    options: ["50 lockers", "25 lockers", "10 lockers", "1 locker"],
    correctIndex: 2,
    xp: 45,
    hint: "A locker ends up open only if it is toggled an ODD number of times (meaning it has an odd number of divisors).",
    explanation:
      "Only perfect squares (1, 4, 9, 16, 25, 36, 49, 64, 81, 100) have an odd number of divisors—so exactly 10 lockers stay open."
  },
  {
    id: "logic-15",
    difficulty: "hard",
    title: "Knights & Knaves on the Island",
    question:
      "On an island, Knights always tell the truth and Knaves always lie. You meet Alice and Bob.\n• Alice says: 'Bob is a Knave.'\n• Bob says: 'Alice and I are of the same type.'\nWho is who?",
    options: [
      "Both are Knights.",
      "Alice is a Knight; Bob is a Knave.",
      "Alice is a Knave; Bob is a Knight.",
      "Both are Knaves."
    ],
    correctIndex: 1,
    xp: 45,
    hint: "Assume Alice is a Knave first and see if Bob's statement creates a contradiction.",
    explanation:
      "If Alice were a Knave, Bob would be a Knight, making Bob's claim ('same type') true—contradiction! Therefore Alice is a Knight, Bob is a Knave, and Bob lies as required."
  },
  {
    id: "logic-16",
    difficulty: "hard",
    title: "The 9 Gold Coins",
    question:
      "You have 9 identical-looking gold coins, but one coin is slightly heavier than the other 8. Using a classic two-pan balance scale, what is the MINIMUM number of weighings needed to guarantee finding the heavy coin?",
    options: ["4 weighings", "3 weighings", "2 weighings", "1 weighing"],
    correctIndex: 2,
    xp: 45,
    hint: "Divide the coins into three equal groups of 3 rather than two groups of 4.",
    explanation:
      "Weigh 3 vs 3 to narrow down to a group of 3 (either the heavier pan, or the unweighed 3 if balanced). Then weigh 1 vs 1 from that group of 3—2 weighings total."
  },
  {
    id: "logic-17",
    difficulty: "hard",
    title: "The Night Bridge Crossing",
    question:
      "Four hikers must cross a narrow bridge at night with 1 torch. Max 2 people cross at once, walking at the slower hiker's pace. Their solo times are 1, 2, 5, and 10 minutes. What is the minimum total crossing time?",
    options: ["19 minutes", "17 minutes", "18 minutes", "15 minutes"],
    correctIndex: 1,
    xp: 45,
    hint: "Send the two slowest hikers (5 and 10) across together so their times overlap!",
    explanation:
      "1 & 2 cross (2m), 1 returns (1m), 5 & 10 cross (10m), 2 returns (2m), 1 & 2 cross (2m). Total = 2 + 1 + 10 + 2 + 2 = 17 minutes."
  },
  {
    id: "logic-18",
    difficulty: "hard",
    title: "The Fast Alpine Watch",
    question:
      "A mechanical watch gains 10 minutes every real hour. You set it to the exact time at 12:00 PM noon. Later, the watch reads 7:00 PM. What is the ACTUAL time?",
    options: ["5:50 PM", "6:00 PM", "6:10 PM", "5:45 PM"],
    correctIndex: 1,
    xp: 45,
    hint: "For every 60 real minutes, the watch advances 70 watch-minutes.",
    explanation:
      "From 12:00 to 7:00 on the watch is 420 watch-minutes. Since it runs at 70/60 speed, actual elapsed time = 420 × (60 / 70) = 360 minutes = 6 hours -> 6:00 PM."
  }
];

window.HorizonData.sequencePuzzles = [
  {
    id: "seq-01",
    difficulty: "easy",
    sequence: "2,  6,  12,  20,  30,  ?",
    options: ["38", "40", "42", "44"],
    correctIndex: 2,
    xp: 20,
    hint: "Look at the differences between consecutive numbers: +4, +6, +8, +10...",
    explanation: "Differences increase by 2 each step (+4, +6, +8, +10, +12). 30 + 12 = 42."
  },
  {
    id: "seq-02",
    difficulty: "easy",
    sequence: "3,  9,  27,  81,  ?",
    options: ["162", "243", "216", "324"],
    correctIndex: 1,
    xp: 20,
    hint: "Each number is multiplied by a constant factor.",
    explanation: "Powers of 3 (×3 each time): 81 × 3 = 243."
  },
  {
    id: "seq-03",
    difficulty: "easy",
    sequence: "1,  1,  2,  3,  5,  8,  13,  ?",
    options: ["18", "20", "21", "26"],
    correctIndex: 2,
    xp: 20,
    hint: "Add the previous two numbers together.",
    explanation: "Classic Fibonacci sequence: 8 + 13 = 21."
  },
  {
    id: "seq-04",
    difficulty: "medium",
    sequence: "4,  7,  13,  25,  49,  ?",
    options: ["73", "97", "99", "85"],
    correctIndex: 1,
    xp: 30,
    hint: "Check the difference between terms: +3, +6, +12, +24...",
    explanation: "Differences double each step (+3, +6, +12, +24, +48) or (×2 − 1): 49 + 48 = 97."
  },
  {
    id: "seq-05",
    difficulty: "easy",
    sequence: "100,  96,  88,  76,  60,  ?",
    options: ["40", "44", "36", "42"],
    correctIndex: 0,
    xp: 20,
    hint: "Look at how much is subtracted at each step: −4, −8, −12, −16...",
    explanation: "The subtraction grows by 4 each step: 60 − 20 = 40."
  },
  {
    id: "seq-06",
    difficulty: "easy",
    sequence: "2,  3,  5,  7,  11,  13,  ?",
    options: ["15", "16", "17", "19"],
    correctIndex: 2,
    xp: 20,
    hint: "Think about divisibility.",
    explanation: "Consecutive prime numbers! The next prime after 13 is 17."
  },
  {
    id: "seq-07",
    difficulty: "medium",
    sequence: "5,  11,  23,  47,  95,  ?",
    options: ["190", "191", "189", "193"],
    correctIndex: 1,
    xp: 30,
    hint: "Try multiplying each term by 2 and adjusting by 1.",
    explanation: "Rule is (previous × 2) + 1: 95 × 2 + 1 = 191."
  },
  {
    id: "seq-08",
    difficulty: "easy",
    sequence: "1,  8,  27,  64,  125,  ?",
    options: ["196", "216", "225", "256"],
    correctIndex: 1,
    xp: 20,
    hint: "Think in 3D geometry: 1³, 2³, 3³...",
    explanation: "Perfect cubes! 6³ = 6 × 6 × 6 = 216."
  },
  {
    id: "seq-09",
    difficulty: "medium",
    sequence: "7,  10,  8,  11,  9,  12,  ?",
    options: ["10", "15", "13", "11"],
    correctIndex: 0,
    xp: 30,
    hint: "Watch the alternating operations (+3, −2, +3, −2...).",
    explanation: "Alternates +3 and −2: after 9 + 3 = 12, the next step is 12 − 2 = 10."
  },
  {
    id: "seq-10",
    difficulty: "medium",
    sequence: "2,  5,  11,  20,  32,  ?",
    options: ["44", "45", "47", "50"],
    correctIndex: 2,
    xp: 30,
    hint: "Compare differences: +3, +6, +9, +12...",
    explanation: "Differences increase by 3 each step (+3, +6, +9, +12, +15). 32 + 15 = 47."
  },
  {
    id: "seq-11",
    difficulty: "medium",
    sequence: "3,  4,  7,  11,  18,  29,  ?",
    options: ["45", "47", "48", "51"],
    correctIndex: 1,
    xp: 30,
    hint: "Add the last two terms together.",
    explanation: "Lucas sequence (each term equals the sum of the two before it): 18 + 29 = 47."
  },
  {
    id: "seq-12",
    difficulty: "hard",
    sequence: "64,  32,  48,  24,  36,  18,  ?",
    options: ["9", "24", "27", "30"],
    correctIndex: 2,
    xp: 45,
    hint: "One step divides by 2; the next adds half of the number back (× 1.5).",
    explanation: "Alternates ÷2 and ×1.5: 36 ÷ 2 = 18, then 18 × 1.5 = 27."
  },
  {
    id: "seq-13",
    difficulty: "medium",
    sequence: "1,  2,  6,  24,  120,  ?",
    options: ["240", "600", "720", "840"],
    correctIndex: 2,
    xp: 30,
    hint: "Multiply by 2, then 3, then 4...",
    explanation: "Factorials (n!): 1!, 2!, 3!, 4!, 5!, and 6! = 120 × 6 = 720."
  },
  {
    id: "seq-14",
    difficulty: "hard",
    sequence: "2,  10,  30,  68,  130,  ?",
    options: ["210", "216", "222", "240"],
    correctIndex: 2,
    xp: 45,
    hint: "Compare each term with 1³, 2³, 3³, 4³, 5³...",
    explanation: "Formula is n³ + n: 1³+1=2, 2³+2=10, 3³+3=30, 4³+4=68, 5³+5=130, so 6³+6 = 222."
  },
  {
    id: "seq-15",
    difficulty: "hard",
    sequence: "1,  3,  7,  15,  31,  63,  ?",
    options: ["95", "125", "127", "129"],
    correctIndex: 2,
    xp: 45,
    hint: "Compare each number to powers of 2 (2, 4, 8, 16, 32, 64...).",
    explanation: "Rule is 2ⁿ − 1 (or ×2 + 1): 63 × 2 + 1 = 127."
  }
];

window.HorizonData.generateSequencePuzzle = function generateSequencePuzzle() {
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const patternType = randInt(0, 3);
  let nums = [];
  let explanation = "";
  let hint = "";
  let difficulty = "medium";
  let xp = 25;

  if (patternType === 0) {
    // Growing arithmetic difference: a0, +d, +(d+step), +(d+2*step)...
    const start = randInt(2, 15);
    const baseDiff = randInt(2, 6);
    const step = randInt(2, 5);
    nums = [start];
    for (let i = 0; i < 5; i += 1) {
      nums.push(nums[i] + baseDiff + i * step);
    }
    difficulty = "medium";
    xp = 25;
    hint = "Calculate the difference between each pair of adjacent numbers.";
    explanation = `Differences increase by +${step} every step (+${baseDiff}, +${baseDiff + step}, +${baseDiff + 2 * step}...). Adding ${baseDiff + 4 * step} gives ${nums[5]}.`;
  } else if (patternType === 1) {
    // Alternating +a, -b
    const start = randInt(8, 25);
    const addVal = randInt(4, 9);
    const subVal = randInt(1, addVal - 1);
    nums = [start];
    for (let i = 0; i < 6; i += 1) {
      nums.push(i % 2 === 0 ? nums[i] + addVal : nums[i] - subVal);
    }
    difficulty = "medium";
    xp = 25;
    hint = "Watch for two alternating operations (+ and −).";
    explanation = `The pattern alternates +${addVal} and −${subVal}. The final step gives ${nums[nums.length - 1]}.`;
  } else if (patternType === 2) {
    // Recursive x2 + offset
    const start = randInt(2, 6);
    const offset = randInt(1, 4);
    nums = [start];
    for (let i = 0; i < 5; i += 1) {
      nums.push(nums[i] * 2 + offset);
    }
    difficulty = "hard";
    xp = 35;
    hint = "Try doubling each term and adding a small constant.";
    explanation = `Rule is (previous × 2) + ${offset}. So ${nums[4]} × 2 + ${offset} = ${nums[5]}.`;
  } else {
    // Squares + constant offset
    const shift = randInt(1, 5);
    const offset = randInt(1, 8);
    nums = [];
    for (let i = 0; i < 6; i += 1) {
      const n = shift + i;
      nums.push(n * n + offset);
    }
    difficulty = "hard";
    xp = 35;
    hint = "Subtract a constant from every term to reveal perfect squares.";
    explanation = `Rule is n² + ${offset} starting at n=${shift}. For n=${shift + 5}, (${shift + 5})² + ${offset} = ${nums[5]}.`;
  }

  const answer = nums.pop();
  const distractors = new Set([answer]);
  const offsets = [-6, -4, -2, 2, 4, 6, 8, 10, -8];
  while (distractors.size < 4) {
    const delta = offsets[randInt(0, offsets.length - 1)];
    const candidate = answer + delta;
    if (candidate > 0 && candidate !== answer) {
      distractors.add(candidate);
    }
  }

  const options = Array.from(distractors).map(String);
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }

  return {
    id: `proc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    difficulty,
    sequence: `${nums.join(",  ")},  ?`,
    options,
    correctIndex: options.indexOf(String(answer)),
    xp,
    hint,
    explanation,
    procedural: true
  };
};
