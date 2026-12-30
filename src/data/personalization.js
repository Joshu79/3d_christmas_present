export const accessSettings = {
  password: '201126',
  maximumAttempts: 4,
  failedAttemptMessages: [
    'Not quite. Take another careful guess.',
    'Still not the one and yeaa im not telling',
    'Wahh kisu kisu',
    'That was the last try, soo reload the page and guess away.',
  ],
  hintMessage: 'The day you didnt say no, also check the stars in everypage.',
}

export const musicSettings = {
  source: '/audio_song/glue_song.mp3',
  volume: 0.5,
}

const memories = [
  ['A cheeky smile', 'Yep, its as you thought, a display of one of the many screenshot I take of my beautiful gf hehe.'],
  ['A playful face', 'A close selfie with a funny, puckered expression and a little bit of mischief.'],
  ['A close-up', 'Dk wat u were expecting but all i have here is a portrait of a fine babe, move on now.'],
  ['A happy call', 'The person who makes me feel alive, the place i feel like home - By You on the 30/12/26'],
  ['Another one', 'Yep, pretty sure i had ragebaited u on this one, 100%.'],
  ['A day in town', 'I definetly did not want to bite tham lushious lower lip at the time.'],
  ['A sleepy little moment', 'A low-light close-up of two people resting close together.'],
  ['A simple hello', 'U always look so cute when you are mad, i will forever love and ragebait you.'],
  ['Together in the car', 'Why you hate photos i will nvr know, but i shall be strong and continue my long journey, to fill my gallary with your face.'],
  ['Sleeping beauty and The Guy', 'Yea no, i aint no beast, jst a boy i love wishing he could eat his girl up, hehe.'],
  ['Resting close', 'A quiet, close-up moment together, with the room lights glowing in the background.'],
  ['A cuddle and a pout', 'A cozy photo of u sleeping on me as i take a cute selfie.'],
  ['Favourite sticker', 'Ofcs i have to end with a banger, anytime u will be mad, this is the sticker i will send... and dont forget, Tulia Sinyorita!!'],
  ['Pure silliness', 'Y u love doing this pose idk, all i know is that u look cute... like always.'],
  ['A tiny pout', 'A close-up of you with a funny pout.'],
  ['The nap', 'How long i admired u on this day needs to be studied, couldnt keep my eyes off you'],
  ['A calm afternoon', 'What was calm about all this, is what you may be asking... dont look at me... i also dk.'],
  ['One more funny screenshot', 'Isw ur facial expressions will forever be one of my favourite thing about you.'],
  ['Gangster Girl', 'Love, love this photo soo much, uko soo cute though, u still a gangster.'],
  ['A bright little grin', 'Yea atp you are wondering whats with the dumb ass title, uhmm its gonna get worse im tired af but this has to end, anyways enjoy a cute screenshot of you.'],
  ['A soft afternoon portrait', 'If im ever to post u on my socials, this is the picture.'],
  ['A quiet close-up', 'Uhmm, i still dont know what scared you to make this expression... ama u were angry, idk, but u still fine as hell, but nxt time usifungue macho sana.'],
  ['The plushy', 'U looked so cute and happy, working hard to get u this.'],
  ['A cool couple', 'Not you looking as fine as you stick your tongue out.'],
  ['A matching moment', 'A close portrait of two love birds together, u were hating on me for taking this pictures... i remember.'],
  ['A cozy pair', 'Dk what i did to earn the death stare(ik, hee) but all in all i love you.'],
  ['A little face-mask moment', 'A close selfie together while wearing face masks, sharing a laugh.'],
  ['Facial day', 'The first ever facemask date, you can tell im loving the entire thing.'],
  ['A special pose', 'You were definetly tired of me atp for taking you photos but who cares... muah.'],
  ['A stop for a drink', 'Dont remember where this was but im pretty sure u had sm good company.'],
  ['A mirror outfit check', 'A sexy boy in love with you.'],
  ['A closer look', 'A selfie that catches the etheereal elegance of your man.'],
  ['One last one', 'Deleted all my pictures to make space for your, so yea here is a repeat, though kuna venye nimeiva.'],
  ['A warm-light selfie', 'A casual selfie in a patterned top, with a warm light glowing behind.'],
  ['By Mistake', 'Move along now, this was placed accidentaly, go play go play.'],
  ['A mirror photo together', 'Two people taking a mirror selfie together in a bright room.'],
  ['D-day', 'Cream, gold and rose-colored balloons filled the room around a big balloon-letter question and after a tensed moment, your yes turned my life around, forever grateful for making my year and life whole.'],
]

const memoryPaths = memories.map((_, index) => (
  index === 36 ? '/photos/balloon-surprise.jpg' : `/photos/memory-${String(index + 1).padStart(2, '0')}.jpeg`
))

const memoryOrder = [
  31, 4, 23, 15, 8, 34, 2, 27, 5, 18, 36, 11,
  1, 25, 6, 29, 14, 37, 20, 12, 24, 9, 32, 3, 17, 28, 7, 35, 10, 26, 19, 33, 21, 30, 16, 22, 13,
]

const orderedMemories = memoryOrder.map((number) => ({
  image: memoryPaths[number - 1],
  caption: memories[number - 1][0],
  note: memories[number - 1][1],
}))

const photo = (id, position, memory) => ({ id, ...memory, position })

export const pagePhotos = {
  password: [
    photo('password-1', { top: '19%', left: '7%' }, orderedMemories[0]),
    photo('password-2', { bottom: '13%', right: '8%' }, orderedMemories[1]),
  ],
  welcome: [
    photo('welcome-1', { top: '16%', right: '9%' }, orderedMemories[2]),
    photo('welcome-2', { bottom: '19%', left: '10%' }, orderedMemories[3]),
  ],
  loading: [
    photo('loading-1', { top: '11%', left: '45%' }, orderedMemories[4]),
    photo('loading-2', { bottom: '12%', left: '7%' }, orderedMemories[5]),
  ],
  garden: [
    photo('garden-1', { top: '43%', right: '4%' }, orderedMemories[6]),
    photo('garden-2', { top: '17%', left: '4%' }, orderedMemories[7]),
  ],
  bouquet: [
    photo('bouquet-1', { top: '18%', right: '3%' }, orderedMemories[8]),
    photo('bouquet-2', { bottom: '21%', left: '4%' }, orderedMemories[9]),
  ],
  scrapbook: [
    photo('scrapbook-spot-1', { top: '38%', left: '2%' }, orderedMemories[10]),
    photo('scrapbook-spot-2', { top: '48%', right: '2%' }, orderedMemories[11]),
  ],
}

export const scrapbookPhotos = orderedMemories.slice(12)
  .filter((memory) => memory.caption !== 'A sleepy little moment')
  .map((memory, index) => ({
  id: `scrapbook-${String(index + 1).padStart(2, '0')}`,
  ...memory,
  }))

const letterPositions = [
  { top: '16%', left: '13%' },
  { top: '30%', right: '12%' },
  { top: '48%', left: '7%' },
  { top: '59%', right: '7%' },
  { bottom: '19%', left: '24%' },
  { bottom: '13%', right: '24%' },
]

const letters = [
  {
    title: 'For my Baby: How Much You Mean To Me',
    note: 'Sometimes I genuinely sit and think about how lucky I am to have you in my life. Its quite interesting how one person can gradually become such an important part of my everyday life without me even realising when it happened. Somehow, you have become someone I look forward to talking to, someone whose presence makes even an ordinary day feel a little better and someone I find myself thinking about even when we are both busy doing our own things. I dont think I tell you enough how much I appreciate you, Princess. Not just for the obvious things, but for the little things too. The conversations, the random moments, the way you make me feel comfortable being myself and the simple fact that I get to share parts of my day with you. I hope you never underestimate how much those things mean to me. Im genuinely grateful that I get to have you in my life.',
  },
  {
    title: 'For my Future: Never Doubt Yourself',
    note: 'I wish you could sometimes see yourself from my perspective, even just for a moment. Maybe then you would understand why I admire you so much and why I think you are such a wonderful person. There is s so much about you that I appreciate and sometimes I dont even know how to put all of it into words. I hope you never become too hard on yourself or allow a difficult day to make you question your worth. You are allowed to have bad days, make mistakes, feel overwhelmed and not have everything figured out. None of that takes away from the person you are. You dont have to be perfect for me to appreciate you. I hope you always remember that you deserve kindness, patience and happiness, and I hope I can contribute a little to making your days better.',
  },
  {
    title: 'For my Person: Growing',
    note: 'One thing I genuinely hope for us is that we never stop learning about each other. I know there is still so much we havent experienced together, so many conversations we havent had and so many things we havent discovered about one another. I dont expect everything to always be perfect. We are two different people with our own thoughts, personalities, experiences and ways of looking at things. There will probably be misunderstandings and moments when we dont see eye to eye, but I hope we can always approach those moments with patience, honesty and a willingness to understand each other. I want us to be comfortable communicating(im trying), being vulnerable and expressing what we feel without worrying about being judged. More than anything, I want us to build something meaningful, something where we both feel appreciated, respected and valued. I think that is worth putting effort into.',
  },
  {
    title: 'For my Baby: Understood',
    note: 'I hope that whenever you talk to me, you never feel like you have to carefully choose every word or pretend to be someone you are not. I want you to be able to tell me about the things that excite you, the things that frustrate you, the random thoughts that cross your mind and even the things you struggle to explain. I know that sometimes people dont necessarily need solutions or advice; sometimes they just need someone willing to listen and understand where they are coming from. I want to be able to offer you that. I might not always have the perfect response, and there might be times when I dont immediately understand something, but I hope we can always communicate and give each other room to learn. Your thoughts and feelings matter to me, My Love and I never want you to feel like you have to minimise them just to make things easier for me.',
  },
  {
    title: 'For my Princess: With You Always',
    note: 'I genuinely hope life gives you so many reasons to smile. I hope the things you have been working towards eventually come together, that the opportunities you deserve find their way to you and that you never lose sight of everything you are capable of achieving. I know life doesnt always work according to our plans, and sometimes things can get frustrating, exhausting or disappointing. But whenever those moments come, I hope you remember that one difficult experience doesnt define your entire journey. You have so much ahead of you, so many things to discover and so many opportunities to become the person you want to be. I want to see you succeed, experience beautiful things and accomplish the goals you sometimes speak about. And I hope that, along the way, you never forget to appreciate yourself. You deserve to experience happiness that isnt dependent on everything going perfectly. I am genuinely rooting for you, always, jst dont forget to get me my guaranas.',
  },
  {
    title: 'To my Person: Ik U Will Hate This But Ohh Well',
    note: 'To Her Grace, If mine words could but convey the fondness held within mine heart, then would I spend endless hours weaving them into verses worthy of thy name. For thou hast become a most cherished part of my days, and I find myself ever grateful for the fortune of having crossed paths with thee. There is a certain beauty in thee that goes far beyond what the eye may behold. Tis in thy manner, thy thoughts, thy laughter, and the countless little things that make thee so wonderfully unique. Thou hast a way of making the simplest moments feel rather extraordinary, and I fear no collection of words shall ever do justice to the admiration I hold for thee. Know this, Her Grace: should I be granted a thousand lifetimes, I would still wish to spend each one discovering more of thee, learning the many wonders of thy heart, and finding new reasons to cherish thy presence. And if fate should ever ask what blessing I hold dearest, I would answer without hesitation: the privilege of knowing thee. Ever fondly and with the greatest affection.',
  },
]

export const scrapbookLetters = letters.map((letter, index) => ({
  id: `letter-${index + 1}`,
  ...letter,
  position: letterPositions[index],
}))

export const bouquetLetter = {
  id: 'bouquet-letter',
  title: 'A little note for my Baby',
  note: 'Uhmm u might be wondering y i made sm pixel flowers and yea i feel bad for not being able to get you flowers and i apologies for being a bum of a bf. So yea i busted my ass to create you a bouquet hehe, talk about sm bf in tech, in the hope that they can makes up even a little bit of my regret. I made sure i model all your favourite flowers and included a blue tulip since i believe u are just as rare as the they are (plus i needed another flower that  can it bloom jst like the lilies - instant regret by the way, they were soo hard to do and the animation and all the coding has killed the remaining brain cells i had left after i had done the modelling, which i later on scrapped and used pixels to create the flowers since they were much more easier to animate but still hard af but totally worth it for u, plus they were a lot more cheaper than if i were to buy them, hehe). I haven’t forgotten my promise yet dont worry, I will still get you the real ones as soon as im able too, thats a promise. I care about you, Im glad we share these little moments tg and I hope this surprise makes you smile – u better coz im nvr doing this ever again in my entire lifetime, this is the one and only. Yes this is your Christmas gift(U didnt expect one from me ik, u thought since we r miles away i wont get u a christmas gift, ohh noo lazima upate, but ofcs im sure u didnt get me any, hadi kaa letter but ohh well, everyone but ur bf gets a gift from u... kisu, jks tho) and yea i started this long ago for it to be ready by 25th but i overestimated my prowess. Ohh yea i dont know if u noticed, but in everypage there is secret thingie, kaa haujazipata, bahati yako mbayaa, u can go back dw. Plus for the love of me, can u stop shouting at me everytime im locked in doing smthing for u, pleaseeeee. Anyways Merry Christmas and Happy New Year baby...Love you lots.  Muah.',
}
