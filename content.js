/* © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE. */
/* ==========================================================================
   content.js — THE ONLY FILE YOU NEED TO EDIT
   --------------------------------------------------------------------------
   Everything on the site comes from here. Change the text between quotes,
   save, commit. Rules of thumb:
   - Keep the commas and brackets exactly as they are.
   - To add an item to a list, copy an existing { ... } block, paste it,
     put a comma between blocks, and edit it.
   - Leave a link as "" to hide its button.
   - Before you publish: public or synthetic data only, and nothing
     from work beyond your job title.
   ========================================================================== */

window.SITE = {

  name: "Aminur",
  role: "Sr Analyst, Risk Management @ American Express",
  headline: "Learning ML one camp at a time.",
  intro: "I build things in my own time to find out how they work. Right now that means machine learning, one small project at a time, with mountain roads, films and Formula 1 in between. The camp below is playable.",

  // The hero scene: your dog's name, and everything you both say.
  // Add, remove or reword lines freely. One line from a list is picked each time.
  // {dog} becomes the dog's name. In the dog's lines, the part after | is the translation.
  dog: "Grumpy",
  quips: [                       // when someone clicks you
    "Every summit starts with one step.",
    "Next camp: an ML model of my own.",
    "I'm learning scikit-learn. It is also learning me.",
    "The tent is base camp. My projects live there.",
    "This backpack is 90% snacks, 10% Python.",
    "Overfitting? I only packed one jacket.",
    "There are hidden gems around here. I'm sworn to secrecy.",
    "Ask me about Formula 1. Actually, don't. We'll be here all night.",
    "You click, I talk. Fair trade."
  ],
  talk: {
    hello:    ["Hi! Come on in, the fire's warm.", "Oh, company! {dog}, act normal.", "Hi! Mind the dog. He's friendly to a fault."],
    back:     ["You came back! {dog} said you would.", "Welcome back. We saved you a spot by the fire.", "Look who's back. {dog} owes me a biscuit."],
    late:     ["Up late too? Pull up a log."],
    day:      ["Sun's back. So are my excuses.", "Golden hour. My good side is all of them."],
    night:    ["Lights out. Watch for shooting stars.", "Now it's cosy. Keep an eye on the sky."],
    pokes:    ["That tickles.", "Okay, I'm awake!", "You really like that button. I'm the button."],
    lifted:   ["Whoa! I can see my projects from here!", "Put me down. Gently. GENTLY.", "This was not on the route."],
    landed:   ["I meant to do that.", "Ten out of ten landing. Ask nobody.", "Gravity: still works."],
    jump:     ["Hup!", "Personal best!", "Did you see that?"],
    ride:     ["Hold on!", "Helmet hair, here I come.", "Meet you at the next chai stop!"],
    hop:      ["Wheeeee!", "Speed bump? What speed bump?", "Yes! Again!", "Is this what flying is?"],
    flip:     ["WOOOAAAH!", "The sky is down there!", "I regret nothing!"],
    landedFlip: ["DID YOU SEE THAT?!", "Stuck it! {dog}, tell me you filmed that.", "My legs are jelly. Again!"],
    wheelie:  ["One wheel is plenty.", "The front wheel was resting."],
    burnout:  ["Smells like victory. And rubber."],
    fire:     ["Now that's a campfire.", "Careful with my eyebrows.", "One log closer to marshmallows."],
    sit:      ["Best seat in the mountains.", "Five more minutes. I said that an hour ago."],
    roast:    ["Golden, not black. Patience...", "The trick is to wait. I'm bad at the trick."],
    cold:     ["Still cold. That's just a sweet pillow."],
    perfect:  ["Golden all over. Frame it.", "Perfect. No notes."],
    burnt:    ["It's not burnt, it's... smoky.", "Crunchy. Educational, but crunchy."],
    radio:    ["Oh, I love this one!", "Camp FM. Zero ads.", "{dog}, that's our song!"],
    quiet:    ["Fine. Crickets it is."],
    wish:     ["Wish made. Not telling you.", "I wished for fewer NaNs."],
    praise:   ["Good dog, {dog}!", "He brought it back! He always brings it back.", "Same stick. New excitement."],
    asleep:   ["Shh. He's dreaming of sticks.", "Look at those paws go."],
    dogPet:   ["Woof! | More. Left ear, please.", "Woof! | You may continue.", "Wuff. | I have decided to like you."],
    dogGo:    ["WOOF! | STICK!", "Woof! | On it, boss.", "Woof! | This is my moment."],
    dogLift:  ["Awooo! | I am a bird now!", "Yip! | Higher!"],
    dogLand:  ["Woof! | Again! Again!", "Wuff. | Nailed it."],
    dogWake:  ["Woof? | I wasn't asleep.", "Hrmf? | Is it dinner?"],
    dogCar:   ["WOOF?! | What was THAT?", "Woof! | I could catch it. I choose not to."],
    dogFact:  ["Woof. | Did it learn to fetch, though?", "Wuff. | I knew that.", "Woof! | Tell me another one.", "Hrmf. | And they call ME a good boy.", "Woof. | Is there a biscuit in this story?"]
  },
  // Little chats when nobody is clicking. "me" is you, "dog" is the dog.
  chats: [
    [["me", "{dog}, what's the capital of France?"], ["dog", "Woof. | Stick."], ["me", "Close enough."]],
    [["me", "I trained a model today."], ["dog", "Woof? | Does it fetch?"], ["me", "...It fetches data."]],
    [["dog", "Woof. | I smell marshmallows."], ["me", "Those are for guests."], ["dog", "Woof! | I am a guest!"]],
    [["me", "One day we'll ride to Spiti."], ["dog", "Woof! | I call front seat."]],
    [["dog", "Woof. | Your code has a bug."], ["me", "Where?!"], ["dog", "Woof. | I ate it."]],
    [["me", "Correlation is not causation, {dog}."], ["dog", "Woof. | I bark, treats appear."], ["me", "...Fair."]],
    [["me", "Box, box, box!"], ["dog", "Woof! | WHERE is the box?"], ["me", "It means a pit stop."]],
    [["me", "What's a decision tree?"], ["dog", "Woof. | The one I decide to visit."]],
    [["me", "Teaching a machine is like teaching you."], ["dog", "Woof! | Rewards. Lots of rewards."], ["me", "That's literally reinforcement learning."]],
    [["dog", "Wuff. | Something is behind that peak."], ["me", "It's just a mountain."], ["dog", "Woof. | It waved."]]
  ],
  // Facts about machine learning and AI. You tell them at camp. Keep them true.
  facts: [
    "In 1950 Alan Turing opened a paper with the question: can machines think?",
    "The name \"artificial intelligence\" comes from the proposal for a 1956 summer workshop at Dartmouth.",
    "Arthur Samuel made \"machine learning\" famous in 1959, with a program that got better at checkers by playing.",
    "The perceptron, an ancestor of today's neural networks, was described by Frank Rosenblatt in 1958.",
    "ELIZA, a chatbot from 1966, mostly turned your words back into questions. People still opened up to it.",
    "Bayes' theorem was published in 1763, two years after Bayes died. A friend found it in his papers.",
    "Fitting a line by least squares was published in 1805. We now call it machine learning.",
    "In 1997 IBM's Deep Blue beat world chess champion Garry Kasparov in a six-game match.",
    "In 2012 a neural network called AlexNet won a big image contest. It was trained on two gaming graphics cards.",
    "AlphaGo's move 37 against Lee Sedol looked like a mistake. Its own estimate: a human would play it 1 time in 10,000.",
    "The 2017 paper behind today's chatbots is called \"Attention Is All You Need\". Yes, like the Beatles song.",
    "The T in GPT stands for transformer, a design first built for translating languages.",
    "AlphaFold has predicted the shapes of over 200 million proteins. Its makers shared a 2024 Nobel Prize in Chemistry.",
    "The 2024 Nobel Prize in Physics went to John Hopfield and Geoffrey Hinton, for work behind neural networks.",
    "In 2012 a Google network watched YouTube stills and worked out what a cat looks like. Nobody had labelled the cats.",
    "In 2009 Netflix paid a million dollars for a 10% better film recommender.",
    "Random forests really are many decision trees voting. Leo Breiman named them in 2001.",
    "A Formula 1 car carries about 300 sensors and sends over a million data points a second.",
    "Phone cameras use machine learning to stack several shots into one good night photo.",
    "Apps can now name a bird from its song. The model reads the sound as a picture.",
    "Some weather forecasts now come from AI models that finish in minutes, not hours.",
    "The film explorer on this site uses cosine similarity: the angle between two lists of numbers.",
    "The classic beginner's dataset describes 150 iris flowers. It dates from 1936.",
    "Computers learned to read handwritten digits from MNIST: 70,000 scribbled numbers."
  ],
  capsule: "A time capsule! \"1958: a machine learns left from right.\" That's the perceptron.",

  // Your playlist, offered on the camp radio. Leave url "" to hide it.
  recap: { label: "My 2026 recap", url: "https://music.youtube.com/playlist?list=LRYRbuQDUAd_PfA664JIioslITxQTF_0CN4pw" },

  // Playlists offered in Loud Colours, under "Play from YouTube". They must be public or unlisted. Copy a block to add one:
  //   { name: "Road trip", url: "https://music.youtube.com/playlist?list=..." },
  loudPlaylists: [
  ],

  // Your favourite films and series. They get a gold star in the explorer.
  // Add more by title. If two share a name, add the year: "Rockstar (2011)".
  favourites: [
    "Friends", "Game of Thrones", "The Big Bang Theory", "The Middle",
    "3 Idiots", "Bareilly Ki Barfi", "Rockstar (2011)", "Tamasha", "Ra.One", "Udta Punjab",
    "Gangs of Wasseypur – Part 1", "Gangs of Wasseypur – Part 2", "Andhadhun", "Aashiqui 2", "Hamari Adhuri Kahani"
  ],

  // The 20 bubbles on the front page. "top" is the big one in the middle, "mine" get a gold star,
  // and "next" get a teal ring. After a change, run explorer/model/5_preview.py to redraw them.
  bubbles: {
    top: "Friends",
    mine: ["Game of Thrones", "The Big Bang Theory", "3 Idiots", "Gangs of Wasseypur – Part 1", "Andhadhun",
           "Udta Punjab", "Rockstar (2011)", "Tamasha", "Bareilly Ki Barfi"],
    next: ["House of the Dragon", "Young Sheldon", "Highway (2014)", "PK", "Badlapur", "Sacred Games",
           "12th Fail", "Rang De Basanti", "Ford v Ferrari", "Masaan"]
  },

  links: {
    linkedin: "https://www.linkedin.com/in/aminurar57/",
    github:   "https://github.com/aminurar57",
    whatsapp: "aminur.7",  // your WhatsApp username, without the @
    email:    ""           // optional, e.g. "you@example.com"
  },

  /* ---------- Projects ----------
     stage:  a short label shown above the title (anything you like)
     status: "live", "building", "planned" or "soon"
             "soon" shows a dashed placeholder card. Replace those
             blocks with your real projects as you ship them.
     stack:  tools used, shown as small tags
     Each one becomes a big card. short: the line on the card. what: the longer text behind "How it's made".
     go: the words on its button. looks: its pictures, as [name, picture, what to add to the link].
     Every picture needs two files: picture-wide.webp (1600 x 900) and picture-tall.webp (780 x 1040).
     Links:  leave "" until they exist; buttons appear automatically. */
  projects: [
    {
      stage: "Base camp",
      status: "live",
      name: "Film and Series Explorer",
      short: "Pick a film or series and its closest matches gather around it. 3,600 films, 1,000 series, my favourites starred.", go: "Explore",
      what: "Search a film or series and its closest matches gather around it as bubbles. Bigger bubbles are better rated, and nearer ones are more alike. It covers about 3,600 films and 1,000 series, from Hollywood to Hindi cinema and anime. My favourites wear a gold star, and you can mark your own.",
      learned: "Collecting open data, turning text into numbers with TF-IDF, cosine similarity, and testing recommendations on films the tuning never saw. It grew out of CampusX's movie recommender tutorial.",
      stack: ["Python", "scikit-learn", "TF-IDF", "t-SNE", "JavaScript"],
      mini: "bubbles",     // shows the bubble preview; delete this line to hide it
      repo: "https://github.com/aminurar57/aminurar57.github.io/tree/main/explorer/model",
      demo: "explorer/", post: "explorer/#about"
    },
    {
      stage: "The climb",
      status: "live",
      name: "Loud Colours",
      short: "Play any song and watch it move. 42 scenes that follow the beat, from fireworks to a quiet night sky.", go: "Play something",
      looks: [["Night sky", "loud/still-night-sky", "#start=night-sky"], ["Bougainvillea", "loud/still-bougainvillea", "#start=bougainvillea"], ["Fireworks", "loud/still-fireworks", "#start=fireworks"], ["Rangoli", "loud/still-rangoli", "#start=rangoli"], ["Open sea", "loud/still-open-sea", "#start=open-sea"]],
      what: "Remember media players that danced to your songs? This one fills the whole screen. It listens to any app on your computer, a browser tab, the mic or your own files, finds the beat and the notes, guesses the mood, and draws one of 42 scenes that play along, from laser shows to a quiet bougainvillea branch at sunset to a choir of monsters. It plays YouTube links too, and your words can dance along. Grumpy brings headphones.",
      learned: "Turning sound into numbers with the Fourier transform, finding a beat and its tempo in live audio, and drawing on the graphics card.",
      stack: ["JavaScript", "WebGL", "Web Audio", "Signal processing"],
      repo: "https://github.com/aminurar57/aminurar57.github.io/tree/main/loud", demo: "loud/", post: "notes/beat/"
    },
    {
      stage: "The long way round",
      status: "live",
      name: "Loud Miles",
      short: "An endless road with your music on the dashboard. Drive it yourself, or let the car do it.", go: "Take a drive",
      looks: [["Neon grid", "drive/still-neon", "#neon-57"], ["Maple road", "drive/still-maple", "#maple-57"], ["Monsoon coast", "drive/still-coast", "#coast-57"], ["Red desert", "drive/still-desert", "#desert-57"], ["Pine valley", "drive/still-pine", "#pine-57"]],
      what: "An endless 3D drive with Loud Colours on the dashboard. The car's screen really works, the roadside lights follow the beat, and the autopilot tells you why it does what it does. Pick from six places and eight cars, four of them far too fast, or let Sleep mode take you through a quiet night. Grumpy rides on the dashboard.",
      learned: "How drivers keep their distance in traffic, how a car steers itself along a path, why tyres let go, and testing it all on hundreds of simulated kilometres.",
      stack: ["JavaScript", "three.js", "WebGL", "Simulation"],
      repo: "https://github.com/aminurar57/aminurar57.github.io/tree/main/drive", demo: "drive/", post: ""
    },
    {
      stage: "Summit push",
      status: "soon",
      name: "Coming in 2027",
      what: "An applied AI project. Details when there's something worth showing.",
      learned: "",
      stack: [],
      repo: "", demo: "", post: ""
    }
  ],

  /* ---------- About ---------- */
  about: [
    "I learn by building. I get a first version working, look at it hard, and change whatever isn't right. This site has been redrawn again and again, and a whole garden of flowers and butterflies didn't survive the edit.",
    "I trained as a civil engineer, so I care about what holds up under load. I test an idea before I trust it, and I show the result even when it's modest.",
    "I use AI as a building partner. I set the direction, question what comes back, and keep only what works."
  ],

  experience: [
    {
      org: "American Express",
      role: "Senior Analyst, Risk Management",
      when: "Dec 2024 to present",
      points: [
        "Promoted to Senior Analyst in Aug 2026, after starting as Analyst, Risk Management (Dec 2024 to Jul 2026)."
      ]
    },
    {
      org: "OYO",
      role: "Business Analyst",
      when: "Jun 2024 to Dec 2024",
      points: [
        "Analysed key metrics with cross-functional teams to forecast demand and optimise pricing.",
        "Built interactive Power BI dashboards on SQL and Python so teams could make decisions in real time.",
        "Streamlined reporting, cutting data retrieval time by 20%.",
        "Gave revenue teams insight into customer behaviour and market dynamics."
      ]
    },
    {
      org: "Alcheringa, IIT Guwahati",
      role: "Head, Corporate Relations and Marketing",
      when: "May 2022 to Jun 2023",
      points: [
        "Led a team of 200+ to run the largest post-COVID edition of the cultural festival, with 150,000+ attendees.",
        "Negotiated sponsorships with major companies and local businesses, growing the festival budget 17% year on year.",
        "Cut operating costs by 10% through in-kind partnerships. Earlier: Marketing Executive (Jan 2021 to May 2022)."
      ]
    }
  ],

  // Education: [qualification, school, years]
  education: [
    ["B.Tech, Civil Engineering", "IIT Guwahati", "2020 to 2024"],
    ["Class 10-12, CBSE", "Dakshana Foundation & JNV", "2018 to 2020"],
     ["Class 6-10, CBSE", "Jawahar Navodaya Vidyalaya (JNV)", "2013 to 2018"]
  ],

  toolkit: ["SQL", "Statistics", "scikit-learn", "Strategy", "Python", "Stakeholder communication"],

  // What you're learning: [skill, "Mon YYYY"]. Each one appears on The route,
  // under whichever stage that month falls in.
  learning: [
    ["scikit-learn & model evaluation", "Dec 2026"],
    ["XGBoost, LightGBM, SHAP", "Jan 2027"],
    ["FastAPI, Docker, MLflow", "Feb 2027"],
    ["LLMs, RAG, agents, evals", "Mar 2027"]
  ],

  // The route: [stage, start "YYYY-MM-DD", end "YYYY-MM-DD"]
  roadmap: [
    ["Foundations",    "2026-11-30", "2027-01-11"],
    ["Machine Learning",       "2027-01-11", "2027-02-22"],
    ["Language models", "2027-02-22", "2027-04-05"],
    ["Build and share", "2027-04-05", "2027-05-31"]
  ],

  /* ---------- Notes / writing ----------
     Newest first. url: a LinkedIn post, a blog, anything.
     Notes with url "" are listed under "In the works", without a date. */
  notes: [
    { date: "2026-12", title: "How a web page hears a beat", url: "notes/beat/" },
    { date: "2026-12", title: "Similarity search is simple. Good recommendations aren't.", url: "notes/recommendations/" },
    { date: "2027-01", title: "What ML courses never teach", url: "" },
    { date: "2026-12", title: "A model that is 99.8% accurate and still useless", url: "" },
    { date: "2026-11", title: "Why I'm learning machine learning in public", url: "" }
  ],

  // The surprise for anyone who finishes all 10 missions. {dog} becomes your dog's name.
  // {name} is what they typed, if they typed anything.
  surprise: {
    shout: "You did it!",
    banner: "10 out of 10!",
    badge: "Camp champion",
    title: "You finished the whole camp",
    text: "All 10 missions. {dog} is impressed, and that almost never happens. Put your name on the badge and send it to me. I'd love to know you made it.",
    message: "Hi Aminur! {name}I finished all 10 missions at your camp. {dog} says hello."
  },

  // The endless ride. "stalls" is the story: one tea stall for each stretch of road. Every line here is yours to change.
  // {dog} becomes your dog's name. In "chatter", "me" is you and "dog" is the dog.
  ride: {
    title: "One more turn",
    intro: "An old friend hands you a flask of chai. Take it to Tashi, he says, at the last tea stall on this road. Keep it warm. {dog} is already in the trailer.",
    stalls: [
      { who: "Rinchen", place: "Pine valley", stamp: "Pines", say: "Tashi? He packed up and moved further along. Something about a better view. Here, let me top up that flask." },
      { who: "Meera", place: "The gorge", stamp: "Gorge", say: "He helped me fix this bridge, painted it blue, then left before it dried. Those are his boot prints. Mind the paint." },
      { who: "Farah", place: "Neon town", stamp: "Town", say: "Tashi ran the projector at our cinema for a year. He cried at every film. Including the comedies." },
      { who: "Old Norbu", place: "Above the clouds", stamp: "Clouds", say: "He sat right there and counted stars. Got to four thousand, lost his place, and laughed. Then he started again." },
      { who: "Dolma", place: "The snow pass", stamp: "Snow", say: "He left a scarf for your dog. Said a dog would come through one day. I didn't ask how he knew." },
      { who: "Karim", place: "The high desert", stamp: "Desert", say: "I asked him where the last stall was. Wherever the road feels finished, he said. Does it feel finished to you?" },
      { who: "Tashi", place: "The last stall", stamp: "Tashi", say: "You brought it, and it's still warm! I've been moving this stall for thirty years. Every time I thought the road was done, there was one more turn. Sit. Then take a flask back for me." },
    ],
    // after the story ends, the road carries on
    after: [
      "Tashi's friend, are you? He told everyone. The road is longer than he says, by the way.",
      "No news today. Good roads, good tea, one goat with opinions.",
      "Someone asked me what's at the end of this road. I said, a person asking the same question.",
      "{dog} has eaten two biscuits and signed for a third.",
      "You could stop here. You won't, though. I know that look.",
      "Every rider tells me they're nearly there. I pour the tea and say nothing.",
    ],
    chatter: [
      ["dog", "Smelled eleven things. Nine were good."],
      ["me", "One more turn. Then one more. That's the plan."],
      ["dog", "My route planner is simple: follow the snacks."],
      ["me", "If this road were a dataset, I'd never finish cleaning it."],
      ["dog", "I'm not barking. I'm navigating."],
      ["me", "A model would call this overfitting. I call it knowing the road."],
      ["dog", "Ears: aerodynamic. Tongue: less so."],
      ["me", "No signal for an hour. Best hour today."],
      ["dog", "Can we get a rickshaw?"],
      ["me", "Every hill looks smaller from the top. Science should look into that."],
      ["dog", "I gave that bump a seven."],
      ["me", "Good chai is mostly patience. And ginger."],
      ["dog", "Left at the big rock. There's only one road, but still."],
      ["me", "Machine learning tip: the road ahead is the test set."],
    ],
    crash: ["I meant to do that.", "The road moved.", "Bike's fine. Pride, less so.", "Let's not mention this at the next stall."],
    fell: ["Told you to jump.", "Thank you, balloon.", "That was a very deep puddle."],
    rick: ["After you, sir.", "He has right of way. And a horn.", "I could jump him, you know."],
    horn: ["Louder.", "That's my job.", "Nobody there. Good horn, though."],
    racer: ["Was that a racing car?", "He's going to miss the tea."],
    yeti: ["Did that yeti have a sign?", "We have no room. Sorry!"],
    cold: ["It happens to the best flasks. {dog} drank it anyway.", "Iced chai, then. {dog} says it's a trend.", "Tashi won't mind. The next flask is already on the stove."],
  },

  /* ---------- Beyond work ----------
     icon: "mountains", "riding", "games", "reading", "f1" or "films"
     link and linkText are optional */
  life: [
    { icon: "mountains", title: "Mountains", text: "Winter in Kinnaur, Spiti on the list. Mountain roads are where I think best." },
    { icon: "riding", title: "Riding", text: "A Royal Enfield Meteor 350 and any excuse for a long road." },
    { icon: "f1", title: "Formula 1", text: "A growing obsession: absurd speed, split-second strategy and a mountain of data. The camp has start lights if you fancy testing your reactions." },
    { icon: "films", title: "Films and series", text: "Friends is my all-time favourite. The rest of my list wears gold stars in the explorer.", link: "explorer/#favourites", linkText: "See them" },
    { icon: "games", title: "Games", text: "Video games, mostly for the love of it. So I made a small one: an endless ride, a flask of chai and a dog in the trailer.", link: "#ride", linkText: "Play it" },
    { icon: "reading", title: "Reading", text: "Agatha Christie is my favourite author. My pick is And Then There Were None. Trust nobody.", link: "explorer/#Q3241699", linkText: "A Christie mystery on film" }
  ]
};
