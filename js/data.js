/* ============================================================
   KINGS STUDIO · PRODUCTS (sample catalogue, sample prices)
   Each look has 4 pieces: hat, top, bottom, shoes.
   Piece = [name, detail, price, compare-at price]
   Images: assets/looks/<id>.webp and assets/pieces/<id>-<slot>.webp
   pins = where each marker sits on the look photo, in % [x, y]
   ============================================================ */
/* Collections: each look has one main collection (cat) and can also appear in others (also: [...]).
   Photo: assets/collections/<id>.webp */
window.KS_COLLECTIONS = [
  { id: "baggy", name: "Baggy", line: "Wide legs, boxy tops", alt: "Man in an oversized hoodie and baggy jeans against a turquoise wall" },
  { id: "casual", name: "Casual", line: "Everyday layers", alt: "Man in a check shirt with a glass of chai" },
  { id: "traditional", name: "Traditional", line: "Bandhgala to sherwani", alt: "Man in an ivory sherwani and gold safa in a haveli courtyard" },
  { id: "beach", name: "Beach", line: "Camp shirts, shorts", alt: "Man in a palm print shirt and linen shorts on a beach" },
  { id: "summer", name: "Summer", line: "Linen and mul", alt: "Man in a mango linen shirt on white steps" },
  { id: "kids", name: "Kids", line: "Boys, 4 to 11 years", alt: "Two boys in festive waistcoats holding kites" }
];
/* Cards in "Fresh this season": [look id, big word, card colour] */
window.KS_PICKS = [
  ["men-14", "GOA", "linear-gradient(#2f8f93,#17595f)"], ["men-9", "BAGGY", "linear-gradient(#e9b32a,#b9780c)"], ["men-13", "BARAAT", "linear-gradient(#9c2f22,#5b130d)"],
  ["men-16", "MANGO", "linear-gradient(#6f8052,#3d4a2b)"], ["kids-7", "HAATHI", "linear-gradient(#3b6ea8,#1f416d)"], ["men-15", "COAST", "linear-gradient(#e27a55,#a94424)"],
  ["men-10", "GULLY", "linear-gradient(#54504c,#24211f)"], ["men-11", "MADRAS", "linear-gradient(#caa57a,#8d6438)"], ["kids-6", "TURTLE", "linear-gradient(#f0a13a,#c06a16)"], ["men-12", "KNIT", "linear-gradient(#54799a,#294a68)"]
];
window.KS_LOOKS = [
  { id: "men-1", pins: { hat: [49, 4], top: [50, 30], bottom: [30, 74], shoes: [71, 96] }, cat: "traditional", name: "Haldi Bandhgala", line: "Short linen bandhgala over ivory pleats", fabric: "Linen and cotton",
    hat: ["Black Wool Flat Cap", "Soft six-panel crown", 999, 1290], top: ["Haldi Linen Bandhgala", "Cropped, mandarin collar", 4499, 5490],
    bottom: ["Ivory Pleated Trousers", "Wide, double pleat", 2699, 3290], shoes: ["Tan Kolhapuri Sandals", "Hand-cut leather", 2199, 2790] },
  { id: "men-9", pins: { hat: [50, 4], top: [50, 30], bottom: [33, 72], shoes: [70, 96] }, cat: "baggy", name: "Paisley Oversize", line: "Boxy block-print tee over wide washed denim", fabric: "Heavyweight cotton",
    hat: ["Rust Cotton Cap", "Washed twill", 699, 890], top: ["Paisley Oversized Tee", "Boxy, block-print chest", 1499, 1990],
    bottom: ["Washed Baggy Jeans", "Extra wide leg", 2999, 3690], shoes: ["White Chunky Sneakers", "Padded, thick sole", 3499, 4190] },
  { id: "men-14", pins: { hat: [50, 4], top: [50, 30], bottom: [33, 58], shoes: [74, 96] }, cat: "beach", also: ["summer"], name: "Goa Palm", line: "Palm-print camp shirt with linen shorts", fabric: "Block printed cotton and linen",
    hat: ["Straw Fedora", "Black grosgrain band", 999, 1290], top: ["Teal Palm Camp Shirt", "Block print, open collar", 1899, 2390],
    bottom: ["Cream Linen Shorts", "Drawstring, knee length", 1499, 1890], shoes: ["Tan Cross-Strap Slides", "Leather footbed", 1799, 2290] },
  { id: "men-11", pins: { hat: [49, 4], top: [50, 30], bottom: [32, 74], shoes: [72, 96] }, cat: "casual", name: "Madras Weekend", line: "Open check shirt, white tee and easy chinos", fabric: "Yarn-dyed cotton",
    hat: ["Navy Cotton Cap", "Adjustable strap", 699, 890], top: ["Madras Check Shirt Set", "Check shirt and white tee", 2299, 2890],
    bottom: ["Khaki Chinos", "Straight, soft twill", 1999, 2490], shoes: ["White Canvas Sneakers", "Rubber toe cap", 1999, 2490] },
  { id: "men-13", pins: { hat: [48, 4], top: [50, 30], bottom: [50, 84], shoes: [74, 96] }, cat: "traditional", name: "Ivory Sherwani", line: "Zardozi sherwani with maroon churidar and safa", fabric: "Jacquard silk blend",
    hat: ["Gold Silk Safa", "Pre-tied, fan crest", 1999, 2490], top: ["Ivory Zardozi Sherwani", "Knee length, fully lined", 12999, 15990],
    bottom: ["Maroon Churidar", "Gathered at the ankle", 1799, 2290], shoes: ["Gold Zardozi Mojaris", "Hand-embroidered", 2799, 3390] },
  { id: "men-16", pins: { hat: [50, 4], top: [50, 30], bottom: [33, 72], shoes: [73, 96] }, cat: "summer", also: ["beach", "casual"], name: "Mango Linen", line: "Band-collar linen shirt with olive drawstrings", fabric: "Pure linen",
    hat: ["Straw Boater", "Navy band", 1199, 1490], top: ["Mango Linen Shirt", "Band collar, roll sleeve", 2499, 2990],
    bottom: ["Olive Linen Trousers", "Drawstring, relaxed", 2299, 2790], shoes: ["Brown Fisherman Sandals", "Woven leather", 2499, 2990] },
  { id: "kids-5", pins: { hat: [53, 4], top: [50, 30], bottom: [50, 84], shoes: [73, 96] }, cat: "kids", name: "Chhota Baraati", line: "Brocade waistcoat, ivory kurta and safa", fabric: "Brocade and cotton silk",
    hat: ["Junior Gold Safa", "Pre-tied, soft lining", 999, 1290], top: ["Junior Brocade Kurta Set", "Waistcoat and ivory kurta", 2799, 3490],
    bottom: ["Junior White Churidar", "Elastic waist", 799, 990], shoes: ["Junior Gold Juttis", "Cushioned sole", 1199, 1490] },
  { id: "men-10", pins: { hat: [50, 4], top: [50, 30], bottom: [32, 72], shoes: [72, 96] }, cat: "baggy", name: "Gully Parachute", line: "Oversized hoodie with gathered parachute trousers", fabric: "Brushed cotton and nylon",
    hat: ["Black Nylon Bucket Hat", "Light, packable", 799, 990], top: ["Olive Oversized Hoodie", "Brushed inside, drop shoulder", 2799, 3490],
    bottom: ["Charcoal Parachute Trousers", "Gathered ankle, very wide", 2499, 2990], shoes: ["Grey Trail Sneakers", "Mesh and suede", 3999, 4790] },
  { id: "men-2", pins: { hat: [49, 4], top: [50, 30], bottom: [31, 74], shoes: [71, 96] }, cat: "summer", also: ["casual"], name: "Ajrakh Resort", line: "Block print camp shirt with deep indigo denim", fabric: "Hand block printed cotton",
    hat: ["Ecru Canvas Bucket Hat", "Washed cotton canvas", 899, 1190], top: ["Ajrakh Camp Shirt", "Indigo and madder print", 2799, 3490],
    bottom: ["Indigo Wide-Leg Jeans", "Rigid 13 oz denim", 2999, 3690], shoes: ["White Court Sneakers", "Full-grain leather", 3299, 3990] },
  { id: "men-5", pins: { hat: [50, 4], top: [50, 30], bottom: [30, 74], shoes: [71, 96] }, cat: "traditional", name: "Maroon Baraat", line: "Silk bandhgala with gold buttons and cream trousers", fabric: "Silk blend",
    hat: ["Black Velvet Nehru Cap", "Soft velvet, lined", 899, 1190], top: ["Maroon Silk Bandhgala", "Gold buttons, full lining", 6499, 7990],
    bottom: ["Cream Slim Trousers", "Tailored, straight leg", 2499, 2990], shoes: ["Gold Embroidered Juttis", "Zari on soft leather", 2499, 3190] },
  { id: "men-15", pins: { hat: [49, 4], top: [50, 30], bottom: [31, 56], shoes: [75, 96] }, cat: "beach", name: "Coast Stripe", line: "Wide-stripe shirt over navy swim shorts", fabric: "Cotton seersucker",
    hat: ["Blue Bucket Hat", "Washed canvas", 799, 990], top: ["Coast Stripe Shirt", "Wide stripe, short sleeve", 1799, 2290],
    bottom: ["Navy Swim Shorts", "Quick dry, mesh lined", 1299, 1690], shoes: ["Sand Espadrilles", "Rope sole", 1599, 1990] },
  { id: "men-7", pins: { hat: [50, 4], top: [50, 30], bottom: [31, 74], shoes: [72, 96] }, cat: "casual", also: ["baggy"], name: "Ikat Bomber", line: "Woven ikat bomber with charcoal wide jeans", fabric: "Handwoven ikat cotton",
    hat: ["Black Cotton Cap", "Adjustable strap", 799, 990], top: ["Indigo Ikat Bomber", "Handwoven, zip front", 4799, 5790],
    bottom: ["Charcoal Wide Jeans", "Washed black denim", 2799, 3390], shoes: ["Black Leather Sneakers", "Full-grain leather", 3499, 4190] },
  { id: "kids-6", pins: { hat: [50, 4], top: [50, 30], bottom: [32, 58], shoes: [73, 96] }, cat: "kids", name: "Turtle Bay", line: "Sea-turtle shirt with coral shorts", fabric: "Light cotton poplin",
    hat: ["Junior Straw Hat", "Natural woven straw", 599, 790], top: ["Junior Turtle Shirt", "Printed, short sleeve", 1199, 1490],
    bottom: ["Junior Coral Shorts", "Elastic waist", 899, 1190], shoes: ["Junior Strap Sandals", "Two easy straps", 1199, 1490] },
  { id: "men-6", pins: { hat: [49, 4], top: [50, 30], bottom: [31, 74], shoes: [72, 96] }, cat: "summer", also: ["traditional"], name: "Sky Chikankari", line: "Embroidered short kurta over white linen", fabric: "Cotton mul and linen",
    hat: ["Straw Panama Hat", "Natural woven straw", 1299, 1690], top: ["Sky Chikankari Kurta", "Hip length, hand stitch", 2999, 3690],
    bottom: ["White Linen Trousers", "Wide, easy drape", 2599, 3190], shoes: ["Tan Leather Juttis", "Stitched leather sole", 2199, 2790] },
  { id: "men-12", pins: { hat: [50, 4], top: [50, 30], bottom: [31, 74], shoes: [74, 96] }, cat: "casual", name: "Terracotta Knit", line: "Knitted polo with straight blue denim", fabric: "Textured cotton knit",
    hat: ["Grey Wool Flat Cap", "Herringbone, lined", 1099, 1390], top: ["Terracotta Knit Polo", "Short sleeve, ribbed hem", 1999, 2490],
    bottom: ["Mid-Blue Straight Jeans", "12 oz denim", 2599, 3190], shoes: ["Tan Suede Loafers", "Soft, unlined", 3299, 3990] },
  { id: "men-3", pins: { hat: [49, 4], top: [50, 30], bottom: [30, 74], shoes: [71, 96] }, cat: "traditional", name: "Ink Nehru Layer", line: "Black waistcoat over a longline grey kurta", fabric: "Wool blend and cotton",
    hat: ["Charcoal Ribbed Beanie", "Fine merino rib", 799, 990], top: ["Ink Nehru Layer Set", "Waistcoat and grey kurta", 4299, 5190],
    bottom: ["Black Cropped Trousers", "Wide, clean front", 2499, 2990], shoes: ["Black Leather Mojaris", "Stitched leather sole", 2799, 3390] },
  { id: "men-4", pins: { hat: [50, 4], top: [50, 30], bottom: [30, 74], shoes: [72, 96] }, cat: "casual", also: ["baggy"], name: "Khadi Utility", line: "Mirror-work chore jacket with draped trousers", fabric: "Handspun khadi",
    hat: ["Rust Safa Turban", "Pre-tied cotton voile", 1499, 1890], top: ["Olive Khadi Chore Jacket", "Mirror-work pockets", 3999, 4790],
    bottom: ["Sand Dhoti Trousers", "Draped, easy pull-on", 2299, 2790], shoes: ["Brown Suede Boots", "Crepe sole", 4199, 4990] },
  { id: "kids-7", pins: { hat: [50, 4], top: [50, 30], bottom: [30, 72], shoes: [72, 96] }, cat: "kids", name: "Haathi Baggy", line: "Elephant block-print tee with baggy jeans", fabric: "Heavyweight cotton",
    hat: ["Junior Black Cap", "Adjustable strap", 499, 690], top: ["Junior Haathi Tee", "Oversized, block print", 899, 1190],
    bottom: ["Junior Baggy Jeans", "Soft wash, wide leg", 1599, 1990], shoes: ["Junior Chunky Sneakers", "Padded collar", 1799, 2290] },
  { id: "men-8", pins: { hat: [50, 4], top: [50, 30], bottom: [31, 74], shoes: [72, 96] }, cat: "casual", name: "Kantha Layer", line: "Quilted running-stitch overshirt with cargos", fabric: "Kantha quilted cotton",
    hat: ["Olive Ribbed Beanie", "Fine merino rib", 799, 990], top: ["Rust Kantha Overshirt", "Quilted, running stitch", 3799, 4590],
    bottom: ["Olive Cargo Trousers", "Relaxed, side pockets", 2899, 3490], shoes: ["Sand Desert Boots", "Suede, crepe sole", 3899, 4690] },
  { id: "kids-1", pins: { hat: [50, 4], top: [50, 30], bottom: [28, 72], shoes: [75, 96] }, cat: "kids", name: "Little Haldi", line: "Nehru waistcoat, white kurta and cargos", fabric: "Soft cotton",
    hat: ["Junior Red Cap", "Adjustable strap", 499, 690], top: ["Junior Haldi Waistcoat Set", "Waistcoat and white kurta", 1899, 2390],
    bottom: ["Junior Khaki Cargos", "Elastic back waist", 1299, 1590], shoes: ["Junior White Sneakers", "Easy lace", 1599, 1990] },
  { id: "kids-8", pins: { hat: [50, 4], top: [50, 30], bottom: [31, 58], shoes: [73, 96] }, cat: "kids", name: "Garden Stripe", line: "Striped tee, khaki shorts and slip-ons", fabric: "Combed cotton jersey",
    hat: ["Junior Sand Bucket Hat", "Cotton canvas", 499, 690], top: ["Junior Stripe Tee", "Combed cotton", 799, 990],
    bottom: ["Junior Khaki Shorts", "Elastic back waist", 899, 1190], shoes: ["Junior Navy Slip-Ons", "Canvas, elastic sides", 1099, 1390] },
  { id: "kids-3", pins: { hat: [50, 4], top: [50, 30], bottom: [30, 72], shoes: [75, 96] }, cat: "kids", name: "Little Ajrakh", line: "Block-print shirt with easy joggers", fabric: "Hand block printed cotton",
    hat: ["Junior Sky Bucket Hat", "Cotton canvas", 499, 690], top: ["Junior Ajrakh Shirt", "Indigo and madder print", 1399, 1790],
    bottom: ["Junior Sand Joggers", "Ribbed cuff", 1099, 1390], shoes: ["Junior Strap Sneakers", "Two easy straps", 1499, 1890] }
];
/* SAMPLE reviews. Replace with real ones from your customers, then set demo to false in config.js */
window.KS_REVIEWS = [
  ["The bandhgala sits perfectly over a plain tee. Wore it to a sangeet, then to work on Monday.", "Customer name", "Haldi Bandhgala"],
  ["Ordered the full look and everything arrived matched. No guessing what goes with what.", "Customer name", "Ajrakh Resort"],
  ["The silk is rich without feeling heavy. It is the piece people ask me about.", "Customer name", "Maroon Baraat"],
  ["I spun the Remix Deck for ten minutes and ended up with a set I would never have picked.", "Customer name", "Remix Deck"],
  ["The Nehru waistcoat and long kurta look sharp together, and I can wear each one alone.", "Customer name", "Ink Nehru Layer"],
  ["Proper pleats, proper length. The ivory trousers go with everything I own.", "Customer name", "Ivory Pleated Trousers"],
  ["The ajrakh print has small variations you only get by hand. Lovely cotton for summer.", "Customer name", "Ajrakh Camp Shirt"],
  ["Size exchange was picked up from my door and the new pair fit first time.", "Customer name", "Tan Kolhapuri Sandals"]
];
window.KS_GALLERY = [
  ["1.webp", "Man in a black felt hat and charcoal kurta"], ["2.webp", "Man in an ink blue bandhgala among marigolds"],
  ["3.webp", "Man in a mustard bandhgala on a wooden stool"], ["4.webp", "Man in a sage overshirt beside jaali screens"],
  ["5.webp", "Hands fastening a navy bandhgala"], ["6.webp", "Man in a maroon bandhgala in a haveli archway"]
];
