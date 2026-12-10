// CÂU THOẠI TIẾNG ANH của bạn Cú (SPEC-v6 mục D). Cùng mã câu với lines.js.
// Tab Chữ (c1–c4, alpha, letter.*) dạy tiếng Việt nên KHÔNG có ở đây — luôn đọc tiếng Việt.
// Câu ghép: các trò vẫn tạo danh sách mảnh như tiếng Việt; composeEn() đổi sang ngữ pháp tiếng Anh
// (số ít / số nhiều, There is / There are, chia động từ, thêm "The" đầu câu). Mảnh số nhiều có đuôi ".pl".

import { ITEMS } from './items.js';
import { COUNTABLE } from './games/common.js';
import { ACTORS } from './games/t7.js';

export const NUMBER_WORDS_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const TENS_EN = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
for (let n = 21; n <= 50; n++) NUMBER_WORDS_EN.push(n % 10 ? `${TENS_EN[Math.floor(n / 10)]}-${NUMBER_WORDS_EN[n % 10]}` : TENS_EN[n / 10]);

/** Tên tiếng Anh: mã → [số ít, số nhiều]. Không kèm mạo từ (câu tự thêm "the" khi cần). */
export const ITEM_EN = {
  dog: ['dog', 'dogs'], cat: ['cat', 'cats'], mouse: ['mouse', 'mice'], rabbit: ['rabbit', 'rabbits'], bear: ['bear', 'bears'],
  panda: ['panda', 'pandas'], tiger: ['tiger', 'tigers'], lion: ['lion', 'lions'], elephant: ['elephant', 'elephants'],
  giraffe: ['giraffe', 'giraffes'], zebra: ['zebra', 'zebras'], horse: ['horse', 'horses'], cow: ['cow', 'cows'], pig: ['pig', 'pigs'],
  sheep: ['sheep', 'sheep'], goat: ['goat', 'goats'], chicken: ['hen', 'hens'], rooster: ['rooster', 'roosters'], chick: ['chick', 'chicks'],
  hatching: ['hatching chick', 'hatching chicks'], duck: ['duck', 'ducks'], swan: ['swan', 'swans'], owl: ['owl', 'owls'],
  eagle: ['eagle', 'eagles'], parrot: ['parrot', 'parrots'], penguin: ['penguin', 'penguins'], bird: ['bird', 'birds'],
  flamingo: ['flamingo', 'flamingos'], peacock: ['peacock', 'peacocks'], butterfly: ['butterfly', 'butterflies'], bee: ['bee', 'bees'],
  ladybug: ['ladybug', 'ladybugs'], snail: ['snail', 'snails'], ant: ['ant', 'ants'], frog: ['frog', 'frogs'], turtle: ['turtle', 'turtles'],
  snake: ['snake', 'snakes'], crocodile: ['crocodile', 'crocodiles'], fish: ['fish', 'fish'], 'tropical-fish': ['tropical fish', 'tropical fish'],
  blowfish: ['puffer fish', 'puffer fish'], dolphin: ['dolphin', 'dolphins'], whale: ['whale', 'whales'], shark: ['shark', 'sharks'],
  octopus: ['octopus', 'octopuses'], crab: ['crab', 'crabs'], shrimp: ['shrimp', 'shrimp'], seal: ['seal', 'seals'], monkey: ['monkey', 'monkeys'],
  fox: ['fox', 'foxes'], hedgehog: ['hedgehog', 'hedgehogs'], camel: ['camel', 'camels'], kangaroo: ['kangaroo', 'kangaroos'],
  koala: ['koala', 'koalas'], dinosaur: ['dinosaur', 'dinosaurs'], hippo: ['hippo', 'hippos'],
  apple: ['apple', 'apples'], 'green-apple': ['green apple', 'green apples'], banana: ['banana', 'bananas'], grapes: ['bunch of grapes', 'bunches of grapes'],
  strawberry: ['strawberry', 'strawberries'], watermelon: ['watermelon', 'watermelons'], orange: ['orange', 'oranges'], lemon: ['lemon', 'lemons'],
  pineapple: ['pineapple', 'pineapples'], cherries: ['cherry', 'cherries'], peach: ['peach', 'peaches'], pear: ['pear', 'pears'], mango: ['mango', 'mangoes'],
  kiwi: ['kiwi', 'kiwis'], coconut: ['coconut', 'coconuts'], blueberries: ['blueberry', 'blueberries'], melon: ['melon', 'melons'],
  carrot: ['carrot', 'carrots'], pepper: ['chili pepper', 'chili peppers'], corn: ['ear of corn', 'ears of corn'], broccoli: ['broccoli', 'broccoli'],
  tomato: ['tomato', 'tomatoes'], eggplant: ['eggplant', 'eggplants'], potato: ['potato', 'potatoes'], mushroom: ['mushroom', 'mushrooms'],
  greens: ['bunch of greens', 'bunches of greens'], bread: ['loaf of bread', 'loaves of bread'], cookie: ['cookie', 'cookies'],
  cake: ['birthday cake', 'birthday cakes'], doughnut: ['doughnut', 'doughnuts'], cupcake: ['cupcake', 'cupcakes'], lollipop: ['lollipop', 'lollipops'],
  candy: ['candy', 'candies'], 'ice-cream': ['ice cream', 'ice creams'], pizza: ['slice of pizza', 'slices of pizza'], milk: ['glass of milk', 'glasses of milk'],
  honey: ['jar of honey', 'jars of honey'], cheese: ['piece of cheese', 'pieces of cheese'], rice: ['bowl of rice', 'bowls of rice'], egg: ['egg', 'eggs'],
  bone: ['bone', 'bones'], teddy: ['teddy bear', 'teddy bears'], ball: ['ball', 'balls'], basketball: ['basketball', 'basketballs'],
  balloon: ['balloon', 'balloons'], kite: ['kite', 'kites'], yoyo: ['yo-yo', 'yo-yos'], puzzle: ['puzzle piece', 'puzzle pieces'],
  dolls: ['nesting doll', 'nesting dolls'], robot: ['robot', 'robots'], gift: ['gift', 'gifts'], crayon: ['crayon', 'crayons'], drum: ['drum', 'drums'],
  guitar: ['guitar', 'guitars'], trumpet: ['trumpet', 'trumpets'], car: ['car', 'cars'], bus: ['bus', 'buses'], bicycle: ['bicycle', 'bicycles'],
  scooter: ['motorbike', 'motorbikes'], 'fire-engine': ['fire truck', 'fire trucks'], ambulance: ['ambulance', 'ambulances'],
  'police-car': ['police car', 'police cars'], taxi: ['taxi', 'taxis'], truck: ['truck', 'trucks'], tractor: ['tractor', 'tractors'],
  train: ['train', 'trains'], airplane: ['airplane', 'airplanes'], helicopter: ['helicopter', 'helicopters'], rocket: ['rocket', 'rockets'],
  sailboat: ['sailboat', 'sailboats'], ship: ['ship', 'ships'], umbrella: ['umbrella', 'umbrellas'], clock: ['clock', 'clocks'],
  bulb: ['light bulb', 'light bulbs'], battery: ['battery', 'batteries'], key: ['key', 'keys'], scissors: ['pair of scissors', 'pairs of scissors'],
  pencil: ['pencil', 'pencils'], book: ['book', 'books'], backpack: ['backpack', 'backpacks'], toothbrush: ['toothbrush', 'toothbrushes'],
  soap: ['bar of soap', 'bars of soap'], bed: ['bed', 'beds'], chair: ['chair', 'chairs'], house: ['house', 'houses'], teapot: ['teapot', 'teapots'],
  spoon: ['spoon', 'spoons'], bucket: ['bucket', 'buckets'], basket: ['basket', 'baskets'], bell: ['bell', 'bells'], glasses: ['pair of glasses', 'pairs of glasses'],
  man: ['man', 'men'], woman: ['woman', 'women'], person: ['person', 'people'],
  rock: ['rock', 'rocks'], feather: ['feather', 'feathers'], scale: ['balance scale', 'balance scales'],
  chopsticks: ['pair of chopsticks', 'pairs of chopsticks'], goose: ['goose', 'geese'], wood: ['log', 'logs'],
  coin: ['coin', 'coins'], window: ['window', 'windows'], flag: ['flag', 'flags'], door: ['door', 'doors'],
  tshirt: ['T-shirt', 'T-shirts'], dress: ['dress', 'dresses'], jeans: ['pair of jeans', 'pairs of jeans'], socks: ['pair of socks', 'pairs of socks'],
  cap: ['cap', 'caps'], shoe: ['shoe', 'shoes'], boot: ['pair of boots', 'pairs of boots'], gloves: ['pair of gloves', 'pairs of gloves'],
  sun: ['sun', 'suns'], moon: ['moon', 'moons'], star: ['star', 'stars'], cloud: ['cloud', 'clouds'], rainbow: ['rainbow', 'rainbows'],
  snowflake: ['snowflake', 'snowflakes'], droplet: ['water drop', 'water drops'], flower: ['flower', 'flowers'], sunflower: ['sunflower', 'sunflowers'],
  tulip: ['tulip', 'tulips'], rose: ['rose', 'roses'], leaf: ['leaf', 'leaves'], maple: ['maple leaf', 'maple leaves'], tree: ['tree', 'trees'],
  pine: ['pine tree', 'pine trees'], cactus: ['cactus', 'cacti'], seedling: ['sprout', 'sprouts'], snowman: ['snowman', 'snowmen'],
  shell: ['seashell', 'seashells'], coral: ['coral', 'corals'], baby: ['baby', 'babies'], nurse: ['nurse', 'nurses'], child: ['child', 'children'],
  adult: ['grown-up', 'grown-ups'], elder: ['grandparent', 'grandparents'], potted: ['potted plant', 'potted plants'],
  sunrise: ['morning', 'mornings'], sunset: ['evening', 'evenings'], night: ['night', 'nights'],
};

export const LINES_EN = {
  'common.welcome': "Hello! I'm Owl. Let's play and learn together today!",
  'common.chooseTab': 'Do you want to play Math, Thinking, or Letters?',
  'common.tab.math': "Let's play Math!",
  'common.tab.logic': "Let's play Thinking games!",
  'common.tab.letters': "Let's play with Vietnamese letters!",
  'common.tab.challenge': "Let's solve some challenges!",
  'common.comingSoon': 'This game is coming soon! Try another one.',
  'common.soundOn': 'I can talk again!',
  'common.tryAgain': 'Try again!',
  'common.idle': "Hey, let's keep playing!",
  'common.roundDone': 'Great playing! You finished a round!',
  'common.age': 'Your grown-up picked your age!',
  'common.lang': "Let's speak English!",
  'praise.1': 'Great job!',
  'praise.2': "That's right!",
  'praise.3': 'Awesome!',
  'praise.4': 'Well done!',
  'praise.5': 'Hooray!',
  'praise.6': 'Exactly!',
  'round.demo': "Watch me first. I'll show you!",
  'round.yourTurn': 'Now it is your turn!',
  'round.done': 'Great playing! You finished a round!',
  'round.again': "Let's keep playing!",
  'round.look': 'Look at the one that is glowing!',
  // T1 Counting
  't1.ask': 'How many',
  't1.ask2': 'are there? Tap each one to count, then pick a number!',
  't1.hint2': "Let's count together! Tap each glowing one.",
  't1.there': 'There is', 't1.there.pl': 'There are',
  't1.tap': '. Tap number',
  't1.tapEnd': ', okay?',
  'common.letsCount': "Let's count together!",
  // T2 Fill the basket
  't2.ask': 'Put',
  't2.ask2': 'in the basket! Then press Done.',
  't2.askNum': 'Put this many things in the basket! Then press Done.',
  't2.inBasket': 'The basket has',
  't2.need': '. You need',
  't2.more': '. Put in some more!',
  't2.less': '. Too many! Take some out.',
  't2.empty': 'The basket is empty. Tap a thing to put it in!',
  't2.pressDone': 'That is enough! Press Done.',
  // T3 More or fewer
  't3.more': 'Which side has more?',
  't3.fewer': 'Which side has fewer?',
  't3.orSame': 'If both sides are the same, tap the equal sign in the middle.',
  't3.ask2': 'Tap that side!',
  't3.hint2': "Let's match them in pairs! The side with some left over has more.",
  't3.thisSide': 'This side has',
  't3.otherSide': ', and that side has',
  't3.sameSay': '. Both sides are the same.',
  // T4 Numbers
  't4.find': 'Where is number',
  't4.find2': '? Tap number',
  't4.num': 'Number',
  't4.group': 'Which group has this many things?',
  't4.looksLike': 'looks like this.',
  't4.hint2': 'Look at the dots under each number!',
  't4.countGroups': "Let's count each group!",
  // Groups, colors, abilities (plural forms: "All the others are animals")
  'group.animal': 'animals', 'group.fruit': 'fruits', 'group.veg': 'vegetables', 'group.food': 'food', 'group.toy': 'toys',
  'group.vehicle': 'vehicles', 'group.thing': 'things we use', 'group.clothes': 'clothes', 'group.nature': 'things in nature',
  'color.red': 'red', 'color.orange': 'orange', 'color.yellow': 'yellow', 'color.green': 'green', 'color.blue': 'blue',
  'color.purple': 'purple', 'color.pink': 'pink', 'color.brown': 'brown', 'color.white': 'white', 'color.black': 'black', 'color.gray': 'gray',
  'tag.fly': 'fly', 'tag.swim': 'swim',
  // L1 Odd one out
  'l1.ask': 'Which one is different from the others? Tap it!',
  'l1.hintSame': 'Some of them are exactly the same. Find the one that is different!',
  'l1.hintAll': 'All the others are',
  'l1.hintAll2': ', but one is not.',
  'l1.hintColor': 'All the others are',
  'l1.hintTag': 'All the others can',
  'l1.hintTag2': ', but one cannot.',
  'l1.together': "Let's look together!",
  // L2 Patterns
  'l2.ask': 'What comes next? Tap the right picture!',
  'l2.hint2': "Let's read the pattern together!",
  'l2.next': 'What comes next?',
  'l2.dots': 'dot', 'l2.dots.pl': 'dots',
  // L3 Matching
  'l3.same': 'Match the pictures that are the same! Tap one on this side, then tap its twin on the other side.',
  'l3.food': 'What does each animal like to eat? Match them!',
  'l3.together': 'What goes with what? Match each pair!',
  'l3.hint2.same': 'Find the two that look exactly the same!',
  'l3.hint2.food': 'Think about what it likes to eat!',
  'l3.hint2.together': 'Think about which two we use together!',
  'l3.with': 'goes with the',
  'l3.likes': 'likes to eat the',
  'l3.goOn': 'Keep matching!',
  // L4 Sorting
  'l4.color': 'Put each thing in the basket with the same color! Tap a thing, then tap a basket.',
  'l4.group': 'Animals go in one basket, food goes in the other! Tap a thing, then tap a basket.',
  'l4.tag.fly': 'Animals that can fly go in the bird basket. Animals that cannot fly go in the snail basket!',
  'l4.tag.swim': 'Animals that can swim go in the fish basket. Animals that cannot swim go in the rabbit basket!',
  'l4.hint2': 'Look at the picture on each basket!',
  'l4.goesTo': 'goes in this basket.',
  'l4.goOn': 'Keep going!',
  'l4.pickFirst': 'Tap a thing first!',
  // L5 Shadows
  'l5.ask': 'Which one is the shadow of the',
  'l5.ask2': '? Tap the right shadow!',
  'l5.hint2': 'Look closely at the shape: the head, the tail, the legs, the wings…',
  'l5.try': "Let's try the picture on each shadow!",
  'l5.fits': 'It fits!',
  // Stickers, album, break
  'sticker.new': 'You got a new sticker:',
  'sticker.setDone': 'Hooray! You collected the whole set!',
  'album.open': 'This is your sticker album! You get a new sticker every time you finish a round.',
  'album.next': 'Finish one more round to get this sticker!',
  'album.empty': 'This spot is still empty. Keep playing to fill it!',
  'album.choose': "Okay, let's collect this set!",
  'album.done': 'You collected this whole set! Great job!',
  'break.time': "Let's rest our eyes for a bit! Go drink some water and move around, then come back to play.",
  // T5 Big and small
  't5.bigger': 'Which one is bigger?', 't5.smaller': 'Which one is smaller?',
  't5.biggest': 'Which one is the biggest?', 't5.smallest': 'Which one is the smallest?',
  't5.tallest': 'Which stack is the tallest?', 't5.shortest': 'Which stack is the shortest?',
  't5.longest': 'Which pencil is the longest?', 't5.shortLen': 'Which pencil is the shortest?',
  't5.order': 'Tap them in order, from the smallest to the biggest!',
  't5.hint.size': 'Look for the one that takes up the most space, and the one that takes up the least!',
  't5.hint.tall': 'Look for the stack that goes up the highest!',
  't5.hint.long': 'Look for the pencil that reaches the farthest!',
  't5.lineUp': "Let's line them up to compare!",
  // T6 Shapes
  'shape.circle': 'circle', 'shape.square': 'square', 'shape.triangle': 'triangle', 'shape.rect': 'rectangle',
  'shape.star': 'star', 'shape.heart': 'heart', 'shape.oval': 'oval',
  'shape.trapezoid': 'trapezoid', 'shape.rhombus': 'rhombus', 'shape.pentagon': 'pentagon', 'shape.hexagon': 'hexagon', 'shape.semicircle': 'semicircle',
  'shape.circle.pl': 'circles', 'shape.square.pl': 'squares', 'shape.triangle.pl': 'triangles', 'shape.rect.pl': 'rectangles',
  'shape.star.pl': 'stars', 'shape.heart.pl': 'hearts', 'shape.oval.pl': 'ovals', 'shape.trapezoid.pl': 'trapezoids',
  'shape.rhombus.pl': 'rhombuses', 'shape.pentagon.pl': 'pentagons', 'shape.hexagon.pl': 'hexagons', 'shape.semicircle.pl': 'semicircles',
  't6.count': 'How many', 't6.count2': 'can you see in the picture? Count them, then pick a number!',
  't6.find': 'Can you find the', 't6.find2': '? Tap it!',
  't6.item': 'Which thing is shaped like the', 't6.item2': '? Tap it!',
  't6.desc.circle': 'A circle is perfectly round. It has no corners.',
  't6.desc.square': 'A square has four sides that are all the same length.',
  't6.desc.triangle': 'A triangle has three sides and three corners.',
  't6.desc.rect': 'A rectangle has four sides: two long ones and two short ones.',
  't6.desc.star': 'A star has five pointy tips.',
  't6.desc.heart': 'A heart looks like a love heart.',
  't6.desc.oval': 'An oval looks like an egg: round but long.',
  't6.desc.trapezoid': 'A trapezoid has four sides: a short side on top and a long side at the bottom, like a roof.',
  't6.desc.rhombus': 'A rhombus has four sides that are all the same length. It stands on a pointy corner, like a kite.',
  't6.desc.pentagon': 'A pentagon has five sides and five corners.',
  't6.desc.hexagon': 'A hexagon has six sides, like a honeycomb cell.',
  't6.desc.semicircle': 'A semicircle is half a circle: one side is curved and one side is straight.',
  't6.looks': 'looks like this.',
  // T7 Add and take away
  't7.have': 'There is', 't7.have.pl': 'There are', 't7.more': 'more', 't7.leave': 'of them',
  'move.swim.in': 'swims over.', 'move.swim.in.pl': 'swim over.',
  'move.fly.in': 'flies over.', 'move.fly.in.pl': 'fly over.',
  'move.walk.in': 'runs over.', 'move.walk.in.pl': 'run over.',
  'move.swim.out': 'swims away.', 'move.swim.out.pl': 'swim away.',
  'move.fly.out': 'flies away.', 'move.fly.out.pl': 'fly away.',
  'move.walk.out': 'runs away.', 'move.walk.out.pl': 'run away.',
  't7.now': 'How many are there now?',
  't7.hint2': 'Count how many there are now!',
  't7.then': 'and then',
  // T9 Tall and short
  't9.taller.thing': 'Which one is taller?',
  't9.shorter.thing': 'Which one is shorter?',
  't9.tallest.thing': 'Which one is the tallest?',
  't9.shortest.thing': 'Which one is the shortest?',
  't9.taller.animal': 'Which animal is taller?',
  't9.shorter.animal': 'Which animal is shorter?',
  't9.tallest.animal': 'Which animal is the tallest?',
  't9.shortest.animal': 'Which animal is the shortest?',
  't9.taller.person': 'Who is taller?',
  't9.shorter.person': 'Who is shorter?',
  't9.tallest.person': 'Who is the tallest?',
  't9.shortest.person': 'Who is the shortest?',
  't9.count': 'How many blocks tall is this tower? Count the blocks!',
  't9.order': 'Tap them in order, from the shortest to the tallest!',
  't9.hint2': 'Look at which top goes up the highest!',
  't9.hint2low': 'Look at which top is the lowest!',
  't9.lineUp': "Let's draw a line at the top to compare! They all stand on the same ground.",
  't9.lowestFirst': 'The shortest one goes first!',
  't9.notBig': 'Big is not always tall: we compare the tops!',
  // T8 Heavy and light: the balance scale
  't8.heavier': "Which one is heavier? Tap it, then let's look at the scale!",
  't8.boxHeavier': 'Look at the scale! Which box is heavier?',
  't8.boxLighter': 'Look at the scale! Which box is lighter?',
  't8.hint2': 'Look at the scale: the side that goes down is heavier, and the side that goes up is lighter.',
  't8.down': 'This side went down, so this side is heavier!',
  't8.downHeavy': 'The side that went down is heavier, so the other side is lighter!',
  't8.butLight': 'is big, but very light!',
  't8.blocks': 'is as heavy as how many blocks? Count the blocks!',
  // L6 Ordering
  'l6.size': 'Put them in order from small to big! Tap the smallest one first.',
  'l6.story': 'What comes first, and what comes next? Tap them in order!',
  'l6.hint.size': 'Find the smallest one first!',
  'l6.hint.chicken': 'The hen lays an egg, the egg cracks, the chick comes out, and the chick grows into a big hen.',
  'l6.hint.plant': 'A little sprout comes up, it grows into a plant in a pot, and then the plant has flowers.',
  'l6.hint.person': 'A baby grows into a child, then into a grown-up, and then into a grandparent.',
  'l6.hint.day': 'In the morning the sun comes up, at noon it is sunny, in the evening the sun goes down, and at night we see the moon and stars.',
  'l6.first': 'First comes the',
  'l6.then': 'then the',
  'l6.goOn': 'Keep going!',
  // 🏅 Challenges (SPEC-timo)
  'op.plus': 'plus', 'op.minus': 'minus', 'op.eq': 'equals',
  'o1.ask': 'The train carries numbers in order. Which number goes in the car with the question mark?',
  'o1.up': 'Each car is', 'o1.up2': 'more than the one before.',
  'o1.down': 'Each car is', 'o1.down2': 'less than the one before.',
  'o1.read': "Let's read the cars together!",
  'o1.what': 'and what number here?',
  'o1.countIt': 'Count how many the question-mark car is carrying!',
  'o2.equals': 'equals what?',
  'o2.count': 'Count the pictures that light up!',
  'o2.tray1': 'Look at the tray! We have', 'o2.tray2': 'so far, and we need', 'o2.tray3': 'in all. How many more do we need?',
  'o2.trayHint': 'Count the empty spots!',
  'o2.which': "Which one is right? Tap a card and I'll read it to you!",
  'o2.whichHint': 'Work it out step by step, from left to right!',
  'o2.whichHint3': 'I worked out the real answer under each card. The card where both numbers match is the right one!',
  'o2.add.1': 'The rabbit has', 'o2.add.1b': 'carrots.', 'o2.add.2': 'Mom gives it', 'o2.add.2b': 'more.', 'o2.add.3': 'How many carrots does the rabbit have now?',
  'o2.sub.1': 'The bear has', 'o2.sub.1b': 'cookies.', 'o2.sub.2': 'The bear eats', 'o2.sub.2b': 'of them.', 'o2.sub.3': 'How many cookies are left?',
  'o2.more.2': 'That is', 'o2.more.2b': 'more than the cat has.', 'o2.more.3': 'How many carrots does the cat have?',
  'o2.more.r1': 'The rabbit has', 'o2.more.r2': "more. Take that many away from the rabbit's carrots, and you get the cat's.",
  'o3.max': 'Which number is the biggest?', 'o3.min': 'Which number is the smallest?', 'o3.second': 'Which number is the second biggest?',
  'o3.oneDigit': 'Tap all the one-digit numbers, then tap Done!',
  'o3.even': 'An even number splits into two equal halves. Tap the even number!',
  'o3.odd': 'An odd number has one left over when you split it in two. Tap the odd number!',
  'o3.maxOne': 'Which is the biggest one-digit number?', 'o3.minTwo': 'Which is the smallest two-digit number?',
  'o3.sort': 'Tap the numbers in order, from smallest to biggest!',
  'o3.line': "Let's put the numbers on a number line. The further right, the bigger the number!",
  'o3.read': "Let's read them from smallest to biggest:",
  'o3.pairs': "Let's put the dots in pairs. An even number has no dot left over!",
  'o3.oneDigitRule': 'One-digit numbers are the numbers from zero to nine.',
  'o3.two1': 'The number', 'o3.two2': 'has two digits:', 'o3.two3': 'and',
  'o3.more': "There's another one-digit number!",
  'o4.tri': 'How many triangles are there in all? Remember to count the big ones too!',
  'o4.rect': 'How many rectangles are there in all? Remember to count the big ones too!',
  'o4.triSep': 'How many triangles are there?', 'o4.rectSep': 'How many rectangles are there?',
  'o4.edges': 'How many sides does this shape have?', 'o4.cubes': 'How many cubes are there?',
  'o4.countWith': "Let's count together!", 'o4.bigToo': 'Now the big ones:',
  'o4.total': 'That makes',
  'o4.total.fig': 'shape in all.', 'o4.total.fig.pl': 'shapes in all.',
  'o4.total.edges': 'side.', 'o4.total.edges.pl': 'sides.',
  'o4.total.cubes': 'cube.', 'o4.total.cubes.pl': 'cubes.',
  // L7 Memory
  'l7.ask': 'Turn over two cards that match! Remember where each picture is.',
  'l7.look': 'Look carefully and remember where each picture is!',
  'l7.pair': 'They match!',
  // Small helper pieces used only by composeEn()
  'en.the': 'The',
  ...Object.fromEntries(NUMBER_WORDS_EN.map((w, n) => [`num.${n}`, w])),
  ...Object.fromEntries(ITEMS.map((x) => [`item.${x.id}`, ITEM_EN[x.id]?.[0]])),
};

/** Đồ vật cần dạng số nhiều (đi sau số / "How many"): CHỈ đồ đếm được trong T1, T2, T7 — không tạo MP3 thừa. */
export const PLURAL_ITEMS = [...new Set([...COUNTABLE, ...ACTORS.map((a) => a.id)])];
for (const id of PLURAL_ITEMS) LINES_EN[`item.${id}.pl`] = ITEM_EN[id][1];

const numOf = (id) => (/^num\.\d+$/.test(id) ? Number(id.slice(4)) : null);
const plural = (id) => (LINES_EN[`${id}.pl`] ? `${id}.pl` : id);
/** Mảnh chia theo SỐ ĐỨNG SAU ("There is one…" / "There are two…"). */
const AGREE_NEXT = new Set(['t1.there', 't7.have']);
/** Mảnh chia theo SỐ ĐỨNG TRƯỚC ("one more runs over" / "two more run over", "one dot" / "three dots"). */
const agreesPrev = (id) => id === 'l2.dots' || id.startsWith('move.') || id.startsWith('o4.total.');

/**
 * Đổi danh sách mảnh câu (thứ tự tiếng Việt) sang tiếng Anh — hàm thuần, có test.
 * Ví dụ: ['t7.have', 'num.2', 'item.rabbit'] → ['t7.have.pl', 'num.2', 'item.rabbit.pl'] = "There are two rabbits".
 */
export function composeEn(ids) {
  const out = [...ids];
  for (let i = 0; i < out.length; i++) {
    const id = out[i];
    if (id.startsWith('item.')) {
      const n = numOf(out[i - 1] ?? '');
      if ((n !== null && n !== 1) || out[i - 1] === 't1.ask') out[i] = plural(id); // "four apples", "How many apples"
    } else if (id.startsWith('shape.') && out[i - 1] === 't6.count') {
      out[i] = plural(id); // "How many triangles can you see?"
    } else if (AGREE_NEXT.has(id)) {
      const n = out.slice(i + 1).map(numOf).find((x) => x !== null);
      if (n !== undefined && n !== 1) out[i] = plural(id);
    } else if (agreesPrev(id)) {
      const n = out.slice(0, i).map(numOf).filter((x) => x !== null).at(-1);
      if (n !== undefined && n !== 1) out[i] = plural(id);
    } else if (id === 'l1.hintAll2' && out[0] === 'l1.hintTag') {
      out[i] = 'l1.hintTag2'; // "All the others can fly, but one cannot."
    } else if (id === 't4.find' && out[i + 2] === 't4.looksLike') {
      out[i] = 't4.num'; // "Number four looks like this."
    }
  }
  for (let i = 1; i < out.length; i++) {
    if (out[i] === 't8.butLight' && out[i - 1].startsWith('item.') && out[i - 2] !== 'en.the') { out.splice(i - 1, 0, 'en.the'); i++; }
  }
  // Câu bắt đầu bằng tên đồ vật / hình: "The rabbit likes to eat the carrot." · "The circle looks like this."
  if (out.length > 1 && /^(item|shape)\./.test(out[0])) out.unshift('en.the');
  return out;
}
