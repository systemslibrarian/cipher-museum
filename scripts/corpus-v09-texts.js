'use strict';

/**
 * Original English teaching text for the corpus v0.9 additions (CC0-1.0).
 *
 * The messages are invented for these exercises. None is an intercept, a
 * quotation or a historical transcript. The public and blind splits draw on
 * separate sentence frames, so a sentence frame seen in one split never
 * appears in the other. The short slot fillers are shared vocabulary.
 */

const SLOTS = Object.freeze({
  person: ['THE CURATOR', 'THE HARBOR MASTER', 'MY SISTER', 'THE NIGHT CLERK', 'OUR GUIDE', 'THE OLD PRINTER', 'THE SURVEYOR', 'THE LIBRARIAN', 'A YOUNG VIOLINIST', 'THE FERRY CAPTAIN'],
  place: ['THE MARKET SQUARE', 'THE NORTH GATE', 'THE RIVER LANDING', 'THE READING ROOM', 'THE CLOCK TOWER', 'THE ORCHARD', 'THE RAILWAY PLATFORM', 'THE LIGHTHOUSE', 'THE CHAPEL GARDEN', 'THE LOWER BRIDGE'],
  thing: ['A BRASS KEY', 'THE FOLDED MAP', 'A BUNDLE OF LETTERS', 'THE RED LEDGER', 'A SEALED PARCEL', 'THE BROKEN COMPASS', 'A SMALL LANTERN', 'THE TORN PHOTOGRAPH', 'A BOX OF SEEDS', 'THE SPARE LENS'],
  time: ['BEFORE SUNRISE', 'AT NOON', 'AFTER THE CONCERT', 'ON THURSDAY EVENING', 'JUST PAST MIDNIGHT', 'WHEN THE RAIN STOPPED', 'EARLY IN THE SPRING', 'AT THE CLOSE OF BUSINESS', 'ONCE THE TIDE TURNED', 'DURING THE LAST WEEK OF AUGUST'],
  weather: ['FOG', 'HEAVY SNOW', 'A WARM WIND', 'STEADY RAIN', 'THICK SMOKE', 'A SUDDEN FROST'],
  number: ['TWO', 'THREE', 'FOUR', 'SIX', 'SEVEN', 'NINE', 'TWELVE', 'TWENTY']
});

const PUBLIC_FRAMES = Object.freeze([
  '{person} LEFT {thing} NEAR {place} {time}',
  'NOBODY EXPECTED {weather} TO COVER {place} SO QUICKLY',
  'WE COUNTED {number} BOATS FROM {place} AND WROTE THE TOTAL IN PENCIL',
  'IF {person} ASKS ABOUT {thing} SAY THAT IT WAS NEVER DELIVERED',
  'THE PATH BEHIND {place} IS SAFE FOR WALKING {time}',
  'BRING {thing} AND ENOUGH BREAD FOR {number} PEOPLE',
  '{person} HAS PROMISED TO REPAIR THE WINDOW {time}',
  'THE DOOR BESIDE {place} OPENS ONLY WHEN THE BELL HAS RUNG {number} TIMES',
  'EVERY VISITOR SHOULD SIGN THE BOOK BEFORE LOOKING AT {thing}',
  'A LETTER FROM {person} ARRIVED {time} WITH NO RETURN ADDRESS',
  'THE CHILDREN FOUND {thing} UNDER A LOOSE BOARD AND KEPT QUIET ABOUT IT',
  'WE WILL WAIT AT {place} UNTIL {person} GIVES THE SIGNAL',
  'THERE ARE {number} COPIES OF THE LIST AND ONLY ONE IS CORRECT',
  '{weather} DELAYED THE TRAIN BUT THE PASSENGERS STAYED CHEERFUL',
  'PLEASE MOVE {thing} AWAY FROM THE FIRE AND CLOSE THE SHUTTERS',
  'THE TEACHER EXPLAINED HOW AN HONEST MISTAKE CAN HIDE IN A LONG COLUMN OF FIGURES',
  '{person} READ THE MESSAGE TWICE AND THEN BURNED IT',
  'SOMEONE HAD PAINTED A SMALL WHITE STAR ON THE WALL OF {place}',
  'THE SECOND MESSENGER TOOK THE LONGER ROAD BECAUSE OF {weather}',
  'IT TOOK {number} HOURS TO COPY THE PAGES AND ANOTHER DAY TO CHECK THEM',
  'ASK {person} WHETHER THE MEETING AT {place} IS STILL PLANNED',
  'THE MUSEUM KEEPS {thing} IN A GLASS CASE AWAY FROM THE LIGHT',
  'WHEN THE MUSIC ENDS WALK SLOWLY TOWARD {place} AND DO NOT LOOK BACK',
  'THE GARDENER SAID THAT {weather} WOULD RUIN THE EARLY FRUIT',
  '{person} TRADED {thing} FOR A CHAIR AND A GOOD STORY',
  'THE ANSWER WAS WRITTEN ON THE BACK OF THE MENU ALL ALONG',
  'NO ONE HAS CROSSED {place} SINCE THE FLOOD CARRIED THE FENCE AWAY',
  'THE CARPENTER MEASURED THE TABLE {number} TIMES BEFORE CUTTING THE WOOD',
  'KEEP YOUR VOICE LOW BECAUSE {person} IS SLEEPING UPSTAIRS',
  'THE LAST TRAIN LEAVES {time} SO PACK LIGHTLY AND COME AT ONCE',
  'A CAREFUL READER WILL NOTICE THAT THE THIRD PARAGRAPH CHANGES ITS MEANING',
  '{person} HID {thing} INSIDE THE HOLLOW BOOK ON THE UPPER SHELF',
  'THE BAKER OPENED EARLY AND GAVE AWAY WARM ROLLS TO THE WORKERS',
  'THEY AGREED TO SHARE THE COST OF REPAIRING THE ROOF ABOVE {place}',
  'THE ORDER OF THE NAMES MATTERS MORE THAN THE NAMES THEMSELVES',
  'WE SAW {number} LANTERNS MOVING ALONG THE SHORE {time}'
]);

const BLIND_FRAMES = Object.freeze([
  'THE INSTRUMENT MAKER WANTS {number} OUNCES OF SILVER {time}',
  'OUR COUSINS SAILED PAST {place} WITHOUT STOPPING FOR WATER',
  '{person} BELIEVES THAT {thing} BELONGS TO THE TOWN',
  'A GRAY HORSE WAS STANDING ALONE BY {place} {time}',
  'THE ENGINEER DREW A BETTER PLAN ON THE KITCHEN TABLE',
  'DO NOT TRUST THE BRIDGE AFTER {weather} HAS PASSED THROUGH THE VALLEY',
  '{number} STUDENTS STAYED LATE TO FINISH SORTING THE COINS',
  'THE JUDGES COULD NOT DECIDE WHICH DRAWING OF {place} WAS THE FINEST',
  '{person} WILL EXCHANGE {thing} FOR NEWS OF THE EXPEDITION',
  'THE WELL IS DRY SO FILL THE BARRELS AT {place}',
  'IN THE MORNING THE WHOLE STREET SMELLED OF CEDAR AND FRESH INK',
  'SEND WORD TO {person} THAT THE SHIPMENT IS SHORT BY {number} CRATES',
  'ALTHOUGH {weather} HID THE HILLS THE PILOT FOUND THE FIELD',
  'THEIR GRANDFATHER BUILT THE STONE STEPS THAT LEAD DOWN TO {place}',
  'THE AUCTION BEGINS {time} AND {thing} WILL BE SOLD FIRST',
  'A SINGLE WRONG LETTER WAS ENOUGH TO CONFUSE THE WHOLE OFFICE',
  '{person} COUNTED THE STAIRS IN THE DARK AND STOPPED AT {number}',
  'TURN LEFT AT THE FOUNTAIN THEN FOLLOW THE WALL AS FAR AS {place}'
]);

const PUBLIC_KEYWORDS = Object.freeze(['AMBER', 'BASKET', 'CANDLE', 'DOLPHIN', 'ECLIPSE', 'FALCON', 'GRANITE', 'HARVEST', 'ISLAND', 'JOURNEY', 'KESTREL', 'LANTERN', 'MERIDIAN', 'NUTMEG', 'ORCHID', 'PILGRIM', 'QUARTZ', 'RHUBARB', 'SAPPHIRE', 'THUNDER', 'UMBRELLA', 'VELVET', 'WINDMILL', 'YELLOW', 'ZEPHYR', 'COPPERSMITH', 'BLACKTHORN', 'WATCHTOWER']);
const BLIND_KEYWORDS = Object.freeze(['ALCHEMY', 'BRONZE', 'COMPASS', 'DRAGONFLY', 'EMBLEM', 'FOUNTAIN', 'GLACIER', 'HYACINTH', 'JUNIPER', 'KINGDOM', 'LOCKSMITH', 'MAGPIE', 'OBSIDIAN', 'PARCHMENT', 'SYCAMORE', 'TOPAZ', 'VINEYARD', 'WHARF']);
// Cadenus keywords stay within the module's six-letter limit.
const PUBLIC_SHORT = Object.freeze(['EASTER', 'WAVE', 'TIGER', 'PLUM', 'CORAL', 'JADE', 'MARBLE', 'FROST', 'OPAL', 'VIOLET', 'QUILT', 'BIRCH']);
const BLIND_SHORT = Object.freeze(['HAZEL', 'RUBY', 'WALNUT', 'SLATE', 'IVORY', 'FERN', 'COBALT', 'MOTH']);

function fill(frame, next) {
  return frame.replace(/\{(\w+)\}/g, (_, slot) => SLOTS[slot][next(SLOTS[slot].length)]);
}

const letterCount = text => text.replace(/[^A-Z]/g, '').length;

/** Whole sentences, no repeated frame, stopping at the first text >= target. */
function compose(split, next, target) {
  const frames = [...(split === 'blind' ? BLIND_FRAMES : PUBLIC_FRAMES)];
  const sentences = [];
  let total = 0;
  while (total < target) {
    if (!frames.length) throw new Error(`Sentence pool exhausted for a ${target}-letter message`);
    const sentence = fill(frames.splice(next(frames.length), 1)[0], next);
    sentences.push(sentence);
    total += letterCount(sentence);
  }
  return sentences.join(' ');
}

/** Whole words only, trimmed so the letter count is as close as possible to, and never above, limit. */
function composeWithin(split, next, limit) {
  const words = compose(split, next, limit).split(' ');
  while (letterCount(words.join('')) > limit) words.pop();
  return words.join(' ');
}

module.exports = {
  SLOTS, PUBLIC_FRAMES, BLIND_FRAMES, PUBLIC_KEYWORDS, BLIND_KEYWORDS, PUBLIC_SHORT, BLIND_SHORT,
  compose, composeWithin, letterCount
};
