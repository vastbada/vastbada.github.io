/* 사이트 글은 여기만 고치면 됩니다. 게임 대사는 data.js 에 있어요. */
const ME = {
  name: "바다",
  hello: "This is the sea where all my characters live.",
  list: [["X, CAVEDUCK", "@vast_bada"]],
  /* 첫 화면의 바다를 누르면 나오는 소개. 줄을 더 넣으면 그대로 늘어나요 */
  about: [["AGE", "성인"], ["LIKE", "파란색, 바다, 하늘, 존대"], ["NG", "겹드림, 미자, 예의 X"], ["FUB", "블언블"], ["ETC", "선팔 구독, 상시 트정"],
    ["AI", "소비, 제작, 짤뽑"], ["TOOL", "NAI 4.5, NAI 5, PIXAI, CLAUDE, CHATGPT, GEMINI, SUNO"], ["AI CHAT", "주로 CAVEDUCK"], ["ONLY", "ARCH 신드롬", "soft"]],
  x: "https://x.com/vast_bada",
  caveduck: "https://caveduck.io/ko/share/user/vast_bada?_share_hash=",
  archive: "https://vastbada.github.io/archive/",
  /* 방명록 주소. 구글에서 받은 웹 앱 주소를 따옴표 안에 붙여 넣으면 진짜로 저장돼요 */
  guest: "https://script.google.com/macros/s/AKfycbwZzvkLG_kGUzPCBgGBEzPyR0R8y1m_Z6emxG8qRJ9Y7PzLpRTuHeybilK-KrzGjpoV/exec"
};
/* 캐릭터 한 줄 소개. who: 남 / 여, face: 목록에 크게 걸 정면 그림, at: 그 그림에서 보여줄 높이(0 위 ~ 100 아래), art: 같이 보여줄 원래 그림 */
const ABOUT = {
  hajin:    { who: "남", line: "까칠하다. 애쉬블론드에 흰 브릿지, 귀에는 피어싱.", face: "face_hajin.jpg", art: ["hajin_art1.jpg", "hajin_art2.jpg"] },
  oscar:    { who: "남", line: "부스스한 옅은 빨강 머리에 순하게 처진 하늘색 눈.", face: "face_oscar.jpg", art: ["oscar_art1.jpg", "oscar_art2.jpg"] },
  lucien:   { who: "남", line: "천사. 머리 위의 천사링이 녹아내리고 있다.", face: "face_lucien.jpg", at: 0, art: ["lucien_art1.jpg"] },
  jaehee:   { who: "남", line: "검은 쉼표 머리에 책 한 권. 영문과 복학생.", face: "face_jaehee.jpg", art: ["jaehee_art1.jpg"] },
  raya:     { who: "여", line: "등불을 들고 웃는다. 쇄골 아래에 작은 나비가 있다.", face: "face_raya.jpg", art: ["raya_art4.jpg", "raya_art1.jpg", "raya_art2.jpg"] },
  songi:    { who: "남", line: "눈동자 속에 하얀 눈송이가 있다.", face: "face_songi.jpg", art: ["songi_art1.jpg"] },
  seollang: { who: "남", line: "흰 늑대 귀와 꼬리, 얼음 같은 푸른 눈.", face: "face_seollang.jpg", at: 0 },
  blanche:  { who: "여", line: "흰 드레스에 파란 리본. 발목까지 리본을 감았다.", face: "face_blanche.jpg", art: ["blanche_art1.jpg", "blanche_art2.jpg"] },
  yuki:     { who: "여", line: "눈토끼를 형상화했다. 하얀 머리에 깊고 붉은 눈.", face: "face_yuki.jpg", art: ["yuki_art1.jpg"] },
  bell:     { who: "남", line: "하얀 머리를 낮게 묶었다. 텅 빈 붉은 눈에 송곳니.", face: "face_bell.jpg", art: ["bell_art1.jpg"] },
  haku:     { who: "남", line: "과묵하고 여유롭다. 친해지면 능글맞아지는 뱀 요괴.", face: "face_haku.jpg", art: ["haku_art1.jpg"] },
  dietrich: { who: "남", line: "안개로 감각을 하나씩 지우는 센티넬. 지루한 걸 못 참는다.", face: "face_dietrich.jpg" },
  marine:   { who: "남", line: "연보라 머리로 한쪽 눈을 가렸다. 콧등엔 반창고.", face: "face_marine.jpg", art: ["marine_art1.jpg"] },
  marinef:  { who: "여", line: "연보라 머리로 한쪽 눈을 가렸다. 어깨에 장미를 새겼다.", face: "face_marinef.jpg" },
  haeju:    { who: "여", line: "흰 비단으로 두 눈을 가렸다. 땋은 머리에 매화 댕기.", face: "face_haeju.jpg", art: ["haeju_art1.jpg", "haeju_art2.jpg", "haeju_art3.jpg"] },
  witch:    { who: "여", line: "눈동자가 초승달 모양이다. 목에도 같은 달이 있다.", face: "face_witch.jpg" },
  leon:     { who: "남", line: "오른손 약지엔 반지, 왼손엔 거미. 모두 문신이다.", face: "face_leon.jpg", art: ["leon_art1.jpg"] },
  hunwi:    { who: "남", line: "경찰. 귀찮은 척하면서 일은 다 해낸다.", face: "face_hunwi.jpg", art: ["hunwi_art1.jpg", "hunwi_art2.jpg"] },
  luyen:    { who: "남", line: "붉은 가닥이 섞인 긴 머리를 땋아 어깨로 넘겼다.", face: "face_luyen.jpg", art: ["luyen_art1.jpg", "luyen_art2.jpg"] },
  nox:      { who: "남", line: "악마. 루시엘을 보호하려다 날개가 찢어졌다.", face: "face_nox.jpg", at: 100, art: ["nox_art1.jpg"] },
  rosetta:  { who: "여", line: "검은 고양이 귀. 한쪽 눈은 파랑, 한쪽 눈은 분홍.", face: "face_rosetta.jpg", at: 0, art: ["rosetta_art1.jpg", "rosetta_art2.jpg"] },
  seogyeol: { who: "남", line: "백호 수인이자 배우. 나른하고 대답이 짧다.", face: "face_seogyeol.jpg", at: 5, art: ["seogyeol_art1.jpg", "seogyeol_art2.jpg"] },
  bada:     { who: "남", line: "이 바다의 주인. 검은 머리에 파란 브릿지, 목에 점 하나.", face: "face_bada.jpg", art: ["bada_art1.jpg"] },
  badaf:    { who: "여", line: "긴 머리 안쪽이 파랗다. 푸른 눈, 눈 아래에 점 하나.", face: "face_badaf.jpg", art: ["badaf_art1.jpg"] },
  planet:   { who: "남", line: "머리 대신 고리 두른 행성. 손끝에서 별이 쏟아진다.", face: "face_planet.jpg", at: 0, art: ["planet_art1.jpg"] },
  doah:     { who: "여", line: "이마에 붉은 꽃 한 송이. 웃으면 복숭아 향이 난다.", face: "face_doah.jpg", at: 10, art: ["doah_art1.jpg", "doah_art2.jpg"] },
  cheongun: { who: "남", line: "은관에 흰 리본. 눈길을 혼자 걷는 검객.", face: "face_cheongun.jpg", at: 0, art: ["cheongun_art1.jpg", "cheongun_art2.jpg"] }
};
/* 캐릭터 목록 순서. 자리를 바꾸면 그대로 바뀌어요 */
const ORDER = ["bada", "badaf", "oscar", "yuki", "marine", "marinef", "hajin", "bell", "seollang", "songi", "blanche", "dietrich", "lucien", "nox", "jaehee", "luyen", "leon", "hunwi", "haku", "seogyeol", "rosetta", "raya", "witch", "haeju", "planet", "doah", "cheongun"];
/* 캐릭터 옷. text: 옷 프롬프트, art: 그 옷을 입은 그림 */
const OUTFIT = {
  blanche: { text: "2::blue hair ribbon::, frilled lace hairband, white dress, long dress, frilled dress, high collar, center frills, buttons, long sleeves, wide sleeves, puffy sleeves, 2::blue neck ribbon::, blue ribbon on skirt, frilled hem, white shoes, 2::blue ribbon wrapped around ankles::, cross-laced ribbons", art: ["blanche_fit1.jpg", "blanche_fit2.jpg"] },
  planet: { text: "dark navy three-piece suit, navy suit jacket, navy vest, deep blue dress shirt, black necktie, silver ring-shaped tie pin, tiny silver star lapel pin, black leather gloves" },
  doah: { text: "1.5::chinese celestial maiden robes, layered silk hanfu, cream white inner robe with a crossed collar, peach pink outer robe with wide flowing sleeves ::, gold embroidery of peach blossoms along the collar, a high waist sash in deep coral with a gold knot, 1.3::a long pale pink silk ribbon shawl floating around the shoulders ::, a gold necklace with a small peach-shaped jade pendant, gold hairpins with dangling peach blossom beads, falling peach blossom petals" },
  cheongun: { text: "1.5::chinese wuxia robes, layered hanfu, white inner robe with a high crossed collar, dark indigo outer robe with wide sleeves ::, 1.3::silver cloud pattern embroidery on the collar and shoulders ::, silver shoulder ornament, a wide black sash with a silver buckle, a white jade pendant with a long pale blue tassel, a dark cloak draped over one shoulder, a sheathed sword on the back with a silver hilt" }
};
const PROMPT = {
  bada: "boy, male, toned, 4::aged up::, black hair, blue highlights, black and blue hair, emo hairstyle, short layered hair, side swept bangs, face framing layers, shaggy short hair, textured layers, colored tips, black eyes, 1.2::narrowed eyes::, kuudere, mole on neck, beauty mark on neck, pale skin, v-taper body",
  badaf: "female, solo, middle breast, long hair, straight hair, black hair, full bang, inner color, blue inner hair, pale skin, tsurime, blue eyes, teasing smirk, half-lidded eyes, mole under eye, mole under left eye",
  oscar: "boy, toned, 2::pale red hair::, shaggy cut, messy hair, side bangs, hair strands, light blue eyes, 1.2::tareme::, pale skin",
  yuki: "girl, medium breasts, slim, white skin, long straight white hair, 2::asymmetrical bangs::, deep red eyes, tareme, long eyelashes, glossy pink lips, soft blush, aegyo sal, goddess like face, round eyes",
  marine: "male, 4::aged up::, 2::toned body, broad shoulders::, short hair, light purple hair, 2::hair over one eye::, 2::one eye covered::, short hair, asymmetrical hair, long bangs, dark pink eyes, sharp eyes, 2::mole on cheek::, smirk, bandages, bandage over nose, thick thighs, thick neck, muscular, broad shoulders, white skin",
  marinef: "female, solo, mature female, short hair, hime cut, gray eyes, 2::hair over one eye::, 2::one eye covered::, light purple hair, straight hair, sidelocks, silver eyes, 1.2::sharp eyes::, narrow eyes, cold expression, pale skin, slender face, large breasts, 2::ear piercings::, 2::rose tattoo on shoulder::, 2::floral shoulder tattoo::",
  hajin: "male, solo, 4::aged up::, short hair, side swept bangs, pixie cut, wavy hair, 1.2::platinum blonde hair::, 1.8::white streaked hair::, black eyes, jitome, half-closed eyes, calm expression, pale skin, sharp jawline, toned, 2::ear piercings::",
  bell: "boy, mature male, adult, white hair, long hair, low ponytail, long bangs, hair between eyes, muscular, toned, expressionless, light red eyes, empty eyes, jitome, fangs",
  seollang: "boy, male, 4::aged up::, white hair, very short hair, buzz cut sides, spiky hair, textured layers, hair slicked back, forehead, no bangs, wolf ears, white wolf ears, animal ear fluff, wolf tail, white wolf tail, pale skin, ice blue eyes, slit pupils, sharp eyes, tsurime, fang, sharp jawline, masculine face, muscular, broad shoulders, v-taper body",
  songi: "male, 2::aged up::, white hair, short hair, spiky hair, fluffy hair, hair between eyes, 2::round eyes::, 2::ice blue eyes::, 2::white snowflake-shaped pupils::, symbol-shaped pupils, 2::pupils shaped like tiny six-pointed white snowflakes::, pale skin, v-taper body, toned",
  blanche: "girl, white hair, long hair, straight hair, 2::blunt bangs::, short sidelocks, light blue eyes, long eyelashes, pale skin",
  dietrich: "boy, male, solo, 4::aged up::, ash blonde hair, short hair, messy hair, hair slicked back, swept back, forehead, pale skin, deep red eyes, sharp eyes, narrow eyes, half-lidded eyes, smirk, parted lips, sharp jawline, masculine face, V-shaped tapered torso, 1.8::broad shoulders, muscular build, adult male::",
  lucien: "man, 2::aged up::, 2::blond hair ::, blue eyes, male, thick neck, muscular, broad shoulders, 2::large white feathered angel wings ::, a white halo dripping like melted wax floating above the head",
  nox: "man, 4::aged up::, 2::black hair ::, red eyes, male, thick neck, muscular, broad shoulders, 2::large black bat-like demon wings, tattered leathery wing membranes full of ragged holes and tears ::, small black demon horns, a thin black demon tail with a pointed tip",
  jaehee: "boy, man, short comma hair, short back hair, soft side-parted hair, naturally parted bangs, gently curved front strands, forehead partially exposed, textured hair, 1.2::black eyes::, black hair, broad shoulders, toned, lean, slim muscular, athletic build",
  luyen: "boy, male, 4::aged up::, 2::black hair, red streaked hair, two-tone hair::, long hair, single braid, braid over shoulder, messy hair, wispy bangs, amber eyes, sharp eyes, mole under eye, pale skin, cold stare, muscular, broad shoulders, v-taper body",
  leon: "male, solo, 2::aged up::, blonde hair, short hair, hair between eyes, 2::light brown eyes::, 2::warm brown eyes::, sharp eyes, pale skin, neutral expression, straight face, handsome, 2::ring tattoo on right ring finger::, 2::spider web tattoo on left hand::, 2::spider tattoo on left hand::",
  hunwi: "male, solo, mature male, short hair, messy hair, swept bangs, red hair, crimson hair, gold eyes, amber eyes, 1.2::narrow eyes::, slit eyes, half-closed eyes, pale skin, sharp jawline, 2::scar across left eye::, 2::left eye scar::, 2::toned, broad shoulders::, v-taper body, 2::ear piercings::",
  haku: "male, solo, mature male, 2::mature man, broad shoulders, large body, muscular build, adult male::, handsome, tall, short hair, slicked back, messy hair, hair strands, white hair, silver hair, 2::black sclera::, 2::inverted eyes::, red eyes, crimson eyes, 1.2::slit pupils::, sharp eyes, cold expression, pale skin, sharp jawline, white brow, 2::ouroboros tattoo on neck::, 2::snake tattoo::, 2::circular snake tattoo::, 2::snake scales on neck::, 2::neck scales::, 2::ear piercings::, snake earring",
  seogyeol: "male, toned, 4::aged up::, handsome, white hair, black streaked hair, short hair, spiky hair, textured layers, swept bangs, tiger ears, white tiger ears, animal ear fluff, tiger tail, white tiger tail, white skin, pale skin, gold eyes, slit pupils, droopy eyes, half-lidded eyes, sleepy eyes, languid, fang, mole under eye, sharp jawline, V-shaped tapered torso, 2::broad shoulders, muscular, chest muscles::",
  rosetta: "girl, solo, 2::black hair::, long hair, high twintails, blunt bangs, white hair ribbon, cat ears, black cat ears, heterochromia, blue eyes, pink eyes, slit pupils, tsurime, expressionless, small breasts, pale skin",
  raya: "female, solo, large breast, long hair, straight hair, black hair, streaked hair, white streaks, full bang, aegyo sal, himecut, pale skin, tsurime, red eyes, teasing smirk, half-lidded eyes, 1.5::chest tattoo, butterfly tattoo, one small black butterfly tattoo just below the collarbone ::",
  witch: "female, solo, large breasts, black hair, short hair, 2::blunt bob::, blunt bangs, straight hair, streaked hair, light platinum gold streak, pale skin, purple eyes, 2::crescent moon pupils::, symbol-shaped pupils, long eyelashes, neck tattoo, 1.5::a small black crescent moon tattoo on the side of the neck::, black lips",
  haeju: "girl, solo, small face, porcelain white skin, faint pink blush, soft plump pink lips, 1.5::a small mole under the left eye, visible just below the blindfold on the cheekbone::, 2::long silky jet black hair, center-parted hair, loose delicate sidelocks framing her face, single long thick braid, dark navy silk daenggi embroidered with white plum blossoms and silver threads::, 3::opaque white silk blindfold completely covering both eyes, tied behind her head, two long flowing white silk ribbons fluttering gently in the wind::",
  planet: "male, solo, mature male, 3::object head, planet head ::, 2::a glossy deep purple planet with dark horizontal stripes in place of the head, a wide white ring tilted around the planet, faint blue glow along the ring ::, faceless, no human face, tiny floating planets, broad shoulders, muscular, v-taper body",
  doah: "girl, long black hair with peach pink tips, gradient hair, half-up hair tied in two looped buns, long loose hair flowing down the back, straight bangs with long side locks, peach pink eyes, long eyelashes, soft round eyes, fair skin, rosy cheeks, a small red flower mark on the forehead",
  cheongun: "boy, male, adult, very long black hair tied in a high ponytail, long loose side locks, sharp narrow eyes, grey eyes, pale skin, cold calm face, 2::a silver hair crown with a silver hairpin through it, a long white ribbon hanging from the crown ::"
};
