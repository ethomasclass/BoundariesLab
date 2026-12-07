/* Fault Lines: Boundary Survey Lab (AP Human Geography 4.4 and 4.5)
   All lab content lives in this file. Edit text here; the page in index.html reads it.
   Story text: wrap a key term in [[double brackets]] so students can tap it. The term must be in that stop's "terms".
   Map grids: each letter is one hex; "regions" says what each letter means. */

const SCALE = [
  { n: 1, label: "Stable", desc: "People cross or live near it without fear. Any arguments are small." },
  { n: 2, label: "Tremors", desc: "Arguments or small incidents, but no fighting" },
  { n: 3, label: "Moderate", desc: "Real problems: rules change, protests start, or checks come back" },
  { n: 4, label: "Strong", desc: "Violence. Groups are forced out or cut off." },
  { n: 5, label: "Major Quake", desc: "War, or huge numbers of people forced to flee" }
];
const PRESSURE = [
  { key: "Low", desc: "The line fits the land and the people. Little stress is building." },
  { key: "Building", desc: "The line works now, but rules or conditions are changing." },
  { key: "High", desc: "The line cuts across the land or the people. Lots of stress is building." },
  { key: "Locked fault", desc: "Huge stress, held in by guards and walls. Quiet only because of force." }
];
const SOURCES = [
  { key: "Unclear definition", term: "definitional dispute" },
  { key: "Who owns the land", term: "locational (territorial) dispute" },
  { key: "How it works", term: "operational (functional) dispute" },
  { key: "Resources", term: "allocational (resource) dispute" },
  { key: "Cultural mismatch", term: "cultural boundaries" },
  { key: "Outside power", term: "superimposed boundary" }
];

const MATCHUPS = {
  W: { title: "Warm-up", compare: null },
  A: { title: "A · Who drew the line?", compare: "Both lines were set by people far away. Why did the Andes border calm down, while the lines drawn in Berlin caused problems for 100 years?" },
  B: { title: "B · Lines and culture", compare: "The 49th parallel ignored culture and stayed calm. The India-Pakistan line followed culture and turned violent. Use both stops to explain why." },
  C: { title: "C · Who gets to cross?", compare: "One of these borders is closed and one is open. What problems does each one face? Which would you rather live next to, and why?" },
  D: { title: "D · Within and below", compare: "The Caucasus fight came from the people inside the lines. The Iraq-Kuwait fight came from oil under the line. Which is harder to fix with a treaty? Explain." }
};

const DISPUTES = ["Definitional", "Locational", "Operational", "Allocational", "No active dispute"];
const STOPS = [
  /* ------------------------------------------------------------ WARM-UP */
  {
    id: "s0", bigIdea: "A border can disappear from the map and still show up on the landscape.", num: 0, roman: "Warm-up", matchup: "W", short: "The relic line",
    title: "The relic line", place: "Berlin, 1961 to today",
    steps: ["brief", "read"],
    bg: { a: "img/bg_s0_relic.jpg", c: "img/bg_s0_relic.jpg" },
    bgLabel: { a: "Night city, one half orange and one half white" },
    heading: "The border that disappeared, and didn't",
    story: [
      "Walk down Bernauer Street in Berlin, Germany, and look down. Two rows of stones run across the road and under cafe tables. They show where the Berlin Wall once stood.",
      "After World War II, Germany was split into two countries, East and West. From 1961 to 1989, a guarded wall cut the city of Berlin in half. A [[militarized boundary]] with fences and soldiers split the whole country. At least 140 people died at the Berlin Wall trying to cross it.",
      "In 1990, Germany became one country again, and the line stopped being a border. But from space at night, the old East still glows a different color, because its street lights are different. People on each side still earn different amounts of money and vote in different ways.",
      "A border that is gone but can still be seen on the land is a [[relic boundary]]. Germans even have a name for the leftover gap: the “wall in the head.”"
    ],
    terms: {
      "militarized boundary": "A border with soldiers, fences, or walls that make it hard to cross.",
      "relic boundary": "An old border that is gone, but you can still see signs of it on the land."
    },
    facts: [["1961", "The Berlin Wall goes up"], ["1989", "The Wall falls"], ["15 → ~75", "Border walls in the world, 1989 vs. 2020 (AMSCO)"]],
    voices: [
      { id: "lena", name: "Lena", age: 16, side: "One city", where: "Berlin, Germany", img: "img/portrait_s0_lena.webp",
        quote: "My grandparents grew up a few streets apart, on opposite sides of the Wall. They still argue about which side had better bread.",
        more: ["Oma says in the East you waited ten years for a car. Opa says in the West you couldn't afford one anyway.", "On my phone it's all one Berlin. But when my class rode bikes along the old Wall path, you could still tell when you crossed. The buildings change. Even the traffic lights have a different little man."] }
    ],
    bid: {"types": [["How it was made", "Relic"], ["Who could cross (1961 to 1989)", "Militarized"]], "dispute": 4, "q": "Which boundary type explains this stop?", "opts": [["A geometric line along a parallel", false], ["A relic line still seen on the land", true], ["An open line with checkpoints at every road", false], ["A superimposed line drawn by outside powers", false]], "link": "Relic boundary, so no fight over the line today. But the money gap still follows the old line."},
    hq: { surface: 1, pressure: "Low", source: "Cultural mismatch", note: "Quiet today, but the money gap still follows the old line." },
    think: "How can a boundary that no longer exists still shape the landscape?"
  },

  /* ------------------------------------------------------------ 1 ANDES */
  {
    id: "s1", bigIdea: "A line drawn before people arrive can still start a fight if its words can be read two ways.", num: 1, roman: "1", matchup: "A", short: "The Andes",
    title: "The Andes", place: "Chile and Argentina, 1881 to 1902",
    steps: ["brief", "map", "read"],
    bg: { a: "img/bg_s1_a.jpg", b: "img/bg_s1_b.jpg", c: "img/bg_s1_c.jpg" },
    bgLabel: { a: "High Andes pass, survey camp, stone marker", b: "Aerial view of the southern Andes", c: "The pass at dusk, seismograph tent" },
    heading: "One sentence, two borders",
    story: [
      "Picture a mapmaker high in the Andes Mountains in the 1890s. His orders say to follow the highest peaks. But the stream at his feet is flowing the wrong way. Which line is the border?",
      "In 1881, Chile and Argentina signed a treaty, a written agreement between countries. It put their border on the Andes. Mountains are a [[physical geographic boundary]]. Almost no one lived there yet, so it was also an [[antecedent boundary]], drawn before people settled.",
      "The treaty said to follow the highest peaks that divide the rivers. In the far south, that meant two different lines. The tallest peaks were in one place. The line where rivers split toward different oceans was somewhere else. Argentina picked the peaks. Chile picked the rivers. That is a [[definitional boundary dispute]].",
      "Both countries bought warships. Then they asked Britain’s king to settle it, like a judge. In 1902, his team split the land between them. The border became a [[physical consequent boundary]] that follows the mountains. In 1904, the two countries put a statue of Jesus on a mountain pass as a sign of peace.",
      "In 1978, they almost went to war again, this time over three small islands. The Pope, the leader of the Catholic Church, sent a helper to make peace. A treaty in 1984 ended the fight."
    ],
    terms: {
      "physical geographic boundary": "A border made by a natural barrier, like an ocean, desert, or mountain range.",
      "antecedent boundary": "A border drawn before many people lived in the area.",
      "definitional boundary dispute": "An argument over what the words in a treaty or map really mean.",
      "physical consequent boundary": "A border that follows a natural feature, like a river or mountains."
    },
    facts: [["1881", "Treaty puts the line on the Andes crests"], ["1902", "A judge from Britain settles most of it"], ["1978", "Near war over 3 islands. The Pope's helper ends it in 1984."]],
    voices: [
      { id: "camila", name: "Camila", age: 16, side: "Side A", where: "Punta Arenas, Chile", img: "img/portrait_s1_camila.webp",
        quote: "My grandfather says the treaty told everyone where the line was. The mountains disagreed.",
        more: ["He was a sailor in 1978. He says the navy ships sat in the channel for weeks, guns ready, waiting for an order that never came.", "Now we drive to Argentina for vacation. The mountains are the same on both sides. Only the flags change."] },
      { id: "tomas", name: "Tomás", age: 16, side: "Side B", where: "Ushuaia, Argentina", img: "img/portrait_s1_tomas.webp",
        quote: "We studied the same treaty sentence in school. We just learned a different answer.",
        more: ["In my textbook, the map of the far south has a different line than the one in Camila's.", "My dad says the islands were never worth a war. My grandmother says they were never worth losing. They both voted for the peace treaty in 1984."] }
    ],
    map: {
      grid: [
        "SCCPAAAAAA",
        "SCCPAAAAAA",
        "SCCPdeAAAA",
        "SCCPddeAAA",
        "SCCPdeeAAA",
        "SSCPddeeAA",
        "SSCPdeeeAA"
      ],
      regions: {
        S: { name: "Pacific Ocean", country: "sea" },
        C: { name: "Chilean lowlands", country: "Chile" },
        P: { name: "Highest peaks", country: "Chile" },
        d: { name: "Disputed valleys (given to Chile)", country: "Chile" },
        e: { name: "Disputed valleys (given to Argentina)", country: "Argentina" },
        A: { name: "Argentine steppe", country: "Argentina" }
      },
      layers: [
        { key: "phys", name: "Physical", values: { S: "Ocean", C: "Pacific slope", P: "Highest peaks", d: "East of the peaks, but rivers drain west", e: "East of the peaks, but rivers drain west", A: "Atlantic slope" } },
        { key: "pop", name: "Population (1881)", values: { S: "Ocean", C: "Towns and farms", P: "Empty", d: "Almost empty", e: "Almost empty", A: "Scattered ranches" } }
      ],
      faults: [["d", "e"]],
      waterLabels: [{ text: "Pacific Ocean", c: 1, r: 9, rot: true }, { text: "Atlantic Ocean", c: 15, r: 6 }],
      faultNote: "The 1902 line runs through valleys where the peaks and the watershed disagree.",
      question: {
        q: "Where the highest peaks and the watershed split apart, what happens to the border?",
        opts: [
          ["The border follows the river valleys to the east.", false],
          ["The treaty's words now point to two lines.", true],
          ["Both countries agree to use the highest peaks.", false],
          ["The line switches to a straight geometric border.", false]
        ],
        why: "Once mapmakers explored the south, the treaty's one sentence pointed to two lines. That is a definitional dispute. It is why borders drawn through unmapped land can still cause trouble."
      }
    },
    source: {
      img: "img/source_s1.webp", title: "Boundary Treaty of 1881, Article 1 (shortened)",
      excerpt: "The border between Chile and Argentina runs north to south along the Andes, following the highest peaks that divide the rivers.",
      who: "Leaders from Chile and Argentina, meeting in Argentina", when: "1881, before the far south was surveyed",
      why: "To settle the border before anyone fought over it, while almost no one lived there"
    },
    scene: {
      img: "img/scene_s1.jpg", label: "Andes pass: marker, river, statue, warships",
      clues: [
        { label: "A stone marker on a high pass", img: "img/clue_s1_1.webp", expect: "s", why: "Once a line is demarcated on the ground, people know exactly where it is.", info: "Teams from both countries hauled stone and iron markers up to the passes and set them right on the line. Some sit more than two miles high, buried in snow for months each year. A marker turns a treaty's words into something you can touch." },
        { label: "A river that starts east of the highest peaks but flows west", img: "img/clue_s1_2.webp", expect: "p", why: "Here the peaks and the watershed disagree. Which one did the treaty mean?", info: "This river begins on the eastern side of the tallest peaks, yet it flows west to the Pacific. Surveyors found many streams like it in the far south. Follow the peaks, and its source is in Argentina. Follow the watershed, and it's in Chile." },
        { label: "Christ of the Andes statue, 1904", img: "img/clue_s1_3.webp", expect: "s", why: "Both countries chose to mark the settlement with a shared symbol of peace.", info: "This bronze statue stands about 12,500 feet up, on a pass along the main road between the two countries. Legend says it was cast from melted cannons. Its plaque says the mountains will crumble to dust before the two peoples break their peace." },
        { label: "Navy ships near the Beagle Channel, 1978", img: "img/clue_s1_4.webp", expect: "p", why: "The old argument over what the treaty meant flared up again over islands.", info: "In December 1978, both navies sailed toward three small islands at the tip of South America. Argentina planned to land troops. On the day of the attack, news came that the Pope would send a peacemaker. The attack was called off." }
      ]
    },
    bid: {"types": [["Shape", "Physical (mountains)"], ["How it was made", "Antecedent"], ["How far it was marked", "Defined at first, later demarcated"]], "dispute": 0, "q": "Which boundary type caused this dispute?", "opts": [["An open line with no border checks at all", false], ["A superimposed line that split a group of people", false], ["An antecedent line, defined only in words", true], ["A cultural line meant to separate two religions", false]], "link": "Antecedent and defined only in words, so a definitional dispute: no one had mapped the land, and the treaty's words fit two lines."},
    hq: { surface: 2, pressure: "Low", source: "Unclear definition", note: "Real shaking, but a neutral judge and clear markers let the stress out." },
    think: "Why do borders drawn through unmapped land often lead to arguments over what the treaty means?"
  },

  /* ------------------------------------------------------------ 2 BERLIN 1884 */
  {
    id: "s2", bigIdea: "Lines drawn by outsiders who never saw the land can cause trouble for a very long time.", num: 2, roman: "2", matchup: "A", short: "Berlin, 1884",
    title: "Berlin, 1884", place: "Then Africa today: Kenya, Tanzania, and Lesotho",
    steps: ["brief", "map", "read"],
    bg: { a: "img/bg_s2_a.jpg", b: "img/bg_s2_b.jpg", c: "img/bg_s2_c.jpg" },
    bgLabel: { a: "Savanna near Kilimanjaro, straight line of survey posts", b: "Overhead: 1884 conference table with a map of Africa", c: "Lesotho highlands at dusk" },
    heading: "Lines drawn by people who never saw the land",
    story: [
      "Picture a long table in Berlin, Germany, in 1884. Leaders from Europe lean over a map of Africa. Much of the map is blank, because they have never been there. With a ruler and a pencil, they move borders hundreds of miles.",
      "At the [[Berlin Conference]], 14 countries made rules for taking over Africa. No Africans were invited. At the time, Africans still ran about 80% of their own land.",
      "The Europeans drew lines without knowing the land or the people. Many lines were [[superimposed boundary|superimposed boundaries]], forced on people by outsiders. Many were straight [[geometric boundary|geometric boundaries]]. The straight line between Kenya and Tanzania even bends around Mount Kilimanjaro, because Britain and Germany made a deal over the mountain.",
      "Today, the Maasai people live on both sides of that straight line. The country of Lesotho has no coast, so it is a [[landlocked state]]. It is also completely surrounded by South Africa, which makes it a [[political enclave]].",
      "When African countries won their freedom in the 1960s, they had a choice: keep the old lines or redraw them. In 1964, they agreed to keep them, because redrawing every border at once could have started many wars. The problems did not go away. They were stored up."
    ],
    terms: {
      "Berlin Conference": "An 1884 meeting where European countries made rules for taking over Africa.",
      "superimposed boundary": "A border forced on a place by outsiders, ignoring the people who live there.",
      "geometric boundary": "A straight line or curve that does not follow rivers, mountains, or other natural features.",
      "landlocked state": "A country with no coastline.",
      "political enclave": "A country or territory that is completely surrounded by another country."
    },
    facts: [["14 · 0", "Countries at the Berlin Conference · Africans invited"], ["~80%", "Share of Africa still run by Africans in 1884 (AMSCO)"], ["16 of 32", "Poorer countries with no coast that are in Africa"]],
    voices: [
      { id: "naserian", name: "Naserian", age: 15, side: "Side A", where: "near Namanga, Kenya", img: "img/portrait_s2_naserian.webp",
        quote: "My cousin lives an hour away. On the map, that hour is a different country.",
        more: ["When my grandmother was young, the Maasai moved with the rains. The line didn't stop anyone.", "Now there are papers, a border post, and fees. My cousin and I message each other every day, but visiting takes planning."] },
      { id: "lemayian", name: "Lemayian", age: 16, side: "Side B", where: "across the line in Tanzania", img: "img/portrait_s2_lemayian.webp",
        quote: "Our cattle don't carry passports. The grass doesn't either.",
        more: ["My uncle says the ones who drew this never walked it. You can tell, because it goes straight through places where the land bends.", "In a dry year, the best grass might be on the other side. Then the border becomes a real problem."] },
      { id: "thabo", name: "Thabo", age: 15, side: "Caught in between", where: "Maseru, Lesotho", img: "img/portrait_s2_thabo.webp",
        quote: "Every road out of Lesotho goes through South Africa. Every single one.",
        more: ["When there's trouble in South Africa, our shelves go empty in a week. We don't choose our neighbor.", "Lots of people here work across the border. My mom crosses for her job and is back late every night."] }
    ],
    map: {
      grid: [
        "lllKKKKKKK",
        "lllKKmmKKK",
        "lllTKmmmKK",
        "LLLTTnnmKS",
        "LLLTTnnnKS",
        "TTTTTTnnTS",
        "TTTTTTTTTS"
      ],
      regions: {
        l: { name: "Lake Victoria (north part)", country: "Kenya" },
        L: { name: "Lake Victoria (south part)", country: "Tanzania" },
        K: { name: "Kenya", country: "Kenya" },
        m: { name: "Maasai land in Kenya", country: "Kenya" },
        n: { name: "Maasai land in Tanzania", country: "Tanzania" },
        T: { name: "Tanzania", country: "Tanzania" },
        S: { name: "Indian Ocean", country: "sea" }
      },
      layers: [
        { key: "eth", name: "Ethnic groups", values: { l: "Lake", L: "Lake", K: "Many other groups", m: "Maasai", n: "Maasai", T: "Many other groups", S: "Ocean" } },
        { key: "col", name: "Colonial claims (1890s)", values: { l: "British", L: "German", K: "British", m: "British", n: "German", T: "German", S: "Ocean" } },
        { key: "phys", name: "Physical", values: { l: "Lake", L: "Lake", K: "Highlands", m: "Savanna", n: "Savanna", T: "Plains", S: "Ocean" } }
      ],
      faults: [["m", "n"], ["l", "L"]],
      faultNote: "The straight line cuts through Maasai grazing land and straight across a lake.",
      question: {
        q: "Turn on the ethnic layer. What does the straight Kenya-Tanzania line do to the Maasai?",
        opts: [
          ["It follows the outer edge of where the Maasai live.", false],
          ["It runs only across the empty lake.", false],
          ["It splits Maasai land into two countries.", true],
          ["It keeps every Maasai family in Kenya.", false]
        ],
        why: "Outsiders drew the line between British and German land. It ignores where the Maasai graze their cattle, so one group ended up in two countries."
      }
    },
    source: {
      img: "img/source_s2.webp", title: "General Act of the Berlin Conference, 1885, Article 35 (shortened)",
      excerpt: "Any country that takes land on Africa's coast must set up enough control there to protect people's rights and allow trade.",
      who: "Leaders from 14 countries. None were African.", when: "February 1885",
      why: "To keep European countries from fighting each other while they took over Africa"
    },
    scene: {
      img: "img/scene_s2.jpg", label: "East Africa: straight posts into a lake, market, railway, border trucks",
      clues: [
        { label: "A ruler-straight line of posts running into Lake Victoria", img: "img/clue_s2_1.webp", expect: "p", why: "A line that ignores land and water is a superimposed, geometric line.", info: "This straight line was ruled across dry land and then right out into Lake Victoria, Africa's largest lake. Out on the water there are no posts at all. Fishing crews still argue about which side of the line they are on." },
        { label: "A Maasai market where people from both sides trade every day", img: "img/clue_s2_2.webp", expect: "s", why: "Trading across the line every day keeps neighbors connected.", info: "Maasai families on both sides speak the same language, belong to the same clans, and graze cattle on the same lands. Markets near the border draw traders from both countries to buy and sell cattle, beadwork, and food." },
        { label: "A rail line from a mine straight to a port and nowhere else", img: "img/clue_s2_3.webp", expect: "p", why: "Railroads built by Europeans carried goods out to ships, not people between African regions.", info: "Colonial railways often ran from a mine or plantation straight to the coast, so goods could be shipped to Europe. The Uganda Railway, for example, ran from Lake Victoria to the port of Mombasa. Few lines linked one African region to another." },
        { label: "Lesotho trucks waiting at a South African checkpoint", img: "img/clue_s2_4.webp", expect: "p", why: "A landlocked enclave depends on its neighbor for every route to the sea.", info: "Lesotho sells water, diamonds, and clothing, but every truck must cross South Africa to reach a port. A long line here means late deliveries and lost money. Lesotho even sends water to South Africa through giant mountain tunnels." }
      ]
    },
    bid: {"types": [["How it was made", "Superimposed"], ["Shape", "Geometric"]], "dispute": 1, "q": "Which boundary type caused this dispute?", "opts": [["A superimposed line drawn by outsiders", true], ["An antecedent line drawn before settlers came", false], ["A militarized line held shut by soldiers", false], ["A relic line that no longer works as a border", false]], "link": "Superimposed and geometric, so locational pressure: the lines ignored groups like the Maasai, and people ended up split between countries."},
    hq: { surface: 4, pressure: "High", source: "Outside power", note: "Calm at the table in 1884, but the stress was stored up for 100 years." },
    think: "How did borders drawn by outsiders leave Lesotho with no coast and surrounded by another country?"
  },

  /* ------------------------------------------------------------ 3 49TH PARALLEL */
  {
    id: "s3", bigIdea: "A straight line can stay stable when it cuts through land where almost no one lives.", num: 3, roman: "3", matchup: "B", short: "The 49th parallel",
    title: "The 49th parallel", place: "United States and Canada, 1818 to today",
    steps: ["brief", "map", "read"],
    bg: { a: "img/bg_s3_a.jpg", b: "img/bg_s3_b.jpg", c: "img/bg_s3_c.jpg" },
    bgLabel: { a: "Forest with a straight clear-cut strip and a monument", b: "Aerial: one straight line across forest and coast", c: "Point Roberts at dusk" },
    heading: "A straight line that cut through almost no one",
    story: [
      "In the forest between Washington State and Canada, there is a strip about 20 feet wide with no trees. It runs straight up hills and down valleys. Workers keep cutting it so everyone can see the border.",
      "In 1818 and 1846, the US and Britain (which ruled Canada then) agreed to put much of the border on the 49th parallel. That is an imaginary east-west line around the globe. A line like this is a [[geometric boundary]]. Few people lived near it, so there was little to fight over.",
      "The border was made in three steps. First it was a [[defined boundary]], written in a treaty. Next it was a [[delimited boundary]], drawn on maps. Last it was a [[demarcated boundary]], marked on the ground with stone markers and a cleared strip of forest.",
      "The line cut off the tip of a small peninsula. Point Roberts, Washington, is now an [[exclave]]. It is part of the US, but you have to drive through Canada to reach the rest of the country. Its teens ride a bus through Canada to get to high school.",
      "Farther east, the border runs right through a library on the line between Vermont and Canada. A black stripe on the floor shows where one country ends and the other begins."
    ],
    terms: {
      "geometric boundary": "A straight line or curve that does not follow rivers, mountains, or other natural features.",
      "defined boundary": "A border written down in a legal paper, like a treaty.",
      "delimited boundary": "A border drawn on a map.",
      "demarcated boundary": "A border marked on the ground with things like posts, fences, or walls.",
      "exclave": "A piece of a country that is cut off from the rest of it by another country."
    },
    facts: [["5,525 mi", "The longest border between two countries"], ["8,000+", "Boundary monuments and markers"], ["20 ft", "The strip of forest kept cleared along the line"]],
    voices: [
      { id: "maya", name: "Maya", age: 16, side: "Side A", where: "Point Roberts, Washington", img: "img/portrait_s3_maya.webp",
        quote: "To get to my own high school, I cross into Canada and back into the US. Four border checks a day.",
        more: ["The bus driver knows the border guards by name. They still check.", "When the border closed during COVID, my town was cut off. Groceries came by boat. We felt like an island on land."] },
      { id: "arjun", name: "Arjun", age: 16, side: "Side B", where: "Surrey, British Columbia", img: "img/portrait_s3_arjun.webp",
        quote: "My uncle lives in Washington. The line is invisible until you reach the booth.",
        more: ["We drive down for cheaper gas and to pick up packages. My family calls it the most boring border in the world.", "That's kind of the point, right? Nobody's mad at it."] }
    ],
    map: {
      grid: [
        "NNNNNNNNSS",
        "NNNNNNNNNS",
        "NNNNNNNNSS",
        "UUUUUUSpSS",
        "UUUUUUSSSS",
        "UUUUUUUSSS",
        "UUUUUUUUSS"
      ],
      regions: {
        N: { name: "British Columbia, Canada", country: "Canada" },
        U: { name: "Washington, United States", country: "United States" },
        p: { name: "Point Roberts (US exclave)", country: "United States" },
        S: { name: "Salish Sea", country: "sea" }
      },
      layers: [
        { key: "phys", name: "Physical", values: { N: "Forest and hills", U: "Forest and hills", p: "Forest and hills", S: "Sea" } },
        { key: "pop", name: "Settlement (1846)", values: { N: "Very few settlers", U: "Very few settlers", p: "Very few settlers", S: "Sea" } },
        { key: "today", name: "Today", values: { N: "Canadian towns", U: "US towns", p: "US town cut off by the line", S: "Sea" } }
      ],
      faults: [],
      faultNote: "No fault lines: the line crossed land where almost no one lived yet, so it split no community.",
      question: {
        q: "Does the 49th parallel follow any physical feature?",
        opts: [
          ["Yes, it follows a mountain ridge.", false],
          ["Yes, it follows a major river.", false],
          ["No, it is a line of latitude.", true],
          ["No, it follows where languages change.", false]
        ],
        why: "It is a geometric line. It worked anyway, because very few people lived there in 1846. It cut through almost no one."
      }
    },
    source: {
      img: "img/source_s3.webp", title: "Oregon Treaty, 1846, Article 1 (shortened)",
      excerpt: "The border will follow the 49th parallel west, to the middle of the water between the mainland and Vancouver Island.",
      who: "US and British negotiators", when: "1846",
      why: "To settle who owned the Oregon Country without a war"
    },
    scene: {
      img: "img/scene_s3.jpg", label: "US-Canada border: monument, Peace Arch, school bus, booths",
      clues: [
        { label: "An obelisk monument in a forest clearing", img: "img/clue_s3_1.webp", expect: "s", why: "A demarcated line leaves no doubt about where the border is.", info: "The US and Canada share a team whose whole job is keeping the border easy to see. Its crews repair thousands of monuments like this one and clear trees from the line, even in places almost no one ever visits." },
        { label: "Peace Arch Park, where families from both sides picnic", img: "img/clue_s3_2.webp", expect: "s", why: "A shared park shows a friendly, low-pressure border.", info: "The Peace Arch, built in 1921, stands right on the line between Blaine, Washington, and Surrey, British Columbia. The park around it is shared, so families from both sides can meet on the grass without going through customs, as long as each returns the way they came." },
        { label: "Point Roberts teens crossing four times a day for school", img: "img/clue_s3_3.webp", expect: "p", why: "Small pressure: an exclave makes daily life harder, even on a calm border.", info: "About 1,000 people live in Point Roberts all year. It has only a tiny elementary school. Older students ride a bus about 25 miles through Canada to get to school, stopping at border checks each way." },
        { label: "Passport booths at the Blaine crossing", img: "img/clue_s3_4.webp", expect: "p", why: "Small pressure: a controlled border slows trade and travel.", info: "Blaine is one of the busiest crossings on the US-Canada border, with millions of cars a year. Officers check passports and cargo, and summer waits can stretch past an hour. Trucks often wait even longer." }
      ]
    },
    bid: {"types": [["Shape", "Geometric"], ["How it was made", "Antecedent"], ["How far it was marked", "Defined, delimited, then demarcated"], ["Who can cross", "Controlled"]], "dispute": 2, "q": "What causes the small problems at this border?", "opts": [["An oil field that crosses under the line", false], ["A treaty whose words describe two lines", false], ["A cultural line meant to separate two religions", false], ["Controlled crossings and an exclave", true]], "link": "A geometric line through nearly empty land, so no big dispute. The only problems are operational: slow crossings and the Point Roberts exclave."},
    hq: { surface: 1, pressure: "Low", source: "How it works", note: "Stable ground. The only problems are small and everyday." },
    think: "Using this border, explain the difference between defined, delimited, and demarcated."
  },

  /* ------------------------------------------------------------ 4 PARTITION */
  {
    id: "s4", bigIdea: "A line meant to separate cultures fails when the groups live mixed together.", num: 4, roman: "4", matchup: "B", short: "Partition",
    title: "Partition", place: "India and Pakistan, 1947",
    steps: ["brief", "map", "read"],
    bg: { a: "img/bg_s4_a.jpg", b: "img/bg_s4_b.jpg", c: "img/bg_s4_c.jpg" },
    bgLabel: { a: "Punjab plains: fields, canals, a village of neighbors", b: "Aerial: Punjab with a wandering pencil line", c: "Railway station at dusk, 1947" },
    heading: "A line drawn to follow culture",
    story: [
      "It is August 1947. In the cities of Lahore and Amritsar, about 30 miles apart, families crowd around radios. Their land is finally free from British rule. But nobody knows yet which new country their street will be in.",
      "Britain had ruled India for a long time. When it left in 1947, it split the land into two countries. India would be mostly Hindu. Pakistan would be mostly Muslim. The new border was a [[cultural consequent boundary]], drawn to follow religion. It was also a [[subsequent boundary]], drawn after millions of people already lived there. This split is called the Partition.",
      "A British lawyer named Cyril Radcliffe got about five weeks to draw the line. He had never been to India. He used old maps and population counts. Hindus, Muslims, and Sikhs lived mixed together, village by village, so no line could split them cleanly.",
      "The line was announced two days after the new countries were born. About 10 to 20 million people fled across it, in both directions. Fighting broke out, and hundreds of thousands of people were killed. Both countries still claim the region of Kashmir. That is a [[locational boundary dispute]].",
      "Today, at the crossing between the two cities, soldiers hold a loud flag ceremony every evening. They stomp and kick high while crowds cheer. It shows pride, and it shows the line is still tense."
    ],
    terms: {
      "cultural consequent boundary": "A border drawn to separate groups by religion, language, or ethnicity (shared heritage).",
      "subsequent boundary": "A border drawn after people already live in an area, often to separate cultures.",
      "locational boundary dispute": "An argument over where a border should be and who owns the land."
    },
    facts: [["~5 weeks", "Time Radcliffe had to draw the lines"], ["Aug 17, 1947", "The line is made public, 2 days after independence"], ["10 to 20 million", "People forced to leave their homes"]],
    voices: [
      { id: "harpreet", name: "Harpreet", age: 16, side: "Side A", where: "Lahore (now Pakistan), 1947", img: "img/portrait_s4_harpreet.webp",
        quote: "We heard the line would put Lahore in Pakistan. My father packed only what we could carry.",
        more: ["Our neighbors were Muslim. My mother left our house keys with them and said we'd be back in a month.", "We never went back. The line went through places we knew, but it was drawn by someone who never saw them."] },
      { id: "yusuf", name: "Yusuf", age: 16, side: "Side B", where: "Amritsar (now India), 1947", img: "img/portrait_s4_yusuf.webp",
        quote: "Amritsar was home. In August, home ended at a line nobody showed us.",
        more: ["Our train was full, with people on the roof. Some trains arrived with no one alive on them.", "My father kept the key to our house in his pocket the whole way. He said a line can take your home, but not your memory of it."] }
    ],
    map: {
      grid: [
        "KKKKKKKKKK",
        "PPPPPqIIII",
        "PPPPqqjIII",
        "PPPPqjjIII",
        "PPPPPjjIII",
        "PPPPPPjIII",
        "PPPPPPIIII"
      ],
      regions: {
        K: { name: "Kashmir (claimed by both)", country: "Disputed" },
        P: { name: "West Punjab", country: "Pakistan" },
        q: { name: "Lahore area", country: "Pakistan" },
        j: { name: "Amritsar area", country: "India" },
        I: { name: "East Punjab", country: "India" }
      },
      layers: [
        { key: "rel", name: "Religion (1947)", values: { K: "Muslim majority, Hindu ruler", P: "Muslim majority", q: "Mixed: many Hindus and Sikhs", j: "Mixed: many Muslims", I: "Hindu and Sikh majority" } },
        { key: "lang", name: "Language", values: { K: "Kashmiri and others", P: "Punjabi", q: "Punjabi", j: "Punjabi", I: "Punjabi" } },
        { key: "canal", name: "Rivers and canals", values: { K: "Mountain rivers", P: "Canals", q: "Shared canal system", j: "Shared canal system", I: "Canals" } }
      ],
      faults: [["q", "j"], ["P", "I"], ["K", "P"], ["K", "I"]],
      faultNote: "The line cuts through mixed villages, a shared language, and one set of farm canals.",
      question: {
        q: "Turn on the religion layer. Why couldn't any single line separate the communities in Punjab?",
        opts: [
          ["Most of Punjab was empty desert land.", false],
          ["Communities were mixed village by village.", true],
          ["The rivers kept moving the line every year.", false],
          ["Each religion lived in its own separate province.", false]
        ],
        why: "A line that separates cultures only works when groups live apart. In Punjab, they lived side by side, so millions ended up on the wrong side."
      }
    },
    source: {
      img: "img/source_s4.webp", title: "A 1947 newspaper map of the new Punjab line",
      excerpt: "[The newspaper prints Radcliffe's new line across Punjab. It shows which areas go to India and which go to Pakistan.]",
      who: "A British team led by Cyril Radcliffe", when: "August 1947",
      why: "To split British India into a mostly Hindu country and a mostly Muslim country"
    },
    scene: {
      img: "img/scene_s4.jpg", label: "India and Pakistan: refugee train, split village, border ceremony, two maps",
      clues: [
        { label: "Overcrowded refugee trains", img: "img/clue_s4_1.webp", expect: "p", why: "Huge numbers of people forced to flee is the strongest surface reading.", info: "In 1947, trains carried refugees both ways across Punjab, packed inside and riding on the roofs. Some trains were attacked on the way, and a few arrived with almost no one alive. For many families, this ride was the last time they saw home." },
        { label: "A village where the line runs between the fields and the houses", img: "img/clue_s4_2.webp", expect: "p", why: "A rushed line cut people off from their own land.", info: "Radcliffe drew from maps, not by walking the land. In some places his line ran between a village and its own fields, or cut off the canals that watered them. Overnight, farmers needed to cross an international border to reach their crops." },
        { label: "The border flag ceremony: a daily rivalry show", img: "img/clue_s4_3.webp", expect: "p", why: "The rivalry is turned into a ritual, but it is still a rivalry.", info: "Every evening at sunset, soldiers from India and Pakistan stomp, high-kick, and glare at each other while crowds cheer on each side. Then both flags come down at the same moment, and the gates slam shut. Thousands come to watch." },
        { label: "Kashmir drawn differently on Indian and Pakistani maps", img: "img/clue_s4_4.webp", expect: "p", why: "A locational dispute that has never been settled.", info: "India's official maps show all of Kashmir as part of India. Pakistan's maps show it as part of Pakistan. On the ground, a cease-fire line called the Line of Control splits the region, and the two countries have fought several wars over it." }
      ]
    },
    bid: {"types": [["How it was made", "Cultural consequent"], ["How it was made", "Subsequent"]], "dispute": 1, "q": "Which boundary type caused this dispute?", "opts": [["A geometric line through empty northern forest", false], ["A cultural consequent line in mixed areas", true], ["An open line where people cross with no checks", false], ["A line drawn over a shared underground oil field", false]], "link": "Cultural consequent and subsequent, so a locational dispute: the line tried to separate religions that lived mixed together, and both countries still claim Kashmir."},
    hq: { surface: 5, pressure: "High", source: "Cultural mismatch", note: "A major quake: a line meant to separate cultures, drawn through mixed villages." },
    think: "The 49th parallel ignored culture and stayed calm. The India-Pakistan line followed culture and turned violent. Why?"
  },

  /* ------------------------------------------------------------ 5 DMZ */
  {
    id: "s5", bigIdea: "A border can be quiet because soldiers hold it shut, not because the stress is gone.", num: 5, roman: "5", matchup: "C", short: "The Korean DMZ",
    title: "The Korean DMZ", place: "1953 to today",
    steps: ["brief", "map", "read"],
    bg: { a: "img/bg_s5_a.jpg", b: "img/bg_s5_b.jpg", c: "img/bg_s5_c.jpg" },
    bgLabel: { a: "Misty valley, fence line, cranes", b: "Aerial: a band of wild forest coast to coast", c: "Observation deck at dusk" },
    heading: "Quiet only because it is held shut",
    story: [
      "At a place called Panmunjom, blue huts sit right on the border between North and South Korea. Inside one, a table sits on the line. Walk around it, and for a few steps you are standing in North Korea.",
      "In 1945, the United States and the Soviet Union (a large communist country) split Korea in half along a straight line on the globe. In 1950, North Korea invaded the South. The fighting stopped in 1953 with a cease-fire, an agreement to stop shooting. No peace treaty was ever signed.",
      "The two sides made a strip of land between them, 160 miles long and 2.5 miles wide, called the DMZ. It is a [[militarized boundary]] and a [[demarcated boundary]], with fences, land mines, and guards. As an [[administered boundary]], it lets almost no people or goods cross.",
      "Because people stay out, the DMZ has become a home for rare birds and animals. In 2018, the leaders of both Koreas stepped across the line together. The border still stayed closed.",
      "It looks quiet. But it is quiet because of soldiers, not because the two sides agree."
    ],
    terms: {
      "militarized boundary": "A border with soldiers, fences, or walls that make it hard to cross.",
      "demarcated boundary": "A border marked on the ground with things like posts, fences, or walls.",
      "administered boundary": "The rules for running a border, such as who and what can cross."
    },
    facts: [["160 × 2.5 mi", "Length and width of the DMZ"], ["1953", "Fighting stops. No peace treaty is ever signed."], ["28,000+", "US troops in South Korea (2020, AMSCO)"]],
    voices: [
      { id: "jiwoo", name: "Ji-woo", age: 16, side: "Side A", where: "Paju, South Korea", img: "img/portrait_s5_jiwoo.webp",
        quote: "My grandfather has a sister he hasn't seen since 1950. She lives two hours away.",
        more: ["Every few years there are family reunion events. His name has never been picked.", "At school we practice drills. Most of us don't think about the border every day. Then the news says a missile test, and everyone thinks about it."] },
      { id: "north", name: "North Korea", age: null, side: "Side B", where: "No voice", img: "img/portrait_s5_empty.webp", noVoice: true,
        quote: "No one on this side can speak to us freely. That silence is part of the reading.",
        more: ["More than 30,000 North Koreans have reached the South since the 1990s. Almost none crossed the DMZ itself. Most went the long way, through China.", "When one side cannot answer, a surface reading is a guess. That is a reason to be careful, not a reason to call it calm."] }
    ],
    map: {
      grid: [
        "NNNNNNNNNN",
        "NNNNNNzzss",
        "NNNzzzyyss",
        "nzzyyySSSS",
        "zyySSSSSSS",
        "SSSSSSSSSS",
        "SSSSSSSSSS"
      ],
      regions: {
        N: { name: "North Korea", country: "North Korea" },
        n: { name: "North-held land south of the 38th", country: "North Korea" },
        z: { name: "DMZ, north half", country: "North Korea" },
        y: { name: "DMZ, south half", country: "South Korea" },
        s: { name: "South-held land north of the 38th", country: "South Korea" },
        S: { name: "South Korea", country: "South Korea" }
      },
      layers: [
        { key: "line45", name: "1945 line (38th parallel)", grid: ["NNNNNNNNNN", "NNNNNNNNNN", "NNNNNNNNNN", "SSSSSSSSSS", "SSSSSSSSSS", "SSSSSSSSSS", "SSSSSSSSSS"], values: { N: "North of the 38th parallel", S: "South of the 38th parallel" } },
        { key: "dmz", name: "DMZ today", values: { N: "North Korea", n: "North Korea", z: "Buffer zone, no one lives here", y: "Buffer zone, no one lives here", s: "South Korea", S: "South Korea" } },
        { key: "fam", name: "Families (1950)", values: { N: "One Korean people", n: "One Korean people", z: "One Korean people", y: "One Korean people", s: "One Korean people", S: "One Korean people" } }
      ],
      faults: [["z", "y"]],
      faultNote: "The same people live on both sides, kept apart by force.",
      question: {
        q: "Compare the 1945 line to today's DMZ. What changed?",
        opts: [
          ["The DMZ follows the 38th parallel exactly.", false],
          ["A geometric line became a militarized zone.", true],
          ["The border was moved far into the north.", false],
          ["The line was erased and the zone is open now.", false]
        ],
        why: "It started as a straight line drawn by outsiders. After the war, it became a guarded strip with fences that bends across the old line."
      }
    },
    source: {
      img: "img/source_s5.webp", title: "Korean cease-fire agreement, 1953 (shortened)",
      excerpt: "A line will be set between the two armies. Each side will pull back about 1 mile from it, making a zone with no troops in it.",
      who: "The United Nations forces, North Korea, and China", when: "July 1953",
      why: "To stop the fighting, even though the war was never settled"
    },
    scene: {
      img: "img/scene_s5.jpg", label: "DMZ: fence, family notes, cranes, loudspeakers",
      clues: [
        { label: "Double fences and guard posts", img: "img/clue_s5_1.webp", expect: "p", why: "The fences hold pressure in. Remove them and the stress is still there.", info: "Two tall fences topped with wire mark the edges of the DMZ, with guard posts and cameras watching day and night. Between them lie land mines from the war, many never cleared. Soldiers on each side can see each other." },
        { label: "Lists of families waiting for a reunion visit", img: "img/clue_s5_2.webp", expect: "p", why: "Families kept apart add stress that grows every year.", info: "More than 130,000 South Koreans signed up to meet family members in the North. Reunions are rare and small, a few hundred people at a time, and most of the people on the list have died while waiting." },
        { label: "Cranes and rare wildlife thriving in the empty zone", img: "img/clue_s5_3.webp", expect: "x", why: "Either answer works: it looks peaceful, but it is empty because people are kept out.", info: "Red-crowned cranes, among the rarest cranes on Earth, spend the winter near the DMZ. With people kept out for about 70 years, forests and wetlands have grown back. Scientists have counted thousands of plant and animal species inside." },
        { label: "Loudspeakers aimed across the line", img: "img/clue_s5_4.webp", expect: "p", why: "Both sides still treat the line as a front line.", info: "Giant speaker towers along the line have blasted music, news, and messages at the other side. They have been switched off and back on as relations rise and fall, sometimes more than once in a few years." }
      ]
    },
    bid: {"types": [["How it was made", "Superimposed (1945)"], ["Shape", "Geometric at first"], ["Who can cross", "Militarized"], ["How far it was marked", "Demarcated"]], "dispute": 1, "q": "Which boundary type explains why this dispute stays quiet?", "opts": [["An open line where people cross every day", false], ["A treaty line whose words describe two places", false], ["A superimposed line held shut by soldiers", true], ["A relic line that no longer works as a border", false]], "link": "Superimposed, then militarized, so a locational dispute that is held shut: both Koreas still claim the whole peninsula, and soldiers keep the line closed."},
    hq: { surface: 2, pressure: "Locked fault", source: "Outside power", note: "A low surface reading, but the stress underneath is high." },
    think: "This border looks quiet, but the stress underneath is high. How can both be true?"
  },

  /* ------------------------------------------------------------ 6 SCHENGEN */
  {
    id: "s6", bigIdea: "An open border comes under pressure when many people suddenly need to cross it.", num: 6, roman: "6", matchup: "C", short: "Schengen",
    title: "Schengen", place: "Europe, 1985 to 2020",
    steps: ["brief", "map", "read"],
    bg: { a: "img/bg_s6_a.jpg", b: "img/bg_s6_b.jpg", c: "img/bg_s6_c.jpg" },
    bgLabel: { a: "Highway through an abandoned customs station", b: "Aerial: Europe with faint old borders", c: "Schengen village on the Moselle at dusk" },
    heading: "The lines didn't move. How they worked did.",
    story: [
      "Near the village of Schengen, three countries meet in the middle of a river: France, Germany, and Luxembourg. There is no booth, no guard, and no gate. There is just a monument and a small museum.",
      "In 1985, five European countries signed an agreement in Schengen to stop checking people at their borders. Most of Europe joined later. The borders became [[open boundary|open boundaries]], so you can drive from Portugal to Finland without showing a passport. In Luxembourg, almost half of all workers live in another country.",
      "In 2015, more than a million people came to Europe asking for safety. Many were escaping war in Syria. Then in 2020, COVID spread. Countries argued about how open their borders should be. That is an [[operational boundary dispute]].",
      "Some countries brought back border checks. Open borders became [[controlled boundary|controlled boundaries]] again, at least for a while. Hungary built a fence on its border with Serbia. Europe’s outside edge got tougher, while many inside borders stayed open."
    ],
    terms: {
      "open boundary": "A border with no guards, so people cross freely.",
      "operational boundary dispute": "An argument over how a border works, such as who can cross or how trade moves.",
      "controlled boundary": "A border with checkpoints where you must show a passport."
    },
    facts: [["1985", "Agreement signed in Schengen, Luxembourg"], ["29", "Countries in the Schengen Area today"], ["~1.3 million", "People who asked Europe for safety in 2015"]],
    voices: [
      { id: "lea", name: "Léa", age: 16, side: "Side A", where: "Thionville, France", img: "img/portrait_s6_lea.webp",
        quote: "I cross into Luxembourg for school every morning. Most days I forget it's a border.",
        more: ["My mom works in Luxembourg too. Half our street does.", "During COVID, police checked cars at the border again. It took an hour to get to school. That's when I realized the border was still there, just sleeping."] },
      { id: "bence", name: "Bence", age: 16, side: "Side B", where: "Szeged, Hungary", img: "img/portrait_s6_bence.webp",
        quote: "In 2015 they built a fence near my town. Before that, the border was just a field.",
        more: ["Some people in my town felt safer with the fence. Others felt ashamed of it.", "My grandfather remembers an old fence on Hungary's western border, from when Europe was split in two. He never thought he'd see a new fence in his lifetime."] },
      { id: "rami", name: "Rami", age: 17, side: "Caught in between", where: "from Syria, seeking asylum", img: "img/portrait_s6_rami.webp",
        quote: "Every border I crossed had different rules. Some had none, and then suddenly they did.",
        more: ["In one country, they helped us onto a train. At the next one, the gate was shut.", "People talk about borders like lines on a map. For me, they were a line of people waiting in the rain."] }
    ],
    map: {
      grid: [
        "FFFLDDDDDD",
        "FFFLDDDDAA",
        "FFFFDDDAAA",
        "FFFFDDAAHH",
        "FFFFFAAHHH",
        "FFFFFAHHRR",
        "FFFFFAHRRR"
      ],
      regions: {
        F: { name: "France", country: "France" },
        L: { name: "Luxembourg", country: "Luxembourg" },
        D: { name: "Germany", country: "Germany" },
        A: { name: "Austria", country: "Austria" },
        H: { name: "Hungary", country: "Hungary" },
        R: { name: "Serbia", country: "Serbia" }
      },
      layers: [
        { key: "mem", name: "Schengen members", values: { F: "Member", L: "Member", D: "Member", A: "Member", H: "Member", R: "Not a member" } },
        { key: "route", name: "2015 migration route", values: { F: "Few arrivals", L: "Few arrivals", D: "Main destination", A: "Route", H: "Route", R: "Main route in" } },
        { key: "checks", name: "Checks 2016 to 2020", values: { F: "Checks returned for a time", L: "Open", D: "Checks returned at the Austrian border", A: "Checks returned", H: "Fence on the Serbian border", R: "Outside the area" } }
      ],
      faults: [["H", "R"], ["D", "A"]],
      faultNote: "Pressure built where the main migration route crossed borders.",
      question: {
        q: "Turn on “Checks 2016 to 2020.” Where did border checks come back?",
        opts: [
          ["Only on Luxembourg's borders.", false],
          ["On main routes that migrants used.", true],
          ["Everywhere outside of the European Union.", false],
          ["Nowhere, because Schengen bans all checks.", false]
        ],
        why: "The borders did not move. But on the busiest route, countries changed how the border worked. That is an operational dispute."
      }
    },
    source: {
      img: "img/source_s6.webp", title: "Schengen Agreement, 1985 (shortened)",
      excerpt: "The countries will slowly remove checks at their shared borders. People and goods will move between them more easily.",
      who: "Belgium, France, West Germany, Luxembourg, and the Netherlands", when: "June 1985",
      why: "To let people and goods move freely"
    },
    scene: {
      img: "img/scene_s6.jpg", label: "Europe: empty customs booth, commuters, fence, checkpoint",
      clues: [
        { label: "An empty, abandoned customs booth on a highway", img: "img/clue_s6_1.webp", expect: "s", why: "An open border: nobody needs the booth anymore.", info: "Old customs booths still stand on some highways between Schengen countries, empty and fading. Drivers roll past at highway speed without slowing down. Some booths have become cafes or museums. Others are just left to rust." },
        { label: "Commuters crossing every day for work", img: "img/clue_s6_2.webp", expect: "s", why: "Daily crossing ties both sides together.", info: "Every morning, hundreds of thousands of Europeans cross a border on the way to work, school, or the store. A nurse might live in France and work in Luxembourg. For them, the border is a sign on the highway, not a stop." },
        { label: "A razor-wire fence on the Hungary-Serbia border, 2015", img: "img/clue_s6_3.webp", expect: "p", why: "An open area closing its outside edge as more people arrive.", info: "In 2015, Hungary built a razor-wire fence about 110 miles long on its border with Serbia, in just a few months. Hungary is inside Schengen and Serbia is not, so this was Europe's outer edge. Other countries argued over whether fences were the answer." },
        { label: "A temporary police checkpoint, 2020", img: "img/clue_s6_4.webp", expect: "p", why: "Open borders became controlled again, at least for a while.", info: "When COVID spread in 2020, several Schengen countries brought back border checks, some almost overnight. Police stopped cars on roads that had been open for decades. Cross-border workers had to carry special papers to get to their jobs." }
      ]
    },
    bid: {"types": [["Who can cross", "Open"], ["Who can cross (2015 to 2020)", "Controlled again"]], "dispute": 2, "q": "Which boundary type caused this dispute?", "opts": [["A line drawn over a shared oil field", false], ["A treaty whose words describe two lines", false], ["A superimposed line drawn at the Berlin Conference", false], ["Open borders facing sudden crowds", true]], "link": "Open borders, so an operational dispute: the lines never moved, but countries fought over how open they should be when many people arrived."},
    hq: { surface: 3, pressure: "Building", source: "How it works", note: "Stable in 1985. Medium by 2015 to 2020, as the rules changed." },
    think: "One border in this matchup is open and one is closed. What problems does each one face?"
  },

  /* ------------------------------------------------------------ 7 CAUCASUS */
  {
    id: "s7", bigIdea: "When borders don't match where people live, groups fight to redraw them.", num: 7, roman: "7", matchup: "D", short: "The Caucasus",
    title: "The Caucasus", place: "Armenia, Azerbaijan, and Nagorno-Karabakh, 1988 to today",
    steps: ["brief", "map", "read"],
    bg: { a: "img/bg_s7_a.jpg", b: "img/bg_s7_b.jpg", c: "img/bg_s7_c.jpg" },
    bgLabel: { a: "Valley with a church and a mosque", b: "Aerial: the South Caucasus between two seas", c: "Mountain road checkpoint at dusk" },
    heading: "Lines that fit no one",
    story: [
      "Look at a map of the Caucasus Mountains, between Europe and Asia. Some pieces don’t connect. One part of Azerbaijan sits alone on the far side of Armenia. And until 2023, an area full of Armenians sat inside Azerbaijan.",
      "The Caucasus sits between three big powers: Russia, Turkey, and Iran. It is a [[shatterbelt]], a region pulled between rival powers and cultures.",
      "For about 70 years, this whole region was part of the Soviet Union, one huge communist country. Its leaders drew lines inside it. They put Nagorno-Karabakh, where mostly Armenians lived, inside Azerbaijan. They also left Nakhchivan, a part of Azerbaijan, cut off by Armenia. That made it an [[exclave]].",
      "The Soviet Union broke apart in 1991. Armenians in Karabakh wanted their land to join Armenia. That push is called [[irredentism]]. It became a [[locational boundary dispute]], and then a war. After more fighting, Azerbaijan took back the region in 2023, and almost all of its Armenians fled.",
      "In 2025, the two countries agreed on a peace deal. It includes a road to link Azerbaijan to Nakhchivan. By August 2026, the deal still had not been made official."
    ],
    terms: {
      "shatterbelt": "A region caught between rival powers or cultures, so fights break out easily.",
      "exclave": "A piece of a country that is cut off from the rest of it by another country.",
      "irredentism": "When a country tries to take land where people share its culture, or that it says it once owned.",
      "locational boundary dispute": "An argument over where a border should be and who owns the land."
    },
    facts: [["~30,000", "Deaths before the fighting stopped in 1994 (AMSCO)"], ["~100,000", "Ethnic Armenians who fled Nagorno-Karabakh in 2023"], ["Aug 2025", "Peace deal agreed. Still not official."]],
    voices: [
      { id: "anahit", name: "Anahit", age: 16, side: "Side A", where: "from Stepanakert, now in Yerevan", img: "img/portrait_s7_anahit.webp",
        quote: "My family left Stepanakert in 2023 with one car and almost no warning. Now I live in Yerevan.",
        more: ["We took photos of our school and our church before we left. My little brother asks if we can visit. I don't know what to tell him.", "People say peace is coming. I hope it's true. But peace on paper doesn't give us our house back."] },
      { id: "elnur", name: "Elnur", age: 16, side: "Side B", where: "Nakhchivan, Azerbaijan", img: "img/portrait_s7_elnur.webp",
        quote: "To visit Baku, my family flies over Armenia or drives through Iran. A new road might change that.",
        more: ["My grandparents remember when it was all one country and the border was just a line in an office.", "If the new road opens, I can visit Baku by bus. That would change everything for us. Some people worry who will control it."] }
    ],
    map: {
      grid: [
        "GGGGGGGGGG",
        "TTAAAzzzzC",
        "TTAAAkzzzC",
        "TxAAAkkzzC",
        "TxxAAzzzzC",
        "TIxxAIIIIC",
        "IIIIIIIIII"
      ],
      regions: {
        G: { name: "Georgia", country: "Georgia" },
        T: { name: "Turkey", country: "Turkey" },
        A: { name: "Armenia", country: "Armenia" },
        z: { name: "Azerbaijan", country: "Azerbaijan" },
        k: { name: "Nagorno-Karabakh", country: "Azerbaijan" },
        x: { name: "Nakhchivan (Azerbaijani exclave)", country: "Azerbaijan" },
        I: { name: "Iran", country: "Iran" },
        C: { name: "Caspian Sea", country: "sea" }
      },
      layers: [
        { key: "rel", name: "Religion", values: { G: "Christian (Georgian Orthodox)", T: "Muslim", A: "Christian (Armenian Apostolic)", z: "Muslim", k: "Christian until 2023", x: "Muslim", I: "Muslim", C: "Sea" } },
        { key: "eth", name: "Ethnic majority", values: { G: "Georgian", T: "Turkish", A: "Armenian", z: "Azerbaijani", k: "Armenian until 2023", x: "Azerbaijani", I: "Persian and others", C: "Sea" } },
        { key: "sov", name: "Soviet-era lines", values: { G: "Georgian SSR", T: "Outside the USSR", A: "Armenian SSR", z: "Azerbaijani SSR", k: "Azerbaijani SSR", x: "Azerbaijani SSR", I: "Outside the USSR", C: "Sea" } }
      ],
      faults: [["k", "A"], ["k", "z"], ["x", "A"]],
      faultNote: "Soviet lines put an Armenian area inside Azerbaijan and cut Nakhchivan off from the rest of its country.",
      question: {
        q: "Find Nakhchivan. What does someone there have to cross to reach the rest of Azerbaijan?",
        opts: [
          ["The Caspian Sea", false],
          ["Georgia", false],
          ["Armenia, or a detour through Iran", true],
          ["Nothing, because it shares a long land border.", false]
        ],
        why: "Nakhchivan is an exclave. A planned road through southern Armenia would connect it. That is why the road is part of the 2025 peace deal."
      }
    },
    source: {
      img: "img/source_s7.webp", title: "A Soviet map of Armenia and Azerbaijan from the 1920s",
      excerpt: "[The map shows lines inside the Soviet Union. Nagorno-Karabakh is drawn inside Azerbaijan. Armenia sits between Azerbaijan and Nakhchivan.]",
      who: "Leaders of the Soviet Union, in Moscow", when: "The 1920s",
      why: "To organize the region under Soviet control. The lines did not match where each group lived."
    },
    scene: {
      img: "img/scene_s7.jpg", label: "Caucasus: church and mosque, two maps, checkpoint, surveyors",
      clues: [
        { label: "An Armenian church and a mosque in the same valley", img: "img/clue_s7_1.webp", expect: "p", why: "Two communities, one valley, and a line that fits neither.", info: "In the Caucasus, Christian Armenians and Muslim Azerbaijanis once lived in villages side by side, sometimes in the same valley. Old churches and mosques still stand near each other, even where one group has left." },
        { label: "The same city marked two different ways on two maps", img: "img/clue_s7_2.webp", expect: "p", why: "When each side names and claims the same place, the dispute is locational.", info: "The main city of Nagorno-Karabakh is called Stepanakert by Armenians and Khankendi by Azerbaijanis. Each country's maps use its own name. Picking a name on a map is a way of saying who a place belongs to." },
        { label: "A checkpoint on the only road in", img: "img/clue_s7_3.webp", expect: "p", why: "Controlling one road can cut a whole region off.", info: "This was the only road from Nagorno-Karabakh to Armenia. In late 2022, Azerbaijan blocked it, and later set up a checkpoint. For months, food, medicine, and fuel could not get through. Then, in 2023, Azerbaijan attacked." },
        { label: "Surveyors marking the planned Nakhchivan transit route", img: "img/clue_s7_4.webp", expect: "s", why: "A corridor agreement could ease the pressure on the exclave.", info: "The 2025 deal plans a route across southern Armenia to connect Azerbaijan with Nakhchivan, with the United States helping to build it. Supporters say it could open up trade for the whole region. Critics worry about who will control the road." }
      ]
    },
    bid: {"types": [["How it was made", "Superimposed (Soviet lines)"], ["Region", "Shatterbelt"], ["Shape of the state", "Exclave (Nakhchivan)"]], "dispute": 1, "q": "Which boundary type caused this dispute?", "opts": [["A geometric line through land where no one lived", false], ["Superimposed lines that ignored the people", true], ["An open line where anyone can cross freely", false], ["A line drawn over a shared underground oil field", false]], "link": "Superimposed lines in a shatterbelt, so a locational dispute and irredentism: Armenians in Karabakh wanted to join Armenia, and the lines led to war."},
    hq: { surface: 5, pressure: "High", source: "Cultural mismatch", note: "Big quakes from 1988 to 2023. Calmer now, but the peace deal is not official yet." },
    think: "Why do places caught between rival powers see more fights over land than the US-Canada border does?"
  },

  /* ------------------------------------------------------------ 8 IRAQ KUWAIT */
  {
    id: "s8", bigIdea: "Borders run underground too, so oil or water below a line can start a war.", num: 8, roman: "8", matchup: "D", short: "Iraq and Kuwait",
    title: "Iraq and Kuwait", place: "1990",
    steps: ["brief", "map", "read"],
    bg: { a: "img/bg_s8_a.jpg", b: "img/bg_s8_b.jpg", c: "img/bg_s8_c.jpg" },
    bgLabel: { a: "Desert oil field with border pillars", b: "Cutaway: oil under both sides of the line", c: "Desert at dusk, distant oil fires" },
    heading: "The fight was underground",
    story: [
      "In 1991, the desert of Kuwait looked like the end of the world. More than 600 oil wells were on fire. The smoke was so thick it blocked the sun at noon.",
      "A huge pool of oil, called the Rumaila field, lies mostly under Iraq. Part of it reaches under the border into Kuwait. Iraq said Kuwait was drilling slanted wells under the line to take Iraq’s oil. That is an [[allocational boundary dispute]], a fight over resources.",
      "A border is a [[vertical plane]]. It goes down into the ground and up into the sky, not just across the land. So oil under the line is part of the border too.",
      "Iraq had just fought an eight-year war with Iran, and it owed Kuwait billions of dollars. Iraq also said Kuwait used to be part of Iraq, back when the Ottoman Empire (an old empire based in Turkey) ruled them both.",
      "In August 1990, Iraq invaded and said Kuwait was now part of Iraq. That claim was [[irredentism|irredentist]]. In 1991, the US and other countries pushed Iraq out. Then the United Nations, a group of almost every country, marked the border on the ground."
    ],
    terms: {
      "allocational boundary dispute": "An argument over resources that cross a border, like oil or water.",
      "vertical plane": "A border goes down into the ground and up into the sky, not just across the land.",
      "irredentism": "When a country tries to take land where people share its culture, or that it says it once owned."
    },
    facts: [["Aug 2, 1990", "Iraq invades Kuwait"], ["600+", "Kuwaiti oil wells set on fire by retreating Iraqi troops"], ["1993", "The United Nations marks the border on the ground"]],
    voices: [
      { id: "fatima", name: "Fatima", age: 16, side: "Side A", where: "Kuwait City, Kuwait", img: "img/portrait_s8_fatima.webp",
        quote: "In August 1990, my city woke up inside someone else's country.",
        more: ["My father was at work. My mother didn't let us leave the house for weeks.", "When the fires were burning, the sky was black at noon. I was little, but I remember thinking it was night all day."] },
      { id: "haider", name: "Haider", age: 16, side: "Side B", where: "Basra, Iraq", img: "img/portrait_s8_haider.webp",
        quote: "People in Basra said the oil was ours. Then the war came, and nobody won.",
        more: ["My uncle was a soldier. He came home quieter than he left.", "After the war, other countries cut off trade with Iraq for years. Medicine was hard to find. The border fight hurt everybody, not just the soldiers."] }
    ],
    map: {
      grid: [
        "QQQQQQQQQQ",
        "QQQQQQQQQQ",
        "QQQQooQQGG",
        "QQQQoppWGG",
        "SSQQppWWWG",
        "SSSSWWWWWG",
        "SSSSSSWWGG"
      ],
      regions: {
        Q: { name: "Iraq", country: "Iraq" },
        o: { name: "Rumaila field (Iraq side)", country: "Iraq" },
        p: { name: "Rumaila field (Kuwait side)", country: "Kuwait" },
        W: { name: "Kuwait", country: "Kuwait" },
        S: { name: "Saudi Arabia", country: "Saudi Arabia" },
        G: { name: "Persian Gulf", country: "sea" }
      },
      layers: [
        { key: "oil", name: "Oil underground", values: { Q: "No major field here", o: "Rumaila oil field", p: "Rumaila oil field", W: "Other Kuwaiti fields", S: "No major field here", G: "Sea" } },
        { key: "surf", name: "Surface", values: { Q: "Flat desert", o: "Flat desert", p: "Flat desert", W: "Flat desert", S: "Flat desert", G: "Sea" } }
      ],
      faults: [["o", "p"]],
      faultNote: "The surface is the same on both sides. The pressure is underground, where one oil field crosses the line.",
      question: {
        q: "Switch to “Oil underground.” Where is the Rumaila oil field?",
        opts: [
          ["Only under Kuwait", false],
          ["Mostly in Iraq, reaching into Kuwait", true],
          ["Only under Saudi Arabia", false],
          ["Offshore in the Gulf, past both coastlines", false]
        ],
        why: "The oil field crosses the line underground. Borders go down into the ground, so a well near the line can reach oil on the other side."
      }
    },
    source: {
      img: "img/source_s8.webp", title: "Slant drilling diagram (AMSCO p. 225), with Iraq's 1990 complaint",
      excerpt: "[Iraq's government said Kuwait was drilling slanted wells under the border to take oil from Iraq's part of the Rumaila field.]",
      who: "Iraq's government", when: "July 1990",
      why: "To give Iraq a reason to move against Kuwait"
    },
    scene: {
      img: "img/scene_s8.jpg", label: "Iraq-Kuwait: slant well, oil prices, UN pillars, oil fires",
      clues: [
        { label: "A cross-section showing a slanted well under the line", img: "img/clue_s8_1.webp", expect: "p", why: "The fight is about oil below the ground.", info: "A regular oil well goes straight down. A slant well is drilled at an angle, so it can reach oil far off to the side. Iraq claimed Kuwait used wells like this to pump oil from Iraq's side of the Rumaila field, and demanded billions of dollars." },
        { label: "Falling oil prices in 1990, hurting Iraq's ability to pay its debts", img: "img/clue_s8_2.webp", expect: "p", why: "Money trouble made every barrel of oil matter more.", info: "In 1990, Kuwait pumped more oil than its agreed limit, and prices fell. Iraq needed high prices to pay off its debts from the war with Iran. Saddam Hussein called the overproduction a kind of economic war." },
        { label: "New UN border pillars in the desert, 1993", img: "img/clue_s8_3.webp", expect: "s", why: "A neutral group marking the line on the ground makes it clear.", info: "After the war, a UN commission surveyed the border and set pillars along it in 1993. Iraq formally accepted the line in 1994. A neutral team, not either country, made the final call." },
        { label: "A black sky over burning oil wells", img: "img/clue_s8_4.webp", expect: "p", why: "The stored pressure released in war.", info: "As Iraqi troops retreated in 1991, they set more than 600 Kuwaiti oil wells on fire. Firefighting crews from around the world took about eight months to put them all out. The smoke spread across the region." }
      ]
    },
    bid: {"types": [["Shape", "Geometric (desert line)"], ["Below the surface", "Vertical plane"], ["How far it was marked", "Demarcated by the UN, 1993"]], "dispute": 3, "q": "Which boundary feature caused this dispute?", "opts": [["A cultural line splitting two religious groups", false], ["A treaty whose words describe two lines", false], ["A vertical plane through an oil field", true], ["An open line with no border checks at all", false]], "link": "The border is a vertical plane, so an allocational dispute: one oil field sits under both countries, and Iraq said Kuwait was taking its share."},
    hq: { surface: 5, pressure: "High", source: "Resources", note: "A major quake: a fight over oil that turned into an invasion." },
    think: "Why is a resource under a line harder to divide than land on top of it?"
  }
];

/* -------------------------------------------------- THE NEW CONTINENT */
/* Terrain: . sea  L land  M mountain  D desert  R river  I island */
const CONTINENT = {
  terrain: [
    "................",
    "...LLLLLLLLL....",
    "..LMLLLLLLLLL...",
    "..LMLLLDDLLLRL..",
    ".LLMLLDDDLLRLL..",
    ".LLMLLLDLLRLLL.I",
    ".LLMLLLLLRLLLL.I",
    "..LMLLLLRLLLL..I",
    "..LMLLLRLLLL....",
    "...LLLRLLLL.....",
    "....LLRLL.......",
    "................"
  ],
  oil: [[10, 5], [9, 6], [9, 5], [10, 6]],
  water: [[12, 3], [13, 4]],
  mines: [[5, 6], [5, 7]],
  pocket: [[10, 3]],
  oldLine: 8,
  lang: function (c, r) {
    if (CONTINENT.pocket.some(p => p[0] === c && p[1] === r)) return 3;
    if (c >= 15) return 4;
    if (c <= 4) return 1;
    if (r <= 4 && c <= 10) return 2;
    if (c >= 10) return 4;
    return 3;
  },
  rel: function (c, r) { return (r <= 5 && c < 15) ? "A" : "B"; },
  langNames: { 1: "Group 1 (Highland)", 2: "Group 2 (Northern)", 3: "Group 3 (Southern)", 4: "Group 4 (Eastern)" },
  relNames: { A: "Religion A", B: "Religion B" }
};

const STATE_COLORS = ["#C8455A", "#E07B39", "#3BA275", "#9A5BC2", "#C9A227"];

const BORDER_TYPES = [
  "Antecedent", "Subsequent", "Superimposed", "Physical consequent", "Cultural consequent", "Geometric"
];
const BORDER_FUNCTIONS = ["Open", "Controlled", "Militarized"];
const BORDER_STATUS = ["Defined only", "Defined and delimited", "Fully demarcated"];

const AGREEMENTS = [
  { key: "oil", label: "Joint drilling deal for the oil field" },
  { key: "water", label: "River water-sharing treaty" },
  { key: "refugee", label: "Shared plan for refugees at open borders" },
  { key: "pact", label: "Security pact among neighbors" },
  { key: "port", label: "Port-access treaty for any landlocked state" },
  { key: "corridor", label: "Corridor deal for any exclave" }
];

const AFTERSHOCKS = [
  { n: 1, title: "Oil is found deeper in the field under the river", year: 10, type: "Allocational (resource)", img: "img/event_01.jpg", up: "A line splits the oil field and there is no joint drilling deal: +2", down: "The field sits in one state, or there is a joint drilling deal: 0" },
  { n: 2, title: "Drought: the upstream state builds a dam", year: 15, type: "Allocational (resource)", img: "img/event_02.jpg", up: "The river runs through more than one state and there is no water treaty: +2 on borders that cross the river", down: "A water treaty is in place, or one state holds the whole river: 0" },
  { n: 3, title: "A refugee wave arrives from the northern power", year: 20, type: "Operational (functional)", img: "img/event_03.jpg", up: "No shared refugee plan: +1 on every open border", down: "A shared plan is in place, or borders are controlled: 0" },
  { n: 4, title: "A language group split by a line demands to join its kin", year: 25, type: "Locational; irredentism", img: "img/event_04.jpg", up: "A border splits a language group: +2 on that border", down: "Borders follow the language edges: 0" },
  { n: 5, title: "Surveyors find two “highest ridges”", year: 30, type: "Definitional", img: "img/event_05.jpg", up: "A border in the mountains is defined only: +2", down: "Mountain borders were delimited or demarcated: 0" },
  { n: 6, title: "An outside power offers to build a military base", year: 35, type: "Shatterbelt pressure", img: "img/event_06.jpg", up: "The northeast state has no security pact: +2 on its borders", down: "A security pact is in place: +1" },
  { n: 7, title: "Fishing fleets clash near the islands", year: 40, type: "Allocational (EEZ)", img: "img/event_07.jpg", up: "The islands are held by a different state than the nearest coast, or the strait was split unfairly: +2 on the sea zones", down: "Zones were drawn and the strait was split at the midpoint: 0" },
  { n: 8, title: "A neighbor closes its port to a landlocked state", year: 45, type: "Operational (functional)", img: "img/event_08.jpg", up: "A state has no coast and no port-access treaty: +2 on its borders", down: "A port-access treaty is in place: +1" },
  { n: 9, title: "A neighbor closes the road to an exclave", year: 50, type: "Operational (functional)", img: "img/event_09.jpg", up: "A state is split into separate pieces with no corridor deal: +2 on its borders", down: "A corridor deal is in place: 0" },
  { n: 10, title: "A regional trade bloc forms and border checks drop", year: 50, type: "Stabilizing", img: "img/event_10.jpg", up: "(none)", down: "Every open or controlled border goes down 1 (but never below 1)" }
];
