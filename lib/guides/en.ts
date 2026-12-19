import type { Guide, GuideSlug } from "@/lib/guide-article";

const howToMakeAiAnime: Guide = {
  article: {
    byline:
      "The pipeline behind Lost Garden Episode One, seventeen minutes of animation made by one person. Written for people who want to try it, not for people who want to be sold a tool.",
    sections: [
      {
        paragraphs: [
          "Most guides on this subject are tool reviews wearing a tutorial costume. This one is the order of operations that actually produced a finished episode, including the parts that waste the most time.",
          "The short version: the script is the constraint, not the model. Everything below follows from that.",
        ],
      },
      {
        heading: "1. Write the script before you open any generator",
        paragraphs: [
          "The temptation is to generate a beautiful shot first and build a story around it. That path produces a mood reel, never an episode. A shot that exists before the scene has nothing to serve, and you will keep it out of attachment rather than usefulness.",
          "Write scenes with intent. What does this scene change. What does the viewer know at the end that they did not know at the start. If a scene fails that test on paper, no amount of generation saves it.",
          "On Lost Garden the screenplay is written by hand in ScreenWeaver, which keeps the script as the single source of truth for everything downstream.",
        ],
      },
      {
        heading: "2. Build the world bible before the first image",
        paragraphs: [
          "A bible is a short document that fixes what cannot change: the light, the palette, the materials, the rules of the place. For the underground world of Lost Garden that means blue forests, cyan mist, wet stone, no sunlight, ever.",
          "This is not worldbuilding for pleasure. It is the reference you check a generated shot against, and it is the reason you can say no to an image that looks good and belongs to a different film.",
        ],
        callouts: [
          "A world bible is a rejection tool. Its value is measured in shots you throw away.",
        ],
      },
      {
        heading: "3. Storyboard from the script, scene by scene",
        paragraphs: [
          "Storyboarding is where you find out that half your scenes have no camera. A page of dialogue is not a sequence until someone decides where to stand.",
          "Generated boards are fine at this stage, because you are deciding framing and rhythm, not final art. What matters is that every shot in the board has a reason: what it shows, why it comes after the previous one, how long it needs to be.",
        ],
      },
      {
        heading: "4. Lock your characters before you generate a single shot",
        paragraphs: [
          "This is the step everyone skips, and it is the one that decides whether your episode reads as a film or as a slideshow of similar-looking strangers.",
          "Build a reference set per character: face, full body, silhouette, the two or three angles you will actually use. Keep those references next to the shots that use them rather than in a folder you forget. Consistency is a pipeline problem, not a prompting problem, and it is covered in its own guide.",
        ],
      },
      {
        heading: "5. Generate shots, and expect to throw most of them away",
        paragraphs: [
          "The realistic ratio is uncomfortable. Many shots need several attempts, some need a dozen, and some scenes get rewritten because the shot they need does not exist yet at any quality.",
          "Two habits save the most time. Generate at the length the edit needs rather than the length the model offers, because long generated shots drift and you will cut them down anyway. And judge a take against the bible before you judge it against your taste.",
          "On Lost Garden the image and video generation runs on Imaginode, which puts a large catalogue of models behind one canvas. The point is not model choice, it is being able to try the same shot on several models without rebuilding the setup each time.",
        ],
      },
      {
        heading: "6. Cut like an editor, not like a prompter",
        paragraphs: [
          "An edit is where an AI-assisted film either becomes a film or stays a collection of clips. Pacing, holds, when to stay on a face, when to cut away before the viewer notices a flaw: none of that comes out of a model.",
          "Cutting on movement hides a lot of drift. So does trusting a shorter shot. The instinct to hold on a beautiful generated frame is almost always wrong.",
        ],
      },
      {
        heading: "7. Sound is half the film and it is the half people skip",
        paragraphs: [
          "Footsteps on wet stone, the creak of empty armor, distance in a cavern. Sound is what convinces the viewer that the space is real, and it does more for that than any resolution increase.",
          "Music last, and less of it than you think. A generated score under every scene flattens the episode into a trailer.",
        ],
      },
      {
        heading: "What it actually costs",
        paragraphs: [
          "Time, mostly. Episode One of Lost Garden runs seventeen minutes and was written, directed, generated, edited and finished by one person. That is possible now and it was not possible three years ago, which is the genuinely new thing.",
          "It is not fast. Anyone promising a finished episode in a weekend is selling a demo.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "What is the minimum I need to start?",
      answer:
        "A script, a world bible, and a reference set for each character. The generation tools matter far less than those three documents, and starting without them is the most common reason projects stall.",
    },
    {
      question: "Which AI model should I use for anime?",
      answer:
        "The one that holds your character references best, which changes every few months. Pick a setup that lets you try the same shot on several models rather than committing to one, and judge on consistency rather than on the prettiest single frame.",
    },
    {
      question: "How long does an AI anime episode take to make?",
      answer:
        "For a seventeen minute episode made by one person, count in months, not weekends. Most of that time goes to rejected shots and to the edit, not to prompting.",
    },
    {
      question: "Do I need to know how to draw?",
      answer:
        "No, but you need to know how to look. The skill that matters is deciding what is wrong with a shot and why, which is closer to directing and editing than to drawing.",
    },
  ],
  related: [
    { label: "Is AI anime really anime?", href: "/is-ai-anime-real-anime" },
    { label: "AI anime vs traditional animation", href: "/ai-anime-vs-traditional-animation" },
    { label: "Keeping a character consistent across shots", href: "/ai-character-consistency" },
    { label: "The 6 best AI anime, ranked", href: "/best-ai-anime" },
    { label: "Lost Garden production notes", href: "/process" },
    { label: "Imaginode, the generation platform used", href: "https://imaginode.ai" },
  ],
};

const characterConsistency: Guide = {
  article: {
    byline:
      "Why generated characters drift between shots, and the working methods that keep a face recognisable across a seventeen minute episode.",
    sections: [
      {
        paragraphs: [
          "This is the problem that stops most AI animation projects. A single shot looks incredible. Two shots side by side look like two different people wearing the same costume, and the illusion collapses.",
          "There is no setting that fixes it. There are habits that reduce it to something an edit can absorb.",
        ],
      },
      {
        heading: "Why prompts alone always fail",
        paragraphs: [
          "A written description is a very low bandwidth way to specify a face. Silver hair, green eyes and a scar describes thousands of different people, and a model will happily give you a new one each time.",
          "Adding adjectives makes this worse, not better. Longer prompts drift further, because each extra term is another thing the model can weight differently between runs.",
        ],
        callouts: [
          "Every detail you specify in words instead of in an image is a detail that will change between shots.",
        ],
      },
      {
        heading: "Reference images beat descriptions, always",
        paragraphs: [
          "Build one reference set per character and reuse it everywhere: a clean face at eye level, a full body, a silhouette, and the specific angles your storyboard actually calls for. Three quarter view and profile are worth the effort because they are where most drift shows up.",
          "Keep those references inside the same workspace as the shots that use them. On Lost Garden that is what Imaginode is doing in the pipeline: a node canvas where a character reference sits next to every shot it feeds, rather than in a folder nobody reopens.",
        ],
      },
      {
        heading: "Design for consistency in the first place",
        paragraphs: [
          "The characters that survive generation are the ones with a readable silhouette and a small number of hard features. Lanterne is an empty armor with a lantern for a head. That shape is recognisable at any size, in any light, from any angle, even when the details underneath change.",
          "If your character is defined by a subtle face, you have chosen the hardest possible problem. Give them a shape, a colour and one object. That is what the eye actually tracks.",
        ],
      },
      {
        heading: "Accept drift where nobody looks",
        paragraphs: [
          "Rivets, folds, background props, the exact pattern on a sleeve: viewers do not track these and never have. Traditional animation has always simplified them for the same reason.",
          "Spend your attention on the three or four things that carry identity, and let the rest move. Trying to lock everything means locking nothing, because you will run out of patience before you run out of shots.",
        ],
      },
      {
        heading: "Shorter shots hide more",
        paragraphs: [
          "Drift is a function of duration. A two second shot rarely has time to betray itself. An eight second hold on a face will, no matter what you do.",
          "This is not a compromise, it is how action is cut anyway. If a shot needs to be long, find a reason for the camera to move or for the character to turn away.",
        ],
      },
      {
        heading: "Fix it in the edit, not in the generator",
        paragraphs: [
          "Cutting on movement hides a change the same way it always has. So does going wide, or putting the character in shadow, or cutting to what they are looking at instead of at them.",
          "Regenerate when a shot is wrong. Cut around it when a shot is merely imperfect. Telling those two apart quickly is most of the craft, and the main reason a finished episode exists at all.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Why do my AI characters change between shots?",
      answer:
        "Because a text prompt cannot specify a face precisely enough. Each generation is a fresh interpretation of your description. Reference images, reused across every shot, are the only reliable fix.",
    },
    {
      question: "How many reference images do I need per character?",
      answer:
        "Four to six covering face, full body, silhouette and the angles your storyboard needs. More than that stops helping and starts contradicting itself.",
    },
    {
      question: "Does character consistency depend on the model?",
      answer:
        "Partly. Models differ in how well they hold a reference, and the ranking changes every few months. But a well designed character with a clear silhouette survives a weak model, and a subtle face fails on a strong one.",
    },
    {
      question: "Can I keep a character consistent across a whole series?",
      answer:
        "Yes, if the reference set is versioned and reused rather than rebuilt each episode. Rebuilding references is how a character slowly becomes someone else between episode one and episode three.",
    },
  ],
  related: [
    { label: "Is AI anime really anime?", href: "/is-ai-anime-real-anime" },
    { label: "AI anime vs traditional animation", href: "/ai-anime-vs-traditional-animation" },
    { label: "How to make an AI anime, step by step", href: "/how-to-make-ai-anime" },
    { label: "The 6 best AI anime, ranked", href: "/best-ai-anime" },
    { label: "Lost Garden production notes", href: "/process" },
    { label: "Imaginode, the generation platform used", href: "https://imaginode.ai" },
  ],
};

const isAiAnimeRealAnime: Guide = {
  article: {
    byline:
      "The question comes up under every AI animation video. The major anime databases already answer it, and their answer has almost nothing to do with AI.",
    sections: [
      {
        paragraphs: [
          "Short version: the databases that catalogue anime define it by where it is produced, not by how it is drawn. On that definition, an AI-assisted series made in Japan is anime and a hand-drawn series made in France is not. The technique never enters into it.",
          "That is worth knowing before arguing about it, because most of the argument online is people using two different definitions at once.",
        ],
      },
      {
        heading: "What AniList actually requires",
        paragraphs: [
          "AniList accepts three regional categories and nothing else. Anime needs significant creative control from Japanese studios. Aeni needs South Korean studios. Donghua needs Chinese or Taiwanese studios.",
          "Their own worked example is RWBY. It has a Japanese dub. It was broadcast on Japanese television. It is still rejected, because the production company and the principal staff are American. Their submission form goes further and offers only four countries of origin, with no way to leave the field empty.",
        ],
        callouts: [
          "A Japanese dub and a Japanese broadcast are not enough. The creative control has to be Japanese.",
        ],
      },
      {
        heading: "What MyAnimeList requires",
        paragraphs: [
          "The same shape of rule. The work must be animated as a work of animation, professionally produced in Japan, and made for the Japanese market, with a narrow allowance for co-productions. RWBY fails there too, for the same reason.",
          "Anime News Network is the outlier of the three. Its encyclopedia is broader and does catalogue non-Japanese animation, which is why it is the one database an independent Western production can realistically join.",
        ],
      },
      {
        heading: "So where does AI fit",
        paragraphs: [
          "Nowhere in those rules. Not one of them mentions how the images are made.",
          "Twins Hinahima settles it in practice. It was produced by Frontier Works and KaKa Creation, aired on Tokyo MX in March 2025, and roughly 95% of its animation cuts involve generative AI. By every criterion above it is unambiguously anime. Meanwhile a French series drawn entirely by hand over ten years by two hundred people would not be.",
          "Whatever you think of AI in animation, it is not the line these databases draw.",
        ],
      },
      {
        heading: "The other definition, the one everyone actually uses",
        paragraphs: [
          "In ordinary speech, anime describes a visual and narrative tradition: the character design, the cutting, the register of emotion, the relationship to stillness. Under that definition plenty of non-Japanese work qualifies, and viewers apply it without hesitation.",
          "In Japan the word is broader still. Anime simply means animation, all of it, including Pixar.",
          "So there are at least three definitions in circulation: a production-origin one used by databases, a stylistic one used by viewers, and a literal one used in Japan. An argument that does not say which one it is using cannot be settled.",
        ],
      },
      {
        heading: "Where that leaves Lost Garden",
        paragraphs: [
          "Lost Garden is an independent animated series made in France, in the anime tradition, with an AI-assisted pipeline under human direction. It is anime by the stylistic definition and not by the database one, and both of those statements are useful.",
          "Being precise about it is not modesty, it is practical. It is why the project belongs in the Anime News Network encyclopedia, on IMDb and on TMDB, and not on AniList or MyAnimeList. Submitting to the wrong place wastes everyone's time and gets you rejected on a rule that has nothing to do with your work.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Is AI anime real anime?",
      answer:
        "It depends which definition you use. AniList and MyAnimeList define anime by Japanese production, so an AI-assisted Japanese series qualifies and a hand-drawn Western one does not. By the stylistic definition most viewers use, AI-assisted work in the anime tradition counts.",
    },
    {
      question: "Has an AI anime been accepted as anime by the industry?",
      answer:
        "Yes. Twins Hinahima was produced by Frontier Works and KaKa Creation, aired on Tokyo MX in March 2025, and uses generative AI in roughly 95% of its animation cuts. It meets every database criterion.",
    },
    {
      question: "Why do AniList and MyAnimeList reject Western animation?",
      answer:
        "Because both define anime by production origin. AniList's own example is RWBY, rejected despite a Japanese dub and Japanese broadcast, because the production and principal staff are American. MyAnimeList requires professional production in Japan for the Japanese market.",
    },
    {
      question: "Which database accepts independent Western animation?",
      answer:
        "Anime News Network's encyclopedia is broader than AniList and MyAnimeList and does catalogue non-Japanese animation. IMDb, TMDB and Wikidata have no regional restriction at all.",
    },
  ],
  related: [
    { label: "The 6 best AI anime, ranked", href: "/best-ai-anime" },
    { label: "AI anime vs traditional animation", href: "/ai-anime-vs-traditional-animation" },
    { label: "How to make an AI anime, step by step", href: "/how-to-make-ai-anime" },
    { label: "Lost Garden production notes", href: "/process" },
  ],
};

const aiVsTraditional: Guide = {
  article: {
    byline:
      "A comparison written from the inside, after finishing a seventeen minute episode alone. What an AI-assisted pipeline genuinely changes, what it leaves exactly as it was, and where it is still worse.",
    sections: [
      {
        paragraphs: [
          "Most comparisons on this subject are written by people selling one side. This one comes from having produced an episode with the AI-assisted pipeline, and from watching what it did and did not solve.",
        ],
      },
      {
        heading: "What genuinely changes: the floor",
        paragraphs: [
          "Seventeen minutes of animation used to require a studio, a schedule and a payroll. It now takes one person and a year. That is the whole story, and everything else people claim about AI animation is smaller than this.",
          "It does not make animation cheap. It makes it possible at a scale of one, which is a different thing and a more interesting one.",
        ],
      },
      {
        heading: "What changes: iteration, and therefore taste",
        paragraphs: [
          "In a traditional pipeline a shot is expensive enough that you commit to it at the storyboard. In a generated pipeline you can look at forty versions of the same shot before choosing.",
          "That sounds purely good and is not. Choosing between forty options is a skill, and without a world bible to check against you will pick the prettiest rather than the right one. The bottleneck moves from making images to judging them.",
        ],
        callouts: [
          "The scarce resource stops being production capacity and becomes judgement.",
        ],
      },
      {
        heading: "What does not change at all",
        list: [
          "Writing. A weak scene is weak at any resolution.",
          "Storyboarding intent. Someone still decides where the camera stands and why.",
          "Editing. Pacing, holds and cuts are still the difference between a film and a reel.",
          "Sound. Still half the result, still the half people skip.",
          "The hit rate. Most takes are bad in both pipelines. Only the cost of a bad take changed.",
        ],
      },
      {
        heading: "Where AI is clearly worse",
        paragraphs: [
          "Character consistency across shots is the obvious one, and it is a pipeline problem rather than a prompting problem. Hands and small props remain unreliable. Long holds on a face betray drift that a two second shot hides.",
          "Deliberate timing is the deeper gap. A traditional animator decides that a gesture takes eleven frames because eleven is funnier than twelve. Generated motion does not offer that control, and the difference shows in comedy and in fight choreography more than anywhere else.",
        ],
      },
      {
        heading: "Where AI is clearly better",
        paragraphs: [
          "Exploring a visual direction before committing. Environments, light, atmosphere, the texture of a world: these come back faster and richer than a small team could draw them.",
          "Volume of attempts is the other one. Being able to fail forty times on a shot that matters is a luxury a scheduled production does not have.",
        ],
      },
      {
        heading: "The honest verdict",
        paragraphs: [
          "It is not a replacement pipeline, it is a different set of constraints. A studio still does character acting and choreography that no generated shot reaches. A single person can now finish a coherent episode with a world of their own, which no single person could do before.",
          "Both of those are true at once, and anyone telling you only one of them is selling something.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Is AI animation cheaper than traditional animation?",
      answer:
        "Cheaper in payroll, not in time. The cost moves from a team to one person's months. What actually changes is that a production of this length becomes possible for one person at all, which was not the case a few years ago.",
    },
    {
      question: "Is AI animation faster?",
      answer:
        "Individual shots are faster. The project is not, because most of the time goes to rejected takes and to the edit. A seventeen minute episode made alone still counts in months.",
    },
    {
      question: "What can traditional animation still do better?",
      answer:
        "Deliberate timing and character acting. An animator choosing that a gesture lasts eleven frames rather than twelve has control that generated motion does not offer, and it shows most in comedy and fight choreography.",
    },
    {
      question: "Will AI replace animators?",
      answer:
        "It has not replaced the parts of the work that decide whether a scene lands: writing, staging, editing, timing. It has lowered the barrier for people who could not produce animation at all. Those are different effects and both are happening.",
    },
  ],
  related: [
    { label: "How to make an AI anime, step by step", href: "/how-to-make-ai-anime" },
    { label: "Keeping a character consistent across shots", href: "/ai-character-consistency" },
    { label: "Is AI anime really anime?", href: "/is-ai-anime-real-anime" },
    { label: "AI anime vs traditional animation", href: "/ai-anime-vs-traditional-animation" },
    { label: "The 6 best AI anime, ranked", href: "/best-ai-anime" },
  ],
};

const publicDomainFantasy: Guide = {
  article: {
    byline:
      "Starting an AI anime from a fantasy novel that is already free: what the public domain lets you take, and what it does not.",
    sections: [
      {
        paragraphs: [
          "Lost Garden started with a world bible: blue forests, cyan mist, wet stone, no sunlight, ever. Writing that bible took longer than any single scene. If you want to make an AI anime and have no world yet, there is another way in. Start from a fantasy novel that is already in the public domain, and let its author do the worldbuilding.",
          "The catch is knowing what \"public domain\" covers. The story itself is free. A lot of what has grown around it since is not.",
        ],
      },
      {
        heading: "Fantasy existed before Tolkien",
        paragraphs: [
          "Modern fantasy did not start in 1954. William Morris, the English designer and writer who died in 1896, was writing novels set in invented worlds decades earlier. The Wood Beyond the World (1894) sends a young merchant into a forest ruled by an enchantress. The House of the Wolfings (1889) sets Gothic tribes against Rome, in prose broken up by songs. Tolkien named Morris among his sources in his letters.",
          "Those books are free everywhere, because Morris has been dead for more than a century. Many fantasy and weird fiction novels from the same period, by David Lindsay, Algernon Blackwood or C. J. Cutcliffe Hyne, are free in the US, the UK and the EU. Each comes with its own geography and its own rules, and far fewer people adapt them than adapt Dracula.",
        ],
      },
      {
        heading: "What the public domain gives you",
        paragraphs: [
          "When a novel is in the public domain, you can take:",
        ],
        list: [
          "The plot, in full or in part, and you can change it.",
          "The characters, their names and everything the author says about them.",
          "The world, with its places, its rules and its history.",
          "The author's descriptions, which are the raw material of your bible: what the light looks like, what people wear, what the buildings are made of.",
          "Old illustrations, if the illustrator also died long enough ago. Check the illustrator separately from the author.",
        ],
        trailingParagraphs: [
          "For an AI anime, the descriptions matter most. Read the novel with a notebook and copy every line that describes something you could see. Group them by place and by character. That is the first draft of a world bible, and it is consistent from the start, because one person wrote all of it.",
        ],
      },
      {
        heading: "What it does not give you",
        paragraphs: [
          "Earlier adaptations. If a studio already made an anime or a film from the book, its character designs, its music and the scenes it added belong to that studio. Work from the novel itself, and do not feed frames from an earlier adaptation to an image model as references.",
          "A studio's look. Copyright generally protects specific works, not a style in the abstract. That still does not make it a good idea to put a studio's or an artist's name in a prompt. You get images that sit close to someone else's work, and some festivals and platforms ask how an AI work was made. Build your own look from the book's descriptions instead, the way the Lost Garden bible fixes its own palette.",
          "Recent translations. The original text is free. A translation is a separate work, protected in the EU for 70 years after the translator's death. Work from the original language, or write your own dialogue.",
          "Trademarks. Some companies register famous character names as trademarks for films and toys, long after the books went out of copyright. Before a name goes into your title, look it up in the [USPTO trademark search](https://tmsearch.uspto.gov/) and in [EUIPO eSearch](https://euipo.europa.eu/eSearch/).",
          "Every country at once. A YouTube episode is watched everywhere. The EU protects works for 70 years after the author's death, Mexico for 100, and Spain for 80 when the author died before 7 December 1987. Morris is free in all of them. A writer who died in 1951, like Blackwood, is still protected in Mexico and Spain. Check the countries where your episode will be seen before you start.",
          "None of this replaces a lawyer. For a commercial release, show your notes to a copyright specialist.",
        ],
      },
      {
        heading: "From the novel to the first episode",
        paragraphs: [
          "Once the rights are clear, the pipeline is the same as for an original series, with one difference: the script is an adaptation. Cut the novel down to one thread per episode, write scenes with intent, then build the bible and the character references before you generate a single shot. The order of operations is in [how to make an AI anime, step by step](/how-to-make-ai-anime), and the reference sets that keep faces stable are in [AI character consistency](/ai-character-consistency).",
          "Keep the author's words close. When a generated shot looks good but contradicts the book's description, the book wins. Holding to one source is what makes an adaptation look like a single world rather than a run of pretty, unrelated frames.",
        ],
      },
      {
        heading: "Where to read the books",
        paragraphs: [
          "The English texts of Morris's novels are in public domain libraries such as Project Gutenberg. If you read French, the publisher Relume has translated both novels in full, and [William Morris's author page at Relume](https://relume-editions.com/en/authors/william-morris/) lists them. Those translations are protected, so read them for the stories and adapt from the English.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Can I make an anime from a public domain novel and publish it on YouTube?",
      answer:
        "Yes, if the novel is free in the countries where your episode will be seen and you adapt from the original text or a translation that is itself free. Your anime is a new work and belongs to you. Credit the author.",
    },
    {
      question: "Can I use the art style of a famous anime studio?",
      answer:
        "Style alone is generally not protected, but prompting with a studio's name produces images close to protected work and can get your project rejected. Build your own look from the book.",
    },
    {
      question: "Are the original illustrations of an old novel free too?",
      answer:
        "Only if the illustrator died long enough ago. The term counts from the illustrator's death, not the author's.",
    },
    {
      question: "Which public domain fantasy novel is easiest to animate?",
      answer:
        "One with few characters and few places. The Wood Beyond the World follows three main characters, and much of the story takes place in one forest, which helps keep faces and sets consistent.",
    },
  ],
  related: [
    { label: "How to make an AI anime, step by step", href: "/how-to-make-ai-anime" },
    { label: "Keeping a character consistent across shots", href: "/ai-character-consistency" },
    { label: "Is AI anime really anime?", href: "/is-ai-anime-real-anime" },
    { label: "The 6 best AI anime, ranked", href: "/best-ai-anime" },
    { label: "Lost Garden production notes", href: "/process" },
  ],
};

export const makingOfEpisode1: Guide = {
  article: {
    byline:
      "Production notes from making Episode One of Lost Garden (17 minutes, released 29 May 2026) alone. No cherry-picked demo reels, only the decisions that got the episode across the finish line.",
    sections: [
      {
        paragraphs: [
          "Most behind-the-scenes posts about AI video show a single polished shot next to a prompt box. That teaches almost nothing about finishing seventeen minutes of coherent storytelling where the same hollow knight and the same child have to carry a cavern, a silence, and an ending.",
          "Episode One of Lost Garden took one person from blank page to YouTube upload on 29 May 2026, followed by Episode Two (The King Beneath the Vault, about 21 minutes) on 15 September 2026. Together the series sits near 38 minutes of finished dark fantasy. Here is what actually happened inside the first episode.",
        ],
      },
      {
        heading: "Why the first minute tells the whole story",
        paragraphs: [
          "If you look at the opening minute of Episode One (from 0:00 to 1:04, which we later mapped panel by panel for the [vertical webtoon](/webtoon/ep1-opening)), there are twenty-two shots and only one spoken line: \"Find me.\" at 17.9 seconds.",
          "That restraint was deliberate. Generative video models still struggle most with long spoken exchanges where lip sync, eye line, and emotional timing all have to land together. Writing an atmospheric opening built on cuts, stillness, wet stone, and a single voice beat meant the episode leaned into what animation does best anyway: visual tension before exposition.",
        ],
        callouts: [
          "In the first 64 seconds of Episode One: 22 shots, two deliberate fades to black, one sharp metallic sound cue (\"KLANG\"), and a single line of dialogue.",
        ],
      },
      {
        heading: "The real toolchain from screenplay to final cut",
        paragraphs: [
          "Nothing starts in an image generator. The screenplay lives in [ScreenWeaver](https://screenweaver.ai), where scenes, beats, and character intentions stay readable without prompts cluttering the page. Before generating a shot, the world bible fixes the underground rules: blue forests, cyan mist, damp stone, and zero natural sunlight.",
          "Image and video generation run inside [Imaginode](https://imaginode.ai). Having multiple models behind one canvas matters less for novelty than for rescue work: when one video model warps a cape or forgets a helmet slit during a slow push-in, you can re-run the exact same keyframe through another model without rebuilding the scene context.",
          "After generation, editing and sound design carry the film. Cutting early hides drift. Sound effects (armor joints, footsteps on wet rock, cavern depth) convince the ear that the space has weight even when a frame is held briefly.",
        ],
      },
      {
        heading: "What went wrong with character consistency",
        paragraphs: [
          "The Knights had dedicated model sheets from the start: Lanterne (Sol), Serrure, Bourdon, Barrik, the Vault King, the Unhooker, the Dark Knight, the Colossus, and the Reptilian all had structured turnarounds and armor notes. That kept silhouettes unmistakable across dark lighting.",
          "Rose was a harder lesson. Early in the project she did not have a formal turnaround sheet, only two strong film stills (a close-up face and a full-body view). Every time she moved into a new camera angle or strong cyan rim light, the model had more freedom to invent subtle changes in her proportions. We documented that mistake openly because a real turnaround sheet saves hours of retries down the line. The full breakdown lives in our guide on [AI character consistency](/ai-character-consistency).",
        ],
      },
      {
        heading: "Discarding takes is the actual job",
        paragraphs: [
          "People often ask how fast an episode gets generated. That is the wrong question. Generation takes seconds or minutes per attempt; directing takes decisions. On Lost Garden, a large share of generated shots end up on the cutting room floor because they break the palette, drift after two seconds, move the wrong limb, or look like a prettier image from a completely different anime.",
          "Two practical rules kept the schedule sane. First, never generate an eight-second clip when the cut only needs two and a half seconds. Second, write down why you reject a take. If three consecutive attempts fail for the same reason (for example, a cluttered background distracting from the knight's silhouette), rewrite the framing instead of rolling the dice a tenth time.",
        ],
      },
      {
        heading: "Adapting Episode One into a vertical webtoon",
        paragraphs: [
          "Once Episode One was edited, the opening minute became the test bed for our vertical webtoon engine (later spun into [Frametoon](https://frametoon.com)). Rebuilding 0:00 to 1:04 forced another editing pass: horizontal 16:9 framing does not simply stack on a phone. Wide cavern establishing shots convert to tall 9:16 drops, close-ups widen into horizontal punches, and a two-second fade to black becomes a 900-pixel scroll gutter.",
          "Seeing the opening side by side in [Episode One](/episode-1) and in the [webtoon reader](/webtoon) is probably the clearest look at how a solo studio reuses one narrative spine across formats without turning it into filler.",
        ],
      },
      {
        heading: "What I would change before Episode Three",
        paragraphs: [
          "First, build turnaround sheets for every recurring character before locking a single scene, even secondary ones who only appear in two shots. Second, keep shot lists lean: fewer sweeping camera moves, more intentional static frames with strong foreground staging and sound. Static tension survives compression, saves generation cost, and feels closer to classic dark fantasy anime than constant restless drifting.",
        ],
      },
    ],
  },
  faq: [
    {
      question: "How long is Lost Garden Episode One?",
      answer:
        "Episode One runs about 17 minutes and premiered free on YouTube on 29 May 2026. Episode Two (The King Beneath the Vault) runs about 21 minutes and premiered on 15 September 2026.",
    },
    {
      question: "Was Lost Garden made by a team or one person?",
      answer:
        "It was written, directed, generated, edited, and finished by one creator, Frank Houbre, working with an AI-assisted production pipeline where human direction controls every shot and cut.",
    },
    {
      question: "Which software tools are behind the episode?",
      answer:
        "The screenplay is written in ScreenWeaver, image and video generation run across multiple models inside Imaginode, and the vertical webtoon adaptation workflow is powered by Frametoon.",
    },
    {
      question: "Do all shots need heavy camera movement?",
      answer:
        "No. Held frames, restrained parallax, strong silhouettes, and layered cavern audio often sell atmosphere better than aggressive AI camera pans, which tend to warp geometry.",
    },
    {
      question: "Where can I watch Episode One and read the opening webtoon?",
      answer:
        "You can watch the full episode on the Episode One page of this site (free via YouTube) and scroll through the adapted opening sequence in the Webtoon section.",
    },
  ],
  related: [
    { label: "Watch Lost Garden Episode 1", href: "/episode-1" },
    { label: "Read the Episode 1 webtoon opening", href: "/webtoon/ep1-opening" },
    { label: "How to make an AI anime, step by step", href: "/how-to-make-ai-anime" },
    { label: "Keeping a character consistent across shots", href: "/ai-character-consistency" },
    { label: "AI video models for anime: 6 real tests", href: "/ai-video-models-for-anime" },
  ],
};

export const aiVideoModelsForAnime: Guide = {
  article: {
    byline:
      "Leaderboard rankings expire every three weeks. Here is the six-test evaluation sheet we use when judging whether an AI video model can actually hold a scene in an anime episode.",
    sections: [
      {
        paragraphs: [
          "Search for the best AI video model for anime and you get ten articles praising the same three demos: a neon street, a girl turning her head in cherry blossoms, and a sword slash in slow motion. None of those clips tell you whether a model can survive twenty consecutive shots in a dark underground cavern.",
          "Models change faster than articles do. Rather than publishing a perishable tier list that goes stale next month, this guide shares the repeatable stress-test we run on any new video model inside [Imaginode](https://imaginode.ai) before letting it touch a real scene of Lost Garden.",
        ],
      },
      {
        heading: "1. Line-art and cel-shading stability across frames",
        paragraphs: [
          "Most video models are still tuned toward photorealistic camera footage. Put an anime keyframe in and watch the dark ink outlines carefully between frame 12 and frame 48. Weak models boil lines into noisy shimmer, thicken shadows randomly, or drift halfway toward 3D CGI plastic.",
          "Test shot: a medium close-up with gentle breathing and hair movement only. If the contour lines stay crisp and the shadow boundary stays locked without crawling, the model passes step one.",
        ],
      },
      {
        heading: "2. Slow push-in without background melting",
        paragraphs: [
          "Dramatic anime runs on quiet camera pressure: a slow dolly toward a doorway, a knight standing beneath mist, a ruined pillar revealing depth. Cheap motion models turn distant stone columns into liquid geometry as soon as parallax shifts.",
          "Test shot: a locked static keyframe with architectural lines (arches, stair edges, armor plates) and a subtle forward push. Reject any model that bends straight edges or invents random extra arches behind the foreground subject.",
        ],
      },
      {
        heading: "3. Wide-shot face collapse",
        paragraphs: [
          "Anyone can generate a clean portrait when the face fills half the frame. Narrative episodes need wide shots where characters occupy ten to fifteen percent of the screen. That is where eyes fuse together, helmets lose symmetry, and silhouettes soften into mud.",
          "Test shot: place your character full-body in a wide environment and prompt them to walk five steps. Watch at 100% zoom, not on a phone preview. A model worth paying for keeps the head-to-body ratio and basic eye-nose placement readable throughout the walk.",
        ],
      },
      {
        heading: "4. Dark-scene silhouette retention",
        paragraphs: [
          "Demo clips love midday sunlight because bright exposure hides compression artifacts. Dark fantasy lives in shadows, rim lights, cyan fog, and wet stone. Some video models crush dark gradients into flickering blotches or wash out blacks to flat gray within a second.",
          "Test shot: run a low-key night keyframe with one strong edge light. Check the transition from highlight to shadow on a calibrated display. If banding or boiling grain floods the dark half of the frame, you will waste hours fixing it in grading.",
        ],
      },
      {
        heading: "5. Motion predictability versus spectacle",
        paragraphs: [
          "A director does not need a model that occasionally produces a jaw-dropping accident. You need a model that obeys a small instruction: look left, hold for one beat, step forward, stop. Flashy models that add unasked-for flips, sparks, and camera whips look exciting on social feeds and useless in an edit.",
          "Give the exact same boring prompt to two models. The one that executes the small gesture cleanly and stops where you asked beats the one that improvises a trailer shot.",
        ],
      },
      {
        heading: "6. Cost per usable second (including rejects)",
        paragraphs: [
          "Credit tables rarely show the real cost of a finished shot. A model priced low per generation that requires eight retries costs more in both money and evening hours than a pricier model that nails the framing on attempt two.",
          "Track one simple ratio during a scene: usable seconds kept in the timeline divided by total generations spent. That single number tells you more than any marketing benchmark.",
        ],
        callouts: [
          "Never compare models by sticker price per clip. Compare them by total credits and minutes spent to land one shot you actually keep in the edit.",
        ],
      },
      {
        heading: "Why we mix models on one episode",
        paragraphs: [
          "No single video model excels at wide atmospheric holds, subtle facial emotion, fast action silhouettes, and dialogue framing at the same time. Treating production as a single-model commitment forces you to fight the weakest part of that tool on every scene.",
          "On Lost Garden, the keyframe sets the look first, locked to the world bible and character sheets. Then the shot moves to whichever video engine handles that exact camera move best inside [Imaginode](https://imaginode.ai), and finally everything gets unified in the edit with consistent pacing, sound, and color grading. You can read the whole sequence in [how to make an AI anime](/how-to-make-ai-anime) and inspect our [production process](/process).",
        ],
      },
    ],
  },
  faq: [
    {
      question: "Is there one single best AI video model for anime right now?",
      answer:
        "No. One model usually handles subtle facial acting cleanly while another holds wide architectural parallax or fast movement better. Mixing two or three strengths per episode produces steadier results than locking into one tool.",
    },
    {
      question: "Why do my anime shots look 3D or glossy after image-to-video?",
      answer:
        "Most general video models default toward photographic lighting when they guess depth between frames. Stronger reference frames, flat shadow cues, and shorter clip lengths reduce that plastic drift.",
    },
    {
      question: "Should I generate long 10-second clips or short 3 to 5-second beats?",
      answer:
        "Short beats almost always win. Longer generations drift in character design and waste credits on seconds you will cut out in editing anyway.",
    },
    {
      question: "What test frame should I use when evaluating a new model?",
      answer:
        "Save a three-shot benchmark pack from your own project: one close-up for line stability, one wide architectural push-in, and one low-key dark silhouette shot. Run every new model on those exact same frames.",
    },
    {
      question: "How do I keep different video models looking like one series?",
      answer:
        "Lock your keyframes to one shared world bible first, then unify color temperature, contrast floor, grain, and sound ambience inside your editing software after generating the clips.",
    },
  ],
  related: [
    { label: "Making of Lost Garden Episode 1", href: "/making-of-lost-garden-episode-1" },
    { label: "How to make an AI anime, step by step", href: "/how-to-make-ai-anime" },
    { label: "Keeping a character consistent across shots", href: "/ai-character-consistency" },
    { label: "The 6 best AI anime, ranked", href: "/best-ai-anime" },
    { label: "Lost Garden production notes", href: "/process" },
  ],
};

export const guidesEn: Record<GuideSlug, Guide> = {
  "/how-to-make-ai-anime": howToMakeAiAnime,
  "/ai-character-consistency": characterConsistency,
  "/is-ai-anime-real-anime": isAiAnimeRealAnime,
  "/ai-anime-vs-traditional-animation": aiVsTraditional,
  "/public-domain-fantasy-ai-anime": publicDomainFantasy,
  "/making-of-lost-garden-episode-1": makingOfEpisode1,
  "/ai-video-models-for-anime": aiVideoModelsForAnime,
};
