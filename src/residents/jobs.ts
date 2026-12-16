export const jobs = ['Farmer','Fisher','Builder','Artisan','Trader','Scholar','Woodcutter','Miner','Healer','Herdsman','Engineer','Teacher','Merchant','Weaver','Baker','Gatherer'] as const
export type Trade = typeof jobs[number]
export type Job = Trade|'Elder'|'Child'

// Relative demand before the settlement economy is consulted. A zero excludes
// an occupation in that period. Column order follows jobs above.
const sectors = [
// crop net build craft trade learn timber mine care herds eng teach merch weave bread gather
  [ 0,  19, 10,   7,   2,   0,    7,   0,  4,  0,    0,   0,   0,   0,   0,    51],
  [28,   9, 10,   8,   4,   0,    8,   0,  4, 11,    0,   0,   0,   4,   0,    14],
  [29,   7, 10,   8,   6,   2,    6,   6,  3,  8,    0,   0,   2,   5,   4,     4],
  [25,   6, 10,   9,   6,   4,    5,   6,  3,  7,    2,   2,   4,   5,   4,     2],
  [25,   6, 10,   8,   6,   4,    7,   6,  3,  7,    1,   2,   4,   5,   5,     1],
  [22,   5, 10,   9,   7,   5,    7,   7,  4,  6,    3,   2,   5,   4,   4,     0],
  [15,   4, 10,  10,   7,   4,    6,   9,  4,  5,    8,   4,   5,   4,   5,     0],
  [11,   3, 10,   8,   8,   7,    4,   4,  8,  3,   12,   7,   8,   3,   4,     0],
]
export function jobWeights(era:number) { return sectors[era] ?? sectors[4] }

export const venues:Record<Job,string[]> = {
  Farmer:['farm','granary','mill'], Fisher:['dock'], Builder:['workshop','hall'],
  Artisan:['workshop'], Trader:['market','dock'], Scholar:['school','temple'],
  Woodcutter:['workshop','granary'], Miner:['mine'], Healer:['temple','school','hall'],
  Herdsman:['farm','granary'], Engineer:['mill','workshop','hall'], Teacher:['school'],
  Merchant:['market','hall','dock'], Weaver:['workshop','market'], Baker:['mill','granary','market'],
  Gatherer:['farm','granary','market'], Child:['school','hall'], Elder:['temple','hall'],
}

export const duties:Record<Job,string[]> = {
  Farmer:['Sowing seed','Tending the fields','Harvesting grain','Sorting stored grain'],
  Fisher:['Fishing by the river','Repairing nets','Preparing a catch'],
  Builder:['Building a new home','Repairing timber frames','Measuring foundations'],
  Artisan:['Crafting tools','Making pottery','Carving wooden bowls'],
  Trader:['Trading at the stalls','Selling provisions','Bartering for supplies'],
  Scholar:['Studying the seasons','Recording discoveries','Teaching a pupil'],
  Woodcutter:['Cutting timber','Hauling logs','Gathering kindling'],
  Miner:['Mining ore','Quarrying stone','Sorting minerals'],
  Healer:['Preparing herbs','Healing a neighbor','Gathering remedies'],
  Herdsman:['Tending the herd','Gathering fodder','Repairing a fence'],
  Engineer:['Designing a bridge','Inspecting machinery','Recording measurements'],
  Teacher:['Teaching a class','Reading aloud','Planning lessons'],
  Merchant:['Buying timber','Selling goods','Keeping accounts'],
  Weaver:['Weaving cloth','Spinning thread','Sewing garments'],
  Baker:['Baking bread','Kneading dough','Gathering flour'],
  Gatherer:['Foraging for berries','Gathering roots','Picking fruit'],
  Child:['Playing with friends','Exploring the square','Learning from elders'],
  Elder:['Telling stories','Greeting neighbors','Teaching a skill'],
}

export const ambitions:Record<Job,string> = {
  Farmer:'Save enough grain for a hard winter', Fisher:'Teach a neighbor to fish',
  Builder:'Finish a home for a new family', Artisan:'Become a master craftsperson',
  Trader:'Make a lasting trading partnership', Scholar:'Discover a better way to grow food',
  Woodcutter:'Supply timber for a new home', Miner:'Find a rich seam of ore',
  Healer:'Help a neighbor recover', Herdsman:'Raise a healthy herd',
  Engineer:'Improve the town’s water supply', Teacher:'Train a new apprentice',
  Merchant:'Expand the family business', Weaver:'Make cloth for the whole household',
  Baker:'Keep every neighbor fed', Gatherer:'Find a reliable source of food',
  Child:'Learn a family trade', Elder:'Pass a skill to the next generation',
}

export const tools:Record<Job,string> = {
  Farmer:'grain', Fisher:'the catch', Builder:'supplies', Artisan:'new tools', Trader:'goods',
  Scholar:'notes', Woodcutter:'timber', Miner:'ore', Healer:'herbs', Herdsman:'milk',
  Engineer:'plans', Teacher:'lessons', Merchant:'goods', Weaver:'cloth', Baker:'bread',
  Gatherer:'fruit', Child:'a snack', Elder:'supplies',
}

export const dispositions = ['Curious','Sociable','Determined','Generous','Careful','Adventurous','Independent','Patient'] as const
export const qualities = ['Practical','Cheerful','Perceptive','Reserved','Methodical','Creative','Optimistic','Calm'] as const
