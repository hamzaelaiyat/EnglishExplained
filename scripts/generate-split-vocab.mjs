import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "public", "data", "vocab");
fs.mkdirSync(outDir, { recursive: true });

function makeItem(id, word, pos, unit, source, meaning, keywords, b2, b1) {
  return {
    id,
    word,
    pos,
    unit,
    source,
    meaning,
    keywords,
    b2Dialogue: b2.map(([speaker, text]) => ({ speaker, text })),
    b1Dialogue: b1.map(([speaker, text]) => ({ speaker, text })),
  };
}

const datasets = {
  "upstream-u1": {
    label: "Upstream Unit 1: Heritage & Domestic Life",
    unit: "Unit 1",
    source: "Upstream B2 U1",
    items: [
      makeItem("up-u1-1", "landscape", "n", "Unit 1", "Upstream B2 U1 / Al-Noby 2025", "Visible features across a large area of land, especially countryside.", ["countryside", "scenery", "terrain"], [["Nadia", "The desert landscape changes dramatically beyond the village."], ["Karim", "Yes, the cliffs and valleys look timeless."]], [["Nadia", "Look at the green landscape."], ["Karim", "It is very peaceful here."]]),
      makeItem("up-u1-2", "shrink", "v", "Unit 1", "Upstream B2 U1 / Al-Noby 2025", "Become smaller in size or amount (shrink, shrank, shrunk).", ["smaller", "reduce", "contract"], [["Layla", "The lake has shrunk after a long dry season."], ["Omar", "We need better water conservation."]], [["Layla", "The river will shrink in summer."], ["Omar", "Yes, there is less rain."]]),
      makeItem("up-u1-3", "iconic", "adj", "Unit 1", "Upstream B2 U1 / Al-Noby 2025", "Very famous or strongly associated with a place or person.", ["famous", "landmark", "symbolic"], [["Tariq", "The pyramids are iconic landmarks of ancient Egypt."], ["Hana", "Visitors recognise them immediately."]], [["Tariq", "This bridge is an iconic site."], ["Hana", "Everyone takes photos of it."]]),
      makeItem("up-u1-4", "habitat", "n", "Unit 1", "Upstream B2 U1 / Al-Noby 2025", "Natural home of a plant or animal.", ["environment", "home", "wildlife"], [["Salma", "Wetlands are a vital habitat for migrating birds."], ["Youssef", "Protecting them keeps the ecosystem balanced."]], [["Salma", "The forest is a habitat for deer."], ["Youssef", "We must protect it."]]),
      makeItem("up-u1-5", "safeguard", "v", "Unit 1", "Upstream B2 U1 / Al-Noby 2025", "Protect from harm; keep safe.", ["protect", "defend", "preserve"], [["Amira", "The new law safeguards ancient archaeological sites."], ["Ziad", "That prevents illegal excavation."]], [["Amira", "Rules safeguard the old castle."], ["Ziad", "Good, it stays safe."]]),
      makeItem("up-u1-6", "indigenous", "adj", "Unit 1", "Upstream B2 U1 / Al-Noby 2025", "Native to a place, especially people, plants, and culture.", ["native", "local", "original"], [["Dina", "Indigenous communities have preserved these crafts for centuries."], ["Rami", "Their knowledge of the land is remarkable."]], [["Dina", "These plants are indigenous here."], ["Rami", "They grow naturally."]]),
      makeItem("up-u1-7", "viable", "adj", "Unit 1", "Upstream B2 U1 / Al-Noby 2025", "Able to survive or work successfully.", ["workable", "feasible", "practical"], [["Mona", "The restoration plan must be financially viable."], ["Ali", "Otherwise, we cannot maintain it long-term."]], [["Mona", "Is this plan viable?"], ["Ali", "Yes, it can work well."]]),
      makeItem("up-u1-8", "intact", "adj", "Unit 1", "Upstream B2 U1 / Al-Noby 2025", "Whole and not damaged, broken, or spoiled.", ["unbroken", "complete", "undamaged"], [["Nour", "The stone inscription remained intact despite the sandstorms."], ["Fady", "Historians can still read every word."]], [["Nour", "The old wall is still intact."], ["Fady", "Nothing is broken."]]),
      makeItem("up-u1-9", "endure", "v", "Unit 1", "Upstream B2 U1 / Al-Noby 2025", "Bear difficulty; continue to exist or last.", ["last", "survive", "tolerate"], [["Heba", "The stone bridge has endured for centuries."], ["Sami", "Its builders chose durable materials."]], [["Heba", "Good friendships endure."], ["Sami", "They last a long time."]]),
      makeItem("up-u1-10", "outskirts", "plural n", "Unit 1", "Upstream B2 U1 / Companion", "Areas at the edge of a town or city.", ["edge", "suburbs", "border"], [["Lina", "They bought a quiet house on the outskirts of Cairo."], ["Tarek", "It is away from the city traffic."]], [["Lina", "We live on the outskirts."], ["Tarek", "It is quiet there."]]),
      makeItem("up-u1-11", "spacious", "adj", "Unit 1", "Upstream Companion U1", "Large, with plenty of room (opposite: cramped).", ["roomy", "large", "wide"], [["Sara", "The living room is bright and spacious."], ["Adel", "There is plenty of space for everyone."]], [["Sara", "Our new flat is spacious."], ["Adel", "It feels very big."]]),
      makeItem("up-u1-12", "impractical", "adj", "Unit 1", "Upstream B2 U1", "Not sensible or easy to use in practice.", ["unrealistic", "inconvenient", "unusable"], [["Maya", "A white carpet in the hallway is impractical."], ["Omar", "It would get dirty immediately."]], [["Maya", "High heels are impractical for hiking."], ["Omar", "Wear boots instead."]]),
      makeItem("up-u1-13", "redecorate", "v", "Unit 1", "Upstream B2 U1", "Renew or change the decoration of a room or building.", ["renovate", "paint", "refresh"], [["Nadia", "We plan to redecorate the kitchen this summer."], ["Karim", "New paint will brighten the whole room."]], [["Nadia", "Let's redecorate the bedroom."], ["Karim", "I will buy blue paint."]]),
      makeItem("up-u1-14", "double glazing", "n", "Unit 1", "Upstream B2 U1", "Two panes of glass with a space between, often for insulation.", ["windows", "insulation", "glass"], [["Tariq", "Double glazing keeps street noise out of the flat."], ["Hana", "It also saves energy in winter."]], [["Tariq", "Our windows have double glazing."], ["Hana", "The room is very quiet."]]),
      makeItem("up-u1-15", "evict", "v", "Unit 1", "Upstream B2 U1 / Companion", "Force someone to leave a property, usually legally.", ["expel", "remove", "eject"], [["Salma", "The landlord cannot evict tenants without proper notice."], ["Youssef", "The law protects renters."]], [["Salma", "They will evict him if he doesn't pay."], ["Youssef", "He needs to pay rent."]]),
      makeItem("up-u1-16", "convert into", "v phrase", "Unit 1", "Upstream B2 U1", "Change to a different form or use.", ["transform", "adapt", "turn into"], [["Amira", "They converted the old barn into a cosy guesthouse."], ["Ziad", "It kept its original wooden beams."]], [["Amira", "We can convert this room into a study."], ["Ziad", "Good idea."]]),
      makeItem("up-u1-17", "fully furnished", "adj phrase", "Unit 1", "Upstream B2 U1", "Supplied with all necessary furniture.", ["equipped", "ready", "decorated"], [["Dina", "The apartment is fully furnished, so we can move in today."], ["Rami", "We only need to bring our clothes."]], [["Dina", "Is the flat fully furnished?"], ["Rami", "Yes, it has a bed and sofa."]]),
      makeItem("up-u1-18", "power cut", "n phrase", "Unit 1", "Upstream B2 U1", "Temporary interruption of electricity.", ["blackout", "outage", "electricity"], [["Mona", "We had a sudden power cut during the storm."], ["Ali", "Luckily, we had a torch ready."]], [["Mona", "There was a power cut last night."], ["Ali", "The lights went out."]]),
      makeItem("up-u1-19", "once in a blue moon", "idiom", "Unit 1", "Upstream My Tutor U1", "Very rarely; almost never.", ["rarely", "seldom", "infrequently"], [["Nour", "My cousin lives abroad, so I see her once in a blue moon."], ["Fady", "Video calls help you stay in touch."]], [["Nour", "I eat fast food once in a blue moon."], ["Fady", "That is healthy."]]),
      makeItem("up-u1-20", "clear the air", "idiom", "Unit 1", "Upstream My Tutor U1", "Resolve tension or a misunderstanding by talking openly.", ["resolve", "talk", "reconcile"], [["Heba", "They had a quiet chat to clear the air after the argument."], ["Sami", "Now they are working together again."]], [["Heba", "Let's talk and clear the air."], ["Sami", "Yes, I want us to be friends."]]),
    ],
  },
  "ministry-u1": {
    label: "Ministry Unit 1: Egypt's Heritage",
    unit: "Unit 1",
    source: "Ministry G10 U1",
    items: [
      makeItem("min-u1-1", "heritage", "n", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "History, traditions, and values passed down from earlier generations.", ["tradition", "culture", "history"], [["Lina", "Protecting our cultural heritage connects the past with the future."], ["Tarek", "Museums and schools both play a role."]], [["Lina", "Egypt has a rich heritage."], ["Tarek", "We are proud of it."]]),
      makeItem("min-u1-2", "in harmony", "phrase", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "In agreement or a balanced relationship.", ["balance", "peace", "agreement"], [["Sara", "The past and present meet in harmony in this neighbourhood."], ["Adel", "Modern buildings respect the old architecture."]], [["Sara", "People live in harmony here."], ["Adel", "Everyone is friendly."]]),
      makeItem("min-u1-3", "significant", "adj", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "Important or large enough to matter.", ["important", "major", "notable"], [["Maya", "The discovery had a significant impact on historians."], ["Omar", "It changed how we understand trade routes."]], [["Maya", "This is a significant event."], ["Omar", "Yes, it matters a lot."]]),
      makeItem("min-u1-4", "civilization", "n", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "Developed society with institutions, knowledge, and culture.", ["society", "culture", "empire"], [["Nadia", "Ancient Egyptian civilization thrived along the Nile."], ["Karim", "Its achievements in medicine and writing still amaze us."]], [["Nadia", "We study ancient civilization."], ["Karim", "It is fascinating."]]),
      makeItem("min-u1-5", "inherit", "v", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "Receive traditions, property, or qualities from predecessors.", ["receive", "pass down", "legacy"], [["Tariq", "We inherit valuable traditions from our ancestors."], ["Hana", "It is our duty to pass them on."]], [["Tariq", "Children inherit traits from parents."], ["Hana", "Yes, like eye colour."]]),
      makeItem("min-u1-6", "crossroads", "n", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "Place where roads meet; meeting point of routes or ideas.", ["junction", "hub", "meeting point"], [["Salma", "Egypt was a crossroads for ancient trade and ideas."], ["Youssef", "Merchants travelled from many regions."]], [["Salma", "The town is a crossroads."], ["Youssef", "Many roads meet here."]]),
      makeItem("min-u1-7", "hieroglyphs", "plural n", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "Egyptian picture-based writing symbols.", ["symbols", "writing", "ancient"], [["Amira", "Hieroglyphs record the stories of ancient temples."], ["Ziad", "Scholars decoded them using the Rosetta Stone."]], [["Amira", "Look at the hieroglyphs on the wall."], ["Ziad", "They are picture words."]]),
      makeItem("min-u1-8", "national identity", "n phrase", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "Shared sense of belonging to a nation.", ["belonging", "culture", "pride"], [["Dina", "Preserving historic sites strengthens national identity."], ["Rami", "Young people feel connected to their roots."]], [["Dina", "Language is part of national identity."], ["Rami", "It unites people."]]),
      makeItem("min-u1-9", "preservation", "n", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "Keeping safe from damage or loss; maintaining.", ["protection", "care", "conservation"], [["Mona", "Heritage preservation requires both funding and public awareness."], ["Ali", "Volunteers can help too."]], [["Mona", "Preservation of old books is important."], ["Ali", "We must keep them safe."]]),
      makeItem("min-u1-10", "restore", "v", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "Return something damaged to a good condition.", ["repair", "rebuild", "renew"], [["Nour", "Experts are working to restore the old temple."], ["Fady", "They use traditional stone techniques."]], [["Nour", "They will restore the old house."], ["Fady", "It will look new again."]]),
      makeItem("min-u1-11", "determination", "n", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "Strong will to achieve a goal.", ["willpower", "resolve", "persistence"], [["Heba", "The team showed great determination after the first plan failed."], ["Sami", "They kept trying until they succeeded."]], [["Heba", "You need determination to succeed."], ["Sami", "Never give up."]]),
      makeItem("min-u1-12", "legacy", "n", "Unit 1", "Ministry G10 U1 / Al-Noby 2026", "Lasting effect or gift passed from the past.", ["inheritance", "gift", "impact"], [["Lina", "Ancient scholars left a lasting legacy of scientific knowledge."], ["Tarek", "Modern science still builds on it."]], [["Lina", "She left a wonderful legacy."], ["Tarek", "People will remember her."]]),
    ],
  },
  "upstream-u2": {
    label: "Upstream Unit 2: Communication & People",
    unit: "Unit 2",
    source: "Upstream B2 U2",
    items: [
      makeItem("up-u2-1", "transmit", "v", "Unit 2", "Upstream B2 U2 / Al-Noby 2025", "Send out or pass on a signal, message, sound, or information.", ["send", "broadcast", "signal"], [["Nadia", "The old transmitter can transmit a signal across the valley."], ["Karim", "Bell's invention changed communication forever."]], [["Nadia", "Radios transmit sound."], ["Karim", "Yes, over long distances."]]),
      makeItem("up-u2-2", "run out of", "phrasal verb", "Unit 2", "Upstream B2 U2 / Al-Noby 2025", "Use all of a supply so that none remains.", ["finish", "exhaust", "deplete"], [["Layla", "The power supply is low; we may run out of batteries."], ["Omar", "Let's bring spares."]], [["Layla", "We ran out of milk."], ["Omar", "I'll buy some."]]),
      makeItem("up-u2-3", "resume", "v", "Unit 2", "Upstream B2 U2 / Al-Noby 2025", "Start again after a pause or interruption.", ["continue", "restart", "proceed"], [["Tariq", "The class stopped during the alarm and resumed ten minutes later."], ["Hana", "Everyone focused quickly."]], [["Tariq", "We will resume the game soon."], ["Hana", "Good, I am ready."]]),
      makeItem("up-u2-4", "persistent", "adj", "Unit 2", "Upstream B2 U2 / Al-Noby 2025", "Continuing despite difficulty; not giving up.", ["determined", "steady", "tenacious"], [["Salma", "Persistent effort is what turns ideas into inventions."], ["Youssef", "Bell never gave up on his experiments."]], [["Salma", "He is very persistent."], ["Youssef", "He keeps trying."]]),
      makeItem("up-u2-5", "stubborn", "adj", "Unit 2", "Upstream B2 U2 / Al-Noby 2025", "Unwilling to change an opinion or follow advice.", ["obstinate", "headstrong", "firm"], [["Amira", "He can be stubborn and refuses to listen to advice."], ["Ziad", "Sometimes flexibility helps."]], [["Amira", "Don't be so stubborn."], ["Ziad", "Okay, I'll listen."]]),
      makeItem("up-u2-6", "intrigued", "adj", "Unit 2", "Upstream B2 U2 / Al-Noby 2025", "Very interested and wanting to know more.", ["curious", "fascinated", "interested"], [["Dina", "The student was intrigued by the strange machine."], ["Rami", "She asked ten questions about how it worked."]], [["Dina", "I am intrigued by this story."], ["Rami", "Me too, let's read more."]]),
      makeItem("up-u2-7", "proactive", "adj", "Unit 2", "Upstream B2 U2", "Taking action to cause or prepare for change instead of only reacting.", ["active", "initiative", "forward"], [["Mona", "Being proactive helps you solve problems before they grow."], ["Ali", "Planning ahead saves time."]], [["Mona", "Be proactive about your studies."], ["Ali", "I will start early."]]),
      makeItem("up-u2-8", "take for granted", "idiom", "Unit 2", "Upstream B2 U2", "Assume something is true or will always be available without appreciating it.", ["assume", "undervalue", "expect"], [["Nour", "Don't take clean water for granted; it is scarce in many places."], ["Fady", "We should use it carefully."]], [["Nour", "Don't take your friends for granted."], ["Fady", "I appreciate them."]]),
      makeItem("up-u2-9", "concentrate on", "phrase", "Unit 2", "Upstream B2 U2", "Give all your attention to something.", ["focus", "attend", "study"], [["Heba", "I need to concentrate on my revision tonight."], ["Sami", "Turn off your phone notifications."]], [["Heba", "Concentrate on the road."], ["Sami", "I am watching carefully."]]),
      makeItem("up-u2-10", "come up with", "phrasal verb", "Unit 2", "Upstream B2 U2", "Think of or produce an idea or solution.", ["invent", "propose", "create"], [["Lina", "The teacher asked the group to come up with a solution."], ["Tarek", "They brainstormed three ideas."]], [["Lina", "Can you come up with a plan?"], ["Tarek", "Let me think."]]),
      makeItem("up-u2-11", "as different as chalk and cheese", "idiom", "Unit 2", "Upstream B2 U2 / My Tutor", "Completely different from each other.", ["opposite", "unlike", "distinct"], [["Sara", "The twins look alike, but their personalities are as different as chalk and cheese."], ["Adel", "One is quiet and the other is talkative."]], [["Sara", "They are as different as chalk and cheese."], ["Adel", "Yes, totally different."]]),
      makeItem("up-u2-12", "unforgettable", "adj", "Unit 2", "Upstream B2 U2", "Impossible to forget because it is memorable.", ["memorable", "lasting", "remarkable"], [["Maya", "We found the new biography unforgettable."], ["Omar", "I couldn't stop reading it."]], [["Maya", "The trip was unforgettable."], ["Omar", "I will always remember it."]]),
    ],
  },
  "ministry-u2": {
    label: "Ministry Unit 2: Hands Help, Hearts Care",
    unit: "Unit 2",
    source: "Ministry G10 U2",
    items: [
      makeItem("min-u2-1", "empathy", "n", "Unit 2", "Ministry G10 U2 / Al-Noby 2026", "Ability to understand and share another person's feelings.", ["compassion", "understanding", "care"], [["Nadia", "Showing empathy helps neighbours feel less isolated."], ["Karim", "Small acts of kindness matter."]], [["Nadia", "Empathy makes us kinder."], ["Karim", "Yes, we understand others."]]),
      makeItem("min-u2-2", "volunteer", "n/v", "Unit 2", "Ministry G10 U2 / Al-Noby 2026", "Person who offers help without pay; offer to do that work.", ["help", "unpaid", "service"], [["Layla", "She decided to volunteer at the local community centre."], ["Omar", "Voluntary work builds confidence."]], [["Layla", "I volunteer on Saturdays."], ["Omar", "That is great."]]),
      makeItem("min-u2-3", "teamwork", "n", "Unit 2", "Ministry G10 U2 / Al-Noby 2026", "People cooperating to achieve a shared goal.", ["cooperation", "group", "collaboration"], [["Tariq", "The class showed great teamwork by finishing the clean-up together."], ["Hana", "Everyone did their part."]], [["Tariq", "Teamwork makes the job easier."], ["Hana", "Yes, we work together."]]),
      makeItem("min-u2-4", "overwhelmed", "adj", "Unit 2", "Ministry G10 U2 / Al-Noby 2026", "Feeling unable to cope with too much work or emotion.", ["stressed", "swamped", "burdened"], [["Salma", "Sama felt overwhelmed by her schoolwork until her neighbour helped."], ["Youssef", "Support makes a big difference."]], [["Salma", "I feel overwhelmed today."], ["Youssef", "Take a short break."]]),
      makeItem("min-u2-5", "irresistible", "adj", "Unit 2", "Ministry G10 U2 / Al-Noby 2026", "So attractive or appealing that it is hard to refuse.", ["tempting", "appealing", "charming"], [["Amira", "The smell of fresh bread from the oven was irresistible."], ["Ziad", "It cheered everyone up."]], [["Amira", "This cake is irresistible."], ["Ziad", "Have a slice!"]]),
      makeItem("min-u2-6", "obligation", "n", "Unit 2", "Ministry G10 U2 / Al-Noby 2026", "A duty or responsibility that a person must meet.", ["duty", "responsibility", "rule"], [["Dina", "Firefighters feel a strong obligation to serve their community."], ["Rami", "They train hard to stay calm."]], [["Dina", "We have an obligation to help."], ["Rami", "It is our duty."]]),
    ],
  },
  "ministry-u3": {
    label: "Ministry Unit 3: Truth Vs. Lies",
    unit: "Unit 3",
    source: "Ministry G10 U3",
    items: [
      makeItem("min-u3-1", "misinformation", "n", "Unit 3", "Ministry G10 U3 / Al-Noby 2026", "False or inaccurate information, whether or not shared deliberately.", ["falsehood", "fake news", "rumour"], [["Nadia", "Misinformation spreads quickly when people don't check sources."], ["Karim", "Always verify before sharing."]], [["Nadia", "Watch out for misinformation online."], ["Karim", "I will check the facts."]]),
      makeItem("min-u3-2", "verify", "v", "Unit 3", "Ministry G10 U3 / Al-Noby 2026", "Check or prove that something is true or accurate.", ["check", "confirm", "prove"], [["Layla", "Before reposting the claim, verify it with a second source."], ["Omar", "That is a smart habit."]], [["Layla", "Can you verify this news?"], ["Omar", "Let me check."]]),
      makeItem("min-u3-3", "suspicious", "adj", "Unit 3", "Ministry G10 U3 / Al-Noby 2026", "Seeming dishonest, unsafe, or unlikely to be genuine.", ["doubtful", "fishy", "unsafe"], [["Tariq", "The offer promised huge profits, so it seemed suspicious."], ["Hana", "It was definitely a scam."]], [["Tariq", "That email looks suspicious."], ["Hana", "Don't click the link."]]),
      makeItem("min-u3-4", "red flag", "idiom", "Unit 3", "Ministry G10 U3 / Al-Noby 2026", "Warning sign that something may be dishonest or unsafe.", ["warning", "danger", "sign"], [["Salma", "A sudden demand for your password is a major red flag."], ["Youssef", "Never share private data."]], [["Salma", "That is a red flag."], ["Youssef", "Let's be careful."]]),
      makeItem("min-u3-5", "wolves in sheep's clothing", "idiom", "Unit 3", "Ministry G10 U3 / Al-Noby 2026", "People who seem kind or harmless but hide harmful intentions.", ["deceptive", "fake", "hypocrite"], [["Amira", "Online scammers often act like wolves in sheep's clothing."], ["Ziad", "They pretend to be friendly."]], [["Amira", "Some people are wolves in sheep's clothing."], ["Ziad", "Trust, but verify."]]),
      makeItem("min-u3-6", "boundary", "n", "Unit 3", "Ministry G10 U3 / Al-Noby 2026", "Limit that protects a person's time, space, rights, or comfort.", ["limit", "border", "protection"], [["Dina", "A healthy personal boundary helps you refuse unreasonable requests."], ["Rami", "It protects your wellbeing."]], [["Dina", "Set clear boundaries."], ["Rami", "That is good advice."]]),
      makeItem("min-u3-7", "authenticity", "n", "Unit 3", "Ministry G10 U3 / Al-Noby 2026", "Quality of being real, genuine, and sincere.", ["genuineness", "truth", "realness"], [["Mona", "Readers value authenticity over a staged online lifestyle."], ["Ali", "Being real builds trust."]], [["Mona", "I like her authenticity."], ["Ali", "She is very genuine."]]),
      makeItem("min-u3-8", "exploit", "v", "Unit 3", "Ministry G10 U3 / Al-Noby 2026", "Use someone or something unfairly for your own benefit.", ["abuse", "use", "take advantage"], [["Nour", "Fake platforms exploit people's trust to steal data."], ["Fady", "Education helps users spot traps."]], [["Nour", "Don't let them exploit you."], ["Fady", "I will stay alert."]]),
    ],
  },
  "ministry-u4": {
    label: "Ministry Unit 4: Save and Shine",
    unit: "Unit 4",
    source: "Ministry G10 U4",
    items: [
      makeItem("min-u4-1", "sustainable", "adj", "Unit 4", "Ministry G10 U4", "Able to continue without exhausting resources or causing serious harm.", ["eco-friendly", "lasting", "green"], [["Nadia", "Sustainable production protects natural resources for future generations."], ["Karim", "Factories are adopting cleaner methods."]], [["Nadia", "We need sustainable energy."], ["Karim", "Solar power is great."]]),
      makeItem("min-u4-2", "green manufacturing", "n phrase", "Unit 4", "Ministry G10 U4", "Producing goods and operating factories while reducing environmental harm.", ["clean", "industry", "eco"], [["Layla", "Green manufacturing can cut waste and save water."], ["Omar", "It also lowers long-term costs."]], [["Layla", "What is green manufacturing?"], ["Omar", "Making things without polluting."]]),
      makeItem("min-u4-3", "cut down on", "phrasal verb", "Unit 4", "Ministry G10 U4", "Use or do less of something.", ["reduce", "decrease", "lessen"], [["Tariq", "Our school is trying to cut down on single-use plastic."], ["Hana", "Everyone brings a reusable bottle now."]], [["Tariq", "Cut down on sugar."], ["Hana", "I will drink water."]]),
      makeItem("min-u4-4", "depletion", "n", "Unit 4", "Ministry G10 U4", "Reduction in the amount or supply of something.", ["loss", "exhaustion", "shortage"], [["Salma", "Water depletion threatens dry regions."], ["Youssef", "Fixing leaks is a simple first step."]], [["Salma", "Resource depletion is a big problem."], ["Youssef", "We must conserve."]]),
      makeItem("min-u4-5", "initiative", "n", "Unit 4", "Ministry G10 U4", "New plan or action intended to solve a problem.", ["plan", "campaign", "action"], [["Amira", "Students began an initiative to survey school taps for leaks."], ["Ziad", "They saved thousands of litres."]], [["Amira", "Join our recycling initiative."], ["Ziad", "Count me in!"]]),
      makeItem("min-u4-6", "conserve", "v", "Unit 4", "Ministry G10 U4", "Protect or use carefully to prevent loss.", ["save", "protect", "preserve"], [["Dina", "Turning off lights when leaving a room helps conserve energy."], ["Rami", "Small habits add up."]], [["Dina", "Conserve water every day."], ["Rami", "Turn off the tap."]]),
    ],
  },
  "upstream-u5": {
    label: "Upstream Unit 5: Early to Bed (Health & Routines)",
    unit: "Unit 5",
    source: "Upstream B2 U5",
    items: [
      makeItem("up-u5-1", "biological clock", "n phrase", "Unit 5", "Upstream B2 U5 / Al-Noby 2025", "The body's natural timing system for sleep, eating, and repeated processes.", ["rhythm", "sleep", "body"], [["Nadia", "Travelling across time zones can disturb your biological clock."], ["Karim", "A steady sleep routine helps."]], [["Nadia", "My biological clock is off."], ["Karim", "Go to bed earlier."]]),
      makeItem("up-u5-2", "immune system", "n phrase", "Unit 5", "Upstream B2 U5 / Al-Noby 2025", "The body's system of protection against disease.", ["health", "defence", "protection"], [["Layla", "Good sleep and nutrition support the immune system."], ["Omar", "They help you fight viral infections."]], [["Layla", "Vitamins help your immune system."], ["Omar", "Eat more fruit."]]),
      makeItem("up-u5-3", "anxious", "adj", "Unit 5", "Upstream B2 U5 / Al-Noby 2025", "Worried and nervous, especially about something that may happen.", ["worried", "nervous", "tense"], [["Tariq", "She felt anxious about the medical test."], ["Hana", "Deep breathing helped her calm down."]], [["Tariq", "I feel anxious before exams."], ["Hana", "You will do fine."]]),
      makeItem("up-u5-4", "accident-prone", "adj", "Unit 5", "Upstream B2 U5 / Al-Noby 2025", "More likely than average to have accidents.", ["clumsy", "careless", "unlucky"], [["Salma", "My accident-prone cousin has already broken two mugs this week."], ["Youssef", "He should slow down!"]], [["Salma", "He is very accident-prone."], ["Youssef", "Yes, he trips often."]]),
      makeItem("up-u5-5", "perfectionist", "n", "Unit 5", "Upstream B2 U5 / Al-Noby 2025", "A person who wants everything to be perfect.", ["exact", "careful", "fussy"], [["Amira", "As a perfectionist, Lina checked every detail twice."], ["Ziad", "Her work is always accurate."]], [["Amira", "He is a perfectionist."], ["Ziad", "He wants zero mistakes."]]),
      makeItem("up-u5-6", "round-the-clock", "adj/adv", "Unit 5", "Upstream B2 U5 / Al-Noby 2025", "Continuing throughout the day and night.", ["nonstop", "24/7", "continuous"], [["Dina", "The hospital provides round-the-clock emergency care."], ["Rami", "Doctors work in shifts."]], [["Dina", "The shop is open round-the-clock."], ["Rami", "Day and night!"]]),
      makeItem("up-u5-7", "what makes somebody tick", "idiom", "Unit 5", "Upstream B2 U5 / Al-Noby 2025", "What motivates a person or explains their behaviour.", ["motivate", "personality", "reason"], [["Mona", "The interview helped us understand what makes the coach tick."], ["Ali", "He truly loves teaching."]], [["Mona", "I wonder what makes him tick."], ["Ali", "He is driven by curiosity."]]),
      makeItem("up-u5-8", "break the ice", "idiom", "Unit 5", "Upstream B2 U5 / Companion", "Say or do something that makes people feel relaxed in a new situation.", ["relax", "start", "chat"], [["Nour", "The teacher told a joke to break the ice on the first day."], ["Fady", "Everyone smiled."]], [["Nour", "Let's play a game to break the ice."], ["Fady", "Good idea."]]),
    ],
  },
  "ministry-u5": {
    label: "Ministry Unit 5: Using Technology at Schools",
    unit: "Unit 5",
    source: "Ministry G10 U5",
    items: [
      makeItem("min-u5-1", "fluency", "n", "Unit 5", "Ministry G10 U5", "Ability to speak or write a language smoothly and easily.", ["smoothness", "skill", "language"], [["Nadia", "Regular speaking practice builds fluency faster than cramming."], ["Karim", "Listening to native speakers helps too."]], [["Nadia", "I want to improve my fluency."], ["Karim", "Practise every day."]]),
      makeItem("min-u5-2", "multilingual", "adj", "Unit 5", "Ministry G10 U5", "Able to use several languages.", ["languages", "polyglot", "global"], [["Layla", "A multilingual website helps students from different countries."], ["Omar", "It promotes cultural exchange."]], [["Layla", "She is multilingual."], ["Omar", "She speaks three languages."]]),
      makeItem("min-u5-3", "worldview", "n", "Unit 5", "Ministry G10 U5", "A person's way of understanding the world.", ["perspective", "outlook", "mindset"], [["Tariq", "Learning a foreign language can broaden your worldview."], ["Hana", "You see things from another perspective."]], [["Tariq", "Travel changes your worldview."], ["Hana", "You learn so much."]]),
      makeItem("min-u5-4", "collaborate", "v", "Unit 5", "Ministry G10 U5", "Work jointly with others.", ["cooperate", "partner", "team up"], [["Salma", "Students collaborated on a podcast using an audio platform."], ["Youssef", "Each person recorded a section."]], [["Salma", "Let's collaborate on this project."], ["Youssef", "Sure, let's share tasks."]]),
      makeItem("min-u5-5", "enriching", "adj", "Unit 5", "Ministry G10 U5", "Improving life by adding knowledge, experience, or value.", ["rewarding", "valuable", "meaningful"], [["Amira", "The exchange programme was an enriching experience."], ["Ziad", "She made international friends."]], [["Amira", "Reading is an enriching hobby."], ["Ziad", "It teaches you a lot."]]),
    ],
  },
  "ministry-u6": {
    label: "Ministry Unit 6: Job Hunting",
    unit: "Unit 6",
    source: "Ministry G10 U6",
    items: [
      makeItem("min-u6-1", "networking", "n", "Unit 6", "Ministry G10 U6", "Building and maintaining professional relationships.", ["connections", "contacts", "career"], [["Nadia", "Networking can reveal job opportunities that aren't advertised."], ["Karim", "Attend industry events when you can."]], [["Nadia", "Networking helps you find jobs."], ["Karim", "Talk to people in your field."]]),
      makeItem("min-u6-2", "digital footprint", "n phrase", "Unit 6", "Ministry G10 U6", "Data and impressions a person leaves online.", ["online", "profile", "reputation"], [["Layla", "Employers often check a candidate's digital footprint."], ["Omar", "Keep your online presence professional."]], [["Layla", "Watch your digital footprint."], ["Omar", "Post carefully online."]]),
      makeItem("min-u6-3", "polished", "adj", "Unit 6", "Ministry G10 U6", "Carefully improved to look professional and effective.", ["refined", "clean", "professional"], [["Tariq", "Submit a polished resume tailored to the role."], ["Hana", "Check for any spelling errors first."]], [["Tariq", "Your CV looks very polished."], ["Hana", "Thank you, I edited it twice."]]),
      makeItem("min-u6-4", "make or break", "idiom", "Unit 6", "Ministry G10 U6", "Determine success or failure.", ["decide", "critical", "crucial"], [["Salma", "A first impression can make or break an interview."], ["Youssef", "Arrive on time and prepare well."]], [["Salma", "This test could make or break my grade."], ["Youssef", "Study hard!"]]),
      makeItem("min-u6-5", "stakeholder", "n", "Unit 6", "Ministry G10 U6", "Person or group affected by or interested in a project.", ["partner", "client", "team"], [["Amira", "The team consulted all stakeholders before launching the plan."], ["Ziad", "Everyone's feedback mattered."]], [["Amira", "We need to inform the stakeholders."], ["Ziad", "I will send an email."]]),
      makeItem("min-u6-6", "self-reflection", "n", "Unit 6", "Ministry G10 U6", "Careful thought about one's own strengths, interests, and experience.", ["thinking", "awareness", "review"], [["Dina", "Self-reflection clarifies your long-term career goals."], ["Rami", "It helps you choose the right path."]], [["Dina", "Take time for self-reflection."], ["Rami", "It helps you grow."]]),
    ],
  },
};

const manifest = [];
const allItems = [];
const seenWords = new Map();

for (const [slug, group] of Object.entries(datasets)) {
  const deduped = [];
  for (const item of group.items) {
    const key = `${item.word.toLowerCase()}::${item.unit}`;
    if (seenWords.has(key)) {
      const existing = seenWords.get(key);
      if (!existing.source.includes(item.source)) {
        existing.source = `${existing.source} • ${item.source}`;
      }
      continue;
    }
    seenWords.set(key, item);
    deduped.push(item);
    allItems.push(item);
  }
  fs.writeFileSync(path.join(outDir, `${slug}.json`), JSON.stringify(deduped, null, 2));
  manifest.push({
    id: slug,
    label: group.label,
    unit: group.unit,
    source: group.source,
    count: deduped.length,
    file: `/data/vocab/${slug}.json`,
  });
}

fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`Generated ${manifest.length} split vocab files (${allItems.length} deduplicated entries).`);
