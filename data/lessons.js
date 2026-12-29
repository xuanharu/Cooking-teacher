// blocks: {h: heading, p: text, img: big picture, cards: [[picture, title, text]], table: {head, rows}, tip}
// table.timer: adds a timer button; the second column must then be the minutes (the first number is used)
DATA.lessons = [
  { id: 'pans', color: 'blue', name: 'Know your pans', sum: 'Which pan to use, and how to look after it.', body: [
    { p: 'You can cook every recipe here with three of these: a frying pan, a saucepan and a large pot.', cards: [
      ['fryingpan', '[[fryingpan]]', 'Wide and low, so steam escapes and food browns. For eggs, chicken, steak and fish.'],
      ['saucepan', '[[saucepan]]', 'Tall with one long handle. For rice, sauces and boiled eggs.'],
      ['pot', '[[pot]]', 'Big and heavy with two handles. For pasta, soup and stew.'],
      ['wok', '[[wok]]', 'High curved sides for tossing food fast. Nice to have. A frying pan also works.']] },
    { h: 'What it is made of', table: { head: ['Material', 'Good for', 'Take care'], rows: [
      ['Non-stick (teflon)', 'Eggs, fish, pancakes', 'No metal tools. Never heat it empty on high.'],
      ['Stainless steel (rostfritt)', 'Browning meat, sauces', 'Food sticks until it has browned. Wait, then turn.'],
      ['Cast iron (gjutjärn)', 'Steak, slow stews', 'Heavy. Dry it well or it rusts. Easy on the soap.']] } },
    { tip: 'Many Swedish kitchens have induction hobs. If a magnet sticks to the bottom of the pan, it works.' }] },
  { id: 'heat', color: 'yellow', name: 'Low, medium, high', sum: 'Read the heat with your eyes and ears.', body: [
    { p: 'Numbers on the [[stove|hob]] differ in every kitchen. Learn what each heat looks and sounds like instead.', cards: [
      ['heatlow', 'Low', 'Butter melts quietly. Small, lazy bubbles in liquid. For eggs, garlic and slow simmering.'],
      ['heatmedium', 'Medium', 'A steady, gentle sizzle. For onions, vegetables and thicker meat.'],
      ['heathigh', 'High', 'A loud sizzle and some steam. For browning meat, stir-frying and boiling water.']] },
    { h: 'Is the pan hot enough?', p: 'Drop in a few drops of water before you add oil. If they sit there, wait. If they sizzle and vanish, it is medium. If they dance around as little balls, it is hot.' },
    { h: 'If oil starts to smoke', p: 'It is too hot. Move the pan off the heat and wait. If oil ever catches fire, turn off the heat and put a lid on it. Never use water.' },
    { tip: 'Most beginners cook too hot. When you are unsure, choose medium.' }] },
  { id: 'knife', color: 'green', name: 'Cutting and shapes', sum: 'Hold the knife safely and make six basic cuts.', body: [
    { p: 'Hold the [[knife]] where the blade meets the handle. Curl the fingers of your other hand in like a claw, so your knuckles touch the blade and not your fingertips. Rock the knife forward and down.' },
    { h: 'Six cuts', cards: [
      ['cutslice', 'Slices (skivor)', 'Cut straight across. For soups and stir-fries.'],
      ['cutdiagonal', 'Diagonal slices', 'Hold the knife at an angle. More surface, so it cooks faster.'],
      ['cutjulienne', 'Matchsticks (strimlor)', 'Slice thinly, stack the slices, cut into sticks. For salads and spring rolls.'],
      ['cutdice', 'Dice (tärningar)', 'Cut thick sticks, then cut across them. For sauces and fried rice.'],
      ['cutmince', 'Fine chop (finhackad)', 'Rock the knife back and forth over the pile. For garlic, ginger and herbs.'],
      ['cutwedge', 'Wedges (klyftor)', 'Halve it, then cut towards the centre. For tomato, lemon and potato.']] },
    { h: 'Dice an onion', p: '1. Halve the [[onion]] through the root and peel it. 2. Lay it flat and make cuts towards the root, but not through it. 3. Now cut across, and small cubes fall off. The root holds it together.' },
    { tip: 'Is the food rolling? Cut a thin slice off one side first, so it lies flat on the [[board]].' }] },
  { id: 'meat', color: 'red', name: 'Meat times and temperatures', sum: 'How long to cook it, and how to know it is safe.', body: [
    { p: 'Times are a guide, because thickness changes everything. The temperature in the thickest part tells the truth. Use a [[thermometer]].' },
    { table: { head: ['Meat', 'How long', 'Done at'], rows: [
      ['[[chickenbreast]]', 'Medium, 6 to 7 min each side', '74°C, no pink'],
      ['[[chickenthigh]]', 'Medium-high, 5 to 6 min each side', '74°C, no pink'],
      ['[[mince]]', 'High, 6 to 8 min, broken up', '71°C, brown all through'],
      ['[[steak]], 2 cm', 'High, 2 to 3 min each side', '57 to 60°C is medium. 63°C is the cautious choice.'],
      ['Pork chop, 2 cm', 'Medium-high, 4 to 5 min each side', '63°C, then rest 3 min'],
      ['[[salmon]]', 'Medium-high, 5 min on skin, 2 min on top', '63°C, flakes easily'],
      ['[[prawns]], raw', 'High, 1 to 2 min each side', 'Pink and firm, curled like a C'],
      ['[[chuck]]', 'Low simmer, 2 to 2½ hours', 'A fork goes in easily'],
      ['[[porkbelly]], cubes', 'Low simmer, 75 to 90 min', 'A fork goes in easily']] } },
    { h: 'Let it rest', p: 'Leave steak and chicken on a plate for 3 to 5 minutes before cutting. The juice stays in the meat and not on the board.' },
    { tip: 'Whole steak can be pink inside. Chicken and mince cannot.' }] },
  { id: 'fresh', color: 'green', name: 'Choosing fresh food', sum: 'What to look, smell and feel for in the shop.', body: [
    { cards: [
      ['chickenthigh', 'Chicken', 'Pink and moist, never grey or sticky. Hardly any smell.'],
      ['steak', 'Beef', 'Red, with thin white lines of fat. Brown edges mean it is older.'],
      ['salmon', 'Fish', 'Smells like the sea, not "fishy". Shiny, and springs back when pressed.'],
      ['tomato', 'Tomato', 'Smells of tomato at the stem. Heavy, with a little give.'],
      ['broccoli', 'Broccoli', 'Dark green and tight. Yellow means old.'],
      ['pepper', 'Bell pepper', 'Smooth, shiny and heavy. No wrinkles.'],
      ['spinach', 'Leafy greens', 'Crisp and dry in the bag. No slime.'],
      ['onion', 'Onion', 'Hard, with dry skin. No green shoot.']] },
    { h: 'Save money in Sweden', p: 'Look at the jämförpris (price per kilo). Buy vegetables in season: cabbage, carrots, leek and potatoes in winter, tomatoes and berries in summer. Food close to its date is often marked down.' },
    { tip: 'Frozen vegetables, fish and berries are just as good, and nothing goes to waste.' }] },
  { id: 'vegetables', color: 'green', name: 'Choosing vegetables', sum: 'Pick the good one from the pile, every time.', body: [
    { h: 'Four checks that always work', p: '1. Heavy for its size: it is full of water, so it is fresh. 2. Firm when you press gently. 3. Bright colour, with no dark wet spots. 4. A fresh-looking stem or cut end, not brown and dry.' },
    { h: 'Vegetables you cook', cards: [
      ['potato', '[[potato|Potato]]', 'Hard and smooth. Leave any that are green or have long sprouts, because green parts can make you ill.'],
      ['sweetpotato', '[[sweetpotato|Sweet potato]]', 'Firm, with no soft ends. Medium size cooks most evenly.'],
      ['carrot', '[[carrot|Carrot]]', 'Snaps, does not bend. Big cracks mean it is old and woody.'],
      ['broccoli', '[[broccoli|Broccoli]]', 'Tight dark green top. Yellow buds or a strong smell mean old.'],
      ['cauliflower', '[[cauliflower|Cauliflower]]', 'White and tight, with crisp green leaves. A few brown dots can be cut off.'],
      ['cabbage', '[[cabbage|Cabbage]]', 'Heavy and hard, with leaves packed close.'],
      ['eggplant', '[[eggplant|Aubergine]]', 'Shiny skin that springs back. Dull and wrinkled means bitter.'],
      ['zucchini', '[[zucchini|Courgette]]', 'Small to medium. The big ones are watery and full of seeds.'],
      ['pumpkin', '[[pumpkin|Pumpkin]]', 'Hard skin, a dry stem, and a hollow sound when you knock.'],
      ['corn', '[[corn|Corn]]', 'Green, damp husk and plump kernels all the way to the tip.'],
      ['greenbeans', '[[greenbeans|Green beans]]', 'Snap one. It should break cleanly, not bend.'],
      ['mushroom', '[[mushroom|Mushroom]]', 'Dry and closed underneath. Slimy means too old.']] },
    { h: 'Vegetables you eat raw', cards: [
      ['tomato', '[[tomato|Tomato]]', 'Smells sweet at the stem. Gives a little when pressed.'],
      ['cucumber', '[[cucumber|Cucumber]]', 'Firm to both ends. Soft tips go first.'],
      ['lettuce', '[[lettuce|Lettuce]]', 'Crisp leaves. Look under the pack for brown, wet leaves.'],
      ['avocado', '[[avocado|Avocado]]', 'Gives slightly in your palm: eat today. Hard: ready in 3 to 4 days. Mushy: leave it.'],
      ['pepper', '[[pepper|Bell pepper]]', 'Red is sweetest, green is a little bitter. Tight, shiny skin.'],
      ['redonion', '[[redonion|Onion]]', 'Hard, dry and papery, with no green shoot.']] },
    { h: 'What is in season in Sweden', table: { head: ['Season', 'Look for'], rows: [
      ['Spring', '[[asparagus|Asparagus]], [[spinach]], [[radish|radishes]]'],
      ['Summer', 'New potatoes (färskpotatis), [[strawberry|strawberries]], [[cucumber]], [[tomato|tomatoes]], peas'],
      ['Autumn', '[[pumpkin|Pumpkin]], [[corn]], [[apple|apples]], [[beetroot]], [[mushroom|mushrooms]]'],
      ['Winter', '[[cabbage|Cabbage]], [[kale]], [[carrot|carrots]], [[leek]], [[potato|potatoes]]']] } },
    { tip: 'Wash vegetables right before you use them, not when you come home. Water makes them rot faster in the fridge.' }] },
  { id: 'cuts', color: 'red', name: 'Which beef or pork for which dish', sum: 'Match the cut to the cooking, and read the Swedish label.', body: [
    { p: 'One idea explains it all. Muscles that work hard, such as legs, shoulder and chest, are tough and need slow cooking. Muscles along the back do little work, so they are soft and need only a few minutes.' },
    { h: 'Beef (nötkött)', img: 'beefcuts', alt: 'Map of a cow. Slow cooking: högrev at the shoulder, bringa at the chest, lägg on the legs. Quick frying: entrecôte, ryggbiff and oxfilé along the back, flankstek at the belly. Roasting: rostbiff at the rear.', legend: 1, table: { head: ['Dish', 'Buy this', 'How to cook it'], rows: [
      ['Steak', '[[steak|Rib-eye]] (juicy), [[sirloin]] (leaner), [[beeffillet|tenderloin]] (softest)', 'High heat, 2 to 3 min each side, rest 5 min'],
      ['Stir-fry', '[[lovbiff|Thin-sliced beef]] (easy) or [[flank]]', 'Slice across the lines. High heat, 1 to 2 min'],
      ['Stew or curry', '[[chuck|Stew beef]] or a pack marked grytbitar', 'Brown it, then simmer 2 to 2½ hours'],
      ['Clear noodle soup', '[[brisket]] and [[shank]]', 'Simmer very gently, 2½ to 3 hours'],
      ['Bolognese, tacos', '[[mince|Minced beef]]', 'Brown on high until no pink is left'],
      ['Burgers', '[[mince|Minced beef]] with 15 to 20% fat', '3 to 4 min each side, to 71°C'],
      ['Roast beef, sandwiches', '[[rump|Rump beef]]', 'Oven at 125°C until 57 to 60°C inside, then slice thin']] } },
    { h: 'Pork (fläskkött)', img: 'porkcuts', alt: 'Map of a pig. Slow cooking: karré at the neck, bog at the shoulder, sidfläsk at the belly, lägg on the legs. Quick frying: kotlett and fläskfilé along the back. Roasting: skinka at the rear.', legend: 1, table: { head: ['Dish', 'Buy this', 'How to cook it'], rows: [
      ['Caramel or soy braised pork', '[[porkbelly|Pork belly]], or [[porkneck]] for less fat', 'Low simmer, 75 to 90 min'],
      ['Grilled or char siu pork', '[[porkneck|Pork neck]]', 'Marinate, then oven at 200°C, 30 to 40 min, to 70°C'],
      ['Pulled pork', '[[porkneck|Pork neck]] or shoulder (bog)', 'Oven at 125°C, 5 to 6 hours, to about 90°C'],
      ['Stir-fry', '[[porkfillet|Pork tenderloin]] or thin [[porkneck]]', 'Thin slices, high heat, 2 to 3 min'],
      ['Schnitzel, breaded cutlet', '[[porkchop|Pork chop]] without bone', 'Pound to 1 cm, fry 3 min each side'],
      ['Creamy pan dish', '[[porkfillet|Pork tenderloin]]', '2 cm slices, 2 to 3 min each side'],
      ['Dumplings, meatballs, spring rolls', '[[porkmince|Minced pork]]', 'Cook through, to 71°C'],
      ['Ribs', '[[ribs|Spare ribs]]', 'Oven at 150°C under foil for 2 hours, then brown']] } },
    { h: 'In the shop', cards: [
      ['steak', 'Look for thin white lines', 'Fat inside the meat (marbling) keeps it juicy.'],
      ['lovbiff', 'See the lines in the meat', 'They show the fibres. Always slice across them.'],
      ['porkchop', 'Colour', 'Beef is red and pork is pink. Grey, sticky or sour-smelling meat should stay in the shop.'],
      ['mince', 'Fat percent', '"Fetthalt 12%" is fine for sauces. Choose more fat for burgers.']] },
    { tip: 'On a budget? [[porkneck|Pork neck]] and [[chuck|stew beef]] give the most flavour for the money. They need time, not skill.' }] },
  { id: 'tender', color: 'red', name: 'Making meat tender', sum: 'Five ways to turn tough meat soft.', body: [
    { cards: [
      ['cutslice', 'Cut across the lines', 'Find the lines in the meat and slice across them, not along them. Short fibres are easy to chew.'],
      ['salt', 'Salt it early', 'Salt the meat 40 minutes before cooking, or right before. In between, it is wet on the outside.'],
      ['cornstarch', 'Coat it in starch', 'Mix thin slices with 1 tsp [[cornstarch]] and 1 tbsp [[soy]] for 10 minutes. The stir-fry secret.'],
      ['lemon', 'A little acid', 'Lemon or yoghurt softens the outside. No more than 2 hours, or it goes mushy.'],
      ['pot', 'Low and slow', 'Tough cuts such as [[chuck]] need 2 hours at a gentle simmer. If it is still tough, it needs more time, not less.']] },
    { h: 'Choose the right cut', p: 'Quick cooking suits soft cuts: [[steak]], [[chickenthigh]] and pork fillet (fläskfilé). Slow cooking suits cheap, tough cuts: [[chuck]] and [[porkbelly]]. Swap them and both come out badly.' }] },
  { id: 'stovetimes', color: 'yellow', name: 'Stove times for simple things', sum: 'How long to boil and fry everyday food, and how hot.', body: [
    { h: 'What the temperatures mean', table: { head: ['Heat', 'Temperature', 'Looks like'], rows: [
      ['Simmer (sjuda)', '85 to 95°C', 'Small bubbles, now and then'], ['Boil (koka)', '100°C', 'Big bubbles all the time'],
      ['Gentle frying', '120 to 140°C in the pan', 'Butter foams quietly'], ['Browning', '160 to 200°C in the pan', 'Loud sizzle, golden crust']] } },
    { h: 'Boiling', p: 'Start the time when the water boils again. Root vegetables are the exception: start them in cold water, so they cook evenly.', table: { timer: 1, head: ['Food', 'Minutes', 'Ready when'], rows: [
      ['[[egg|Egg]], soft', '6', 'White is set, yolk runs'], ['[[egg|Egg]], jammy', '7', 'Yolk is soft like jam'], ['[[egg|Egg]], hard', '10', 'Yolk is firm and pale'],
      ['[[potato|Potato]], 3 cm pieces', '12 to 15', 'A knife slides in'], ['[[potato|Potato]], whole', '20 to 25', 'A knife slides in'], ['[[sweetpotato|Sweet potato]], pieces', '8 to 10', 'A knife slides in'],
      ['[[carrot|Carrot]], slices', '5 to 7', 'Soft with a little bite'], ['[[broccoli|Broccoli]], florets', '3 to 4', 'Bright green'], ['[[cauliflower|Cauliflower]], florets', '5 to 7', 'A fork goes in'],
      ['[[greenbeans|Green beans]]', '4 to 5', 'Bright green, slight snap'], ['[[corn|Corn]] on the cob', '5 to 8', 'Deep yellow'], ['[[peas|Peas]], frozen', '2 to 3', 'Hot and bright'],
      ['[[pasta|Pasta]]', '8 to 11', 'Check the pack. Taste 1 minute early'], ['[[rice|Jasmine rice]], lid on', '12', 'Then rest 10 minutes off the heat'], ['[[noodles|Egg noodles]]', '3 to 5', 'Check the pack'],
      ['[[lentils|Red lentils]]', '10 to 15', 'They fall apart'], ['[[oats|Porridge]]', '3 to 5', 'Thick and creamy']] } },
    { h: 'Frying', table: { timer: 1, head: ['Food', 'Minutes', 'Heat, and ready when'], rows: [
      ['Fried [[egg]]', '3', 'Medium-low. The white is set'], ['[[onion|Onion]], soft', '8 to 10', 'Medium. See-through and sweet'], ['[[garlic|Garlic]]', '1', 'Low. Smells good, still pale'],
      ['[[mushroom|Mushrooms]]', '6 to 8', 'Medium-high. The water is gone and they are brown'], ['[[zucchini|Courgette]], slices', '5 to 6', 'Medium-high. Golden spots'], ['[[bacon|Bacon]]', '8 to 10', 'Medium. Crisp at the edges'],
      ['[[falukorv|Falukorv]], slices', '5 to 6', 'Medium. Brown on both sides'], ['[[meatballs|Meatballs]], ready-made', '6 to 8', 'Medium. Hot in the middle'], ['[[tofu|Tofu]], cubes', '8 to 10', 'Medium-high. Golden on most sides'], ['[[cod|Cod fillet]]', '6 to 8', 'Medium. White and flaky, 63°C']] } },
    { p: 'For chicken, steak and salmon, see ((meat|meat times and temperatures)).' },
    { tip: 'Boil the water in a [[kettle]] and use a [[lid]]. It saves many minutes.' }] },
  { id: 'microwave', color: 'yellow', name: 'Microwave basics', sum: 'Times, power, and what must never go in.', body: [
    { p: 'These times are for 800 W, a common full power. Start with the shorter time, stir, then add 30 seconds at a time. For a 600 W oven, add about a third. For 1000 W, take off about a fifth. The power (effekt) is often printed on the door or the back.' },
    { h: 'Cooking', table: { timer: 1, head: ['Food', 'Minutes', 'How'], rows: [
      ['[[potato|Potato]], 1 medium', '5 to 6', 'Prick it with a fork first. Turn it halfway, then rest 2 minutes'], ['[[sweetpotato|Sweet potato]], 1 medium', '5 to 7', 'Prick it, turn halfway, rest 2 minutes'],
      ['[[broccoli|Broccoli]], 200 g', '3 to 4', '2 tablespoons of water, loose cover'], ['[[carrot|Carrot]] slices, 200 g', '4 to 5', '2 tablespoons of water, loose cover'], ['[[peas|Peas]], frozen, 200 g', '3', 'A spoon of water. Stir halfway'], ['[[spinach|Spinach]], 100 g', '1', 'No water needed'], ['[[corn|Corn]] on the cob, 1', '3 to 4', 'Leave the husk on, or wrap in damp kitchen paper'],
      ['Scrambled [[egg|eggs]], 2', '1 to 2', 'Beat first. Stop and stir every 30 seconds'], ['[[oats|Porridge]], 1 portion', '2', '1 dl oats, 2 dl water, deep bowl. Watch that it does not boil over']] } },
    { h: 'Heating', table: { timer: 1, head: ['Food', 'Minutes', 'How'], rows: [
      ['Plate of leftovers', '2 to 3', 'Cover, stir halfway. Steaming hot all through, at least 70°C'], ['Cooked [[rice]], 1 portion', '1 to 2', 'Sprinkle with a spoon of water and cover'], ['Soup, 1 bowl', '2 to 3', 'Stir halfway'], ['[[milk|Milk]], 2 dl', '1 to 1½', 'Stir before you drink. It can be hot in spots'], ['[[butter|Butter]], 50 g', '½', 'Cut into cubes. Cover it, because it spits']] } },
    { h: 'Thawing', p: 'Use the defrost setting, or about 30% power. 500 g of [[mince]] takes 8 to 10 minutes. Turn it and break off the thawed parts as you go. Cook it straight away, because parts of it are already warm. If you have time, thawing in the fridge overnight is better.' },
    { h: 'Never put these in', cards: [
      ['egg', 'Eggs in the shell', 'They explode, sometimes after you take them out.'],
      ['foil', 'Metal and [[foil]]', 'Sparks and fire. Also plates with a gold or silver edge.'],
      ['lingonjam', 'Closed boxes and jars', 'Steam builds up and they burst. Always leave a gap.'],
      ['chilli', 'Dried or fresh chilli', 'The hot steam stings your eyes and throat.']] },
    { h: 'Get even heat', p: 'Put food in a ring around the edge of the plate and leave the middle empty. Cover it to keep it moist. Let it stand for 1 to 2 minutes, because the heat keeps moving inwards.' },
    { tip: 'Look for a microwave symbol, or the word "mikro", under a box before you use it. Yoghurt and butter tubs are not made for it.' }] },
  { id: 'storage', color: 'blue', name: 'Storing food safely', sum: 'Where things go, and how long they last.', body: [
    { p: 'Keep the fridge at about 4°C. Put raw meat on the lowest shelf, so it cannot drip on other food.' },
    { table: { head: ['Food', 'Fridge', 'Freezer'], rows: [
      ['Raw [[mince]] and fish', '1 day', '3 months'], ['Raw chicken and meat', '2 days', '6 months or more'],
      ['Cooked food', '3 days', '3 months'], ['Cooked [[rice]]', '1 day', '1 month'], ['Boiled [[egg|eggs]]', '1 week', 'Do not freeze']] } },
    { h: 'Three rules', p: '1. Wash your hands, board and knife after raw meat. Do not rinse raw chicken, as it splashes bacteria around. 2. Cool leftovers and put them in the fridge within 2 hours, and rice within 1. 3. Reheat until it steams all the way through, and only once.' },
    { tip: 'Always follow the date on the pack if it is shorter. "Sista förbrukningsdag" is a hard limit. "Bäst före" is not.' }] },
  { id: 'sweden', color: 'blue', name: 'Your Swedish kitchen', sum: 'Units, oven symbols and shopping traps.', body: [
    { h: 'Spoons and measures', table: { head: ['Swedish', 'English', 'Amount'], rows: [
      ['dl (deciliter)', 'decilitre', '100 ml'], ['msk (matsked)', 'tablespoon', '15 ml'], ['tsk (tesked)', 'teaspoon', '5 ml'], ['krm (kryddmått)', 'spice measure', '1 ml']] } },
    { p: 'Swedish recipes measure flour and rice in dl, not grams. 1 dl of wheat flour is about 60 g. 1 dl of rice is about 85 g. 1 dl of sugar is about 90 g.' },
    { h: 'The oven', p: 'Över- och undervärme is normal heat from the top and bottom. Varmluft is the fan, so set it about 20°C lower. Grill is strong heat from the top only.' },
    { h: 'Easy to mix up', cards: [
      ['milk', 'mjölk or filmjölk', 'Filmjölk is sour and thick. Good with cereal, bad in coffee.'],
      ['vinegar', 'vinäger or ättika', 'Ättika is very strong. Never use it undiluted in place of vinegar.'],
      ['pepper', 'paprika or peppar', 'Paprika is the vegetable. Peppar is the spice.'],
      ['cream', 'matlagningsgrädde or vispgrädde', 'The first is for sauces, the second is for whipping.']] },
    { tip: 'Tap any underlined word on this site to see and hear it in Swedish.' }] },
  { id: 'rescue', color: 'yellow', name: 'What went wrong?', sum: 'Fix it now, and avoid it next time.', body: [
    { cards: [
      ['salt', 'Too salty', 'Add water, cream, or more vegetables. For soup, take some out and top up with water.'],
      ['lemon', 'Tastes flat', 'Add salt first. Still flat? A squeeze of lemon or a little vinegar.'],
      ['chilli', 'Too spicy', 'Add cream, coconut milk or a little sugar. Eat it with rice.'],
      ['heathigh', 'Burnt outside, raw inside', 'The heat was too high. Finish it in the oven at 180°C, and use medium next time.'],
      ['wok', 'Watery stir-fry', 'The pan was too full or too cold. Fry in two rounds on high heat.'],
      ['fryingpan', 'Food sticks', 'The pan was not hot yet, or the food was wet. Wait until it lets go by itself.'],
      ['pot', 'Burnt at the bottom', 'Do not stir or scrape. Pour the good part into a clean pot.'],
      ['cornstarch', 'Sauce too thin', 'Mix 1 tsp starch with 1 tbsp cold water. Stir it into the bubbling sauce.'],
      ['chickenbreast', 'Dry chicken', 'Cooked too long. Slice it thin and add sauce. Next time stop at 74°C.']] },
    { tip: 'Write a note after you cook. Your own notes teach you faster than any lesson.' }] },
];
