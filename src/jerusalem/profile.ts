/**
 * Read a selected resident from the Rust simulation. Language affects only
 * these labels. No display name is an identifier or an input to the model.
 */
export type Locale = 'en' | 'he' | 'ar'
type Labels = readonly [en:string, he:string, ar:string]
const column = {en:0, he:1, ar:2} as const
const NONE = 0xffff_ffff
const VERSION = 0x4c49_4601
const HEADER = 32, EVENTS = HEADER + 4 * 3, WORDS = EVENTS + 10 * 4
const MONTH = 31 * 86_400

// First names only, with approximate transliterations of the same name.
// There is no demographic weighting, surname, address or outside data.
const names:Labels[] = [
  ['Maya', 'מאיה', 'مايا'],
  ['Lina', 'לינא', 'لينا'],
  ['Nader', 'נאדר', 'نادر'],
  ['Noam', 'נועם', 'نوعام'],
  ['Dina', 'דינה', 'دينا'],
  ['Amir', 'אמיר', 'أمير'],
  ['Samir', 'סמיר', 'سمير'],
  ['Yara', 'יארא', 'يارا'],
  ['Lior', 'ליאור', 'ليئور'],
  ['Rami', 'רמי', 'رامي'],
  ['Yousef', 'יוסף', 'يوسف'],
  ['Tamar', 'תמר', 'تمار'],
  ['Dan', 'דן', 'دان'],
  ['Nur', 'נור', 'نور'],
  ['Mira', 'מירה', 'ميرا'],
  ['Leila', 'ליילא', 'ليلى'],
  ['Karam', 'כרם', 'كرم'],
  ['Nadav', 'נדב', 'ناداف'],
  ['Amal', 'אמל', 'أمل'],
  ['Neta', 'נטע', 'نيتاع'],
  ['Yasmin', 'יסמין', 'ياسمين'],
  ['Karim', 'כרים', 'كريم'],
  ['Adam', 'אדם', 'آدم'],
  ['Yael', 'יעל', 'ياعيل'],
  ['Rina', 'רינה', 'رينا'],
  ['Jad', 'ג׳אד', 'جاد'],
  ['Ruth', 'רות', 'روت'],
  ['Talia', 'טליה', 'تاليا'],
  ['Hani', 'האני', 'هاني'],
  ['Ari', 'ארי', 'آري'],
  ['Sara', 'שרה', 'سارة'],
  ['Elia', 'אליה', 'إيليا'],
  ['Iman', 'אימאן', 'إيمان'],
  ['Sami', 'סאמי', 'سامي'],
  ['Shira', 'שירה', 'شيرا'],
  ['Naomi', 'נעמי', 'نعومي'],
  ['Eitan', 'איתן', 'إيتان'],
  ['Amina', 'אמינה', 'أمينة'],
  ['Tomer', 'תומר', 'تومر'],
  ['Salma', 'סלמא', 'سلمى'],
  ['Omar', 'עומר', 'عمر'],
  ['Yoni', 'יוני', 'يوني'],
  ['Rana', 'רנא', 'رنا'],
  ['Jana', 'ג׳נא', 'جنى'],
  ['Alya', 'עליא', 'عليا'],
  ['Gal', 'גל', 'غال'],
  ['Hila', 'הילה', 'هيلا'],
  ['Nabil', 'נביל', 'نبيل'],
  ['Daniel', 'דניאל', 'دانيال'],
  ['Reem', 'רים', 'ريم'],
  ['Matan', 'מתן', 'ماتان'],
  ['Malak', 'מלאכ', 'ملك'],
  ['Layan', 'ליאן', 'ليان'],
  ['Oren', 'אורן', 'أورن'],
  ['Mariam', 'מרים', 'مريم'],
  ['Ran', 'רן', 'ران'],
  ['Basil', 'באסל', 'باسل'],
  ['Adi', 'עדי', 'عَدي'],
  ['Nouran', 'נוראן', 'نوران'],
  ['Dana', 'דנה', 'دانا'],
  ['Ilan', 'אילן', 'إيلان'],
  ['Nadine', 'נאדין', 'نادين'],
  ['Yazan', 'יזן', 'يزن'],
  ['Mika', 'מיקה', 'ميكا'],
]

/** An odd stride permutes each group of 64, keeping relatives distinct. */
export function residentName(seed:number, id:number, locale:Locale='en'):string {
  const block = Math.imul((seed ^ (id >>> 6)) + 0x91e10da5, 0x9e3779b1)
  const mix = Math.imul(block ^ (block >>> 16), 0x85ebca6b)
  return names[(Math.imul(id, (mix >>> 8) | 1) + (mix >>> 18)) & 63][column[locale]]
}

const jobs:Labels[] = [
  ['School pupil', 'לימודים בבית ספר', 'الدراسة المدرسية'],
  ['Student', 'לימודים אקדמיים', 'الدراسة الجامعية'],
  ['Retired', 'גמלאות', 'تقاعد'],
  ['Baker', 'אפייה', 'الخبز'],
  ['Greengrocer', 'מכירת ירקות', 'بيع الخضار'],
  ['Barista', 'עבודה בבית קפה', 'تحضير القهوة'],
  ['Librarian', 'ספרנות', 'أمانة المكتبة'],
  ['Teacher', 'הוראה', 'التدريس'],
  ['Gardener', 'גינון', 'البستنة'],
  ['Potter', 'קדרות', 'صناعة الفخار'],
  ['Designer', 'עיצוב', 'التصميم'],
  ['Musician', 'מוזיקה', 'الموسيقى'],
  ['Tailor', 'חייטות', 'الخياطة'],
]
const interests:Labels[] = [
  ['A reading journal', 'יומן קריאה', 'مذكّرة قراءة'],
  ['A recipe collection', 'אוסף מתכונים', 'مجموعة وصفات'],
  ['A windowsill herb garden', 'גינת תבלינים על אדן החלון', 'زراعة الأعشاب على حافة النافذة'],
  ['A new melody', 'מנגינה חדשה', 'لحن جديد'],
  ['A street sketchbook', 'מחברת רישומי רחוב', 'دفتر رسومات الشوارع'],
]
const activities:Labels[] = [
  ['Sleeping', 'שינה', 'نوم'],
  ['At home', 'בבית', 'في البيت'],
  ['Working', 'עבודה', 'عمل'],
  ['Studying', 'לימודים', 'دراسة'],
  ['Shopping for groceries', 'קניות לבית', 'شراء المؤن'],
  ['Catching up', 'שיחה', 'دردشة'],
  ['Free time', 'זמן פנוי', 'وقت فراغ'],
  ['Having a meal', 'ארוחה', 'تناول وجبة'],
  ['Running errands', 'סידורים', 'قضاء حاجات'],
  ['Helping in a community garden', 'עזרה בגינה קהילתית', 'مساعدة في حديقة مجتمعية'],
]
// The first three job codes have no paid shifts.
const duties:Labels[] = [
  ['Baking bread', 'אפיית לחם', 'إعداد الأرغفة'],
  ['Weighing produce', 'שקילת ירקות', 'وزن الخضار'],
  ['Making coffee', 'הכנת קפה', 'تحضير القهوة'],
  ['Shelving books', 'סידור ספרים', 'ترتيب الكتب'],
  ['Teaching a class', 'העברת שיעור', 'تقديم درس'],
  ['Tending flower beds', 'טיפול בערוגות', 'العناية بأحواض الزهور'],
  ['Shaping clay', 'עיצוב בחימר', 'تشكيل الطين'],
  ['Sketching a layout', 'שרטוט מתווה', 'رسم مخطّط'],
  ['Rehearsing music', 'חזרה מוזיקלית', 'تدريب موسيقي'],
  ['Fitting a garment', 'התאמת בגד', 'ضبط مقاس ثوب'],
]
const walk:Labels = ['Taking a walk', 'טיול רגלי', 'نزهة على الأقدام']
const concert:Labels = ['Evening concert', 'קונצרט ערב', 'حفل موسيقي مسائي']
const destinations:Labels[] = [
  ['Home', 'בית', 'البيت'],
  ['Workplace', 'מקום העבודה', 'مكان العمل'],
  ['Market', 'שוק', 'السوق'],
  ['Park', 'פארק', 'متنزّه'],
  ['Community space', 'מרכז קהילתי', 'مركز مجتمعي'],
]
const school:Labels = ['Study space', 'מקום לימודים', 'مكان الدراسة']
const relations:Labels[] = [
  ['Housemate', 'מגורים משותפים', 'سكن مشترك'],
  ['Partner', 'זוגיות', 'شريك حياة'],
  ['Parent', 'הורה', 'أحد الوالدين'],
  ['Child', 'בן או בת', 'ابن أو ابنة'],
  ['Grandparent', 'סב או סבתא', 'جدّ أو جدّة'],
  ['Grandchild', 'נכד או נכדה', 'حفيد أو حفيدة'],
  ['Friend', 'חברות', 'صداقة'],
]
const memories:Labels[] = [
  ['Earned {n} credits from a shift', 'שכר למשמרת של {n} נקודות', 'أجر الوردية {n} نقطة'],
  ['Finished a day of study', 'סיום יום לימודים', 'انتهاء يوم دراسي'],
  ['{name} brought home {n} portions', 'קנייה של {n} מנות על ידי {name}', 'شراء {n} حصة على يد {name}'],
  ['Helped tend a community garden', 'עבודה בגינה הקהילתית', 'عمل تطوّعي في الحديقة المجتمعية'],
  ['Shared the dinner table with housemates', 'ארוחת ערב משותפת בבית', 'عشاء مشترك في البيت'],
  ['Caught up with {name} by phone', 'שיחת טלפון עם {name}', 'مكالمة مع {name}'],
  ['Reached {n} sessions on a personal project', 'השלמת {n} מפגשי עבודה על מיזם אישי', 'إتمام {n} جلسة في مشروع شخصي'],
  ['Filled a tray of sufganiyot', 'מילוי מגש סופגניות', 'تجهيز صينية كعك محشوّ بالمربّى'],
  ['Listened to an evening concert', 'האזנה לקונצרט ערב', 'حضور حفل موسيقي مسائي'],
  ['Found the pantry empty', 'המזווה התרוקן', 'نفاد المؤن'],
  ['Drew {n} credits from savings', 'משיכת {n} נקודות מחיסכון', 'سحب {n} نقطة من المدّخرات'],
  ['Joined a reading group online', 'השתתפות במועדון קריאה מקוון', 'مشاركة في نادي قراءة عبر الإنترنت'],
  ['Took a quiet evening to rest', 'ערב שקט למנוחה', 'أمسية هادئة للراحة'],
  ['Met friends at a café', 'מפגש עם חברים בבית קפה', 'لقاء الأصدقاء في المقهى'],
  ['Went for an evening walk', 'הליכת ערב', 'نزهة مسائية'],
]

export interface LifeExports {
  memory:WebAssembly.Memory
  life_init(seed:number, count:number):number
  life_seek(seconds:number):number
  life_profile(id:number):number
}

export interface ResidentProfile {
  id:number
  name:string
  age:number
  job:string
  interest:string
  progress:number
  needs:{energy:number, satiety:number, connection:number}
  activity:string
  destination:string
  started:number
  until:number
  nextActivity:string|null
  nextDestination:string|null
  household:{
    id:number, size:number, credits:number, servings:number,
    openingCredits:number, openingServings:number, income:number,
    spending:number, bought:number, served:number
  }
  relationships:{id:number, name:string, relation:string, contacts:number}[]
  /** Newest first, with timestamps measured in local seconds from Dec 1. */
  history:{at:number, text:string, other:number|null, amount:number}[]
}

function decode(w:Uint32Array, locale:Locale):ResidentProfile {
  const lang = column[locale]
  const label = (table:Labels[], code:number) => {
    if (!table[code]) throw new Error('Unknown life label code')
    return table[code][lang]
  }
  const name = (id:number) => residentName(w[1], id, locale)
  const place = (code:number) => code === 1 && w[5] < 2 ? school[lang] : label(destinations, code)
  const activity = (code:number, destination:number) => {
    if (code === 2) return label(duties, w[5] - 3)
    if (code === 6 && destination === 3) return walk[lang]
    if (code === 6 && destination === 4) return concert[lang]
    return label(activities, code)
  }
  const relationships = Array.from({length:w[27]}, (_, index) => {
    const at = HEADER + index * 3, id = w[at]
    return {id, name:name(id), relation:label(relations, w[at+1]), contacts:w[at+2]}
  })
  const history = Array.from({length:w[28]}, (_, index) => {
    const offset = EVENTS + (w[28] - index - 1) * 4
    const at = w[offset], amount = w[offset+2], other = w[offset+3] === NONE ? null : w[offset+3]
    const text = label(memories, w[offset+1])
      .replace('{n}', String(amount)).replace('{name}', other === null ? '' : name(other))
    return {at, text, amount, other}
  })
  return {
    id:w[3], name:name(w[3]), age:w[4], job:label(jobs, w[5]),
    interest:label(interests, w[6]), progress:w[7],
    needs:{energy:w[8], satiety:w[9], connection:w[10]},
    activity:activity(w[11], w[12]), destination:place(w[12]), started:w[13], until:w[14],
    nextActivity:w[15] === NONE ? null : activity(w[15], w[16]),
    nextDestination:w[16] === NONE ? null : place(w[16]),
    household:{
      id:w[17], size:w[18], credits:w[19], servings:w[20], openingCredits:w[21],
      openingServings:w[22], income:w[23], spending:w[24], bought:w[25], served:w[26],
    },
    relationships, history,
  }
}

const isWord = (x:number) => Number.isInteger(x) && x >= 0 && x <= NONE

/** One world per Wasm instance. Call profile only for inspected residents. */
export function createLife(wasm:WebAssembly.Exports|LifeExports, seed:number, count:number) {
  if (!isWord(seed) || !isWord(count)) throw new RangeError('Invalid life seed or population')
  const api = wasm as LifeExports
  if (!api.memory || !api.life_seek || !api.life_profile || api.life_init?.(seed,count) !== WORDS)
    throw new Error('Missing or incompatible life exports')
  let seconds = 0
  return {
    seek(localSeconds:number) {
      const next = Math.floor(localSeconds)
      if (!isWord(next) || next >= MONTH || api.life_seek(next) !== 1)
        throw new RangeError('Outside December 2026')
      seconds = next
    },
    profile(id:number, locale:Locale='en'):ResidentProfile|null {
      if (!isWord(id) || id >= count) return null
      if (!Object.hasOwn(column, locale)) throw new RangeError('Unsupported profile language')
      const ptr = api.life_profile(id) >>> 0
      // The call may grow Wasm memory. Read its current buffer and decode
      // synchronously to a detached JS object before requesting another ID.
      const buffer = api.memory.buffer
      if (!ptr || ptr % 4 || ptr + WORDS * 4 > buffer.byteLength)
        throw new Error('Invalid life record pointer')
      const w = new Uint32Array(buffer, ptr, WORDS)
      if (w[0] !== VERSION || w[1] !== seed || w[2] !== seconds || w[3] !== id ||
          w[27] > 4 || w[28] > 10 || w[29] !== count)
        throw new Error('Incompatible or stale life record')
      return decode(w, locale)
    },
  }
}
