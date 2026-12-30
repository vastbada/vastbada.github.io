/* 캐릭터와 구역 데이터. 대사와 약점은 전부 임시 문구라 마음껏 바꾸면 됩니다. */

/* 속성: beats = 이 날씨가 이기는 속성 */
window.WEATHER = {
  sun:  { name: "햇살", beats: "snow", color: "#ecd394", cloud: "모래색" },
  snow: { name: "눈",   beats: "fog",  color: "#a4d8ff", cloud: "얼음색" },
  fog:  { name: "안개", beats: "bolt", color: "#b4c2cf", cloud: "안개색" },
  bolt: { name: "번개", beats: "sun",  color: "#c79bff", cloud: "먹구름색" }
};

window.ZONES = [
  { id: "sun",  name: "여름 방파제", weather: "sun",  text: "볕이 따갑고 파도 소리가 크다." },
  { id: "snow", name: "달여울",      weather: "snow", text: "달빛 아래 눈이 그치지 않는다." },
  { id: "fog",  name: "안개섬",      weather: "fog",  text: "한 걸음 앞도 잘 보이지 않는다." },
  { id: "bolt", name: "네온 부두",   weather: "bolt", text: "비 오는 밤, 번개가 그치지 않는다." },
  { id: "deep", name: "심해",        weather: "",     text: "제일 깊은 곳. 누군가 서 있다." }
];

/*
  캐릭터 한 명 = 한 줄.
  sprite : 도트 그림 파일. 없으면 shape 모양의 실루엣으로 나옴
  shape  : short long twin tail braid bob wolf tiger cat wings demon ribbon 중에서 골라 띄어쓰기로 이어 적기
  face   : 실루엣에서 물음표가 뜰 가로 위치. 0 왼쪽, 1 오른쪽, 안 적으면 가운데
  broken : 무너진 도트 그림
  point  : 약점 하나만 정할 때. in 메뉴에 들어가고, line 은 찌를 때마다 차례로 나옴
  order  : 대장용. 약점 셋을 적힌 차례대로 건드려야 열림. line 은 맞았을 때(다음 차례의 귀띔을 넣기), early 는 아직 차례가 아닐 때
  menu / intro / shot / still / breakLine / record / secret : 안 적으면 공통 문구로 나옴
*/
window.CAST = [
  { id: "hajin", name: "하진", zone: "sun", boss: true, sprite: "hajin.png", fine: "hajin_fine.png", broken: "",
    order: [
      { in: "", name: "그늘을 만들어 준다", weak: "그늘", line: "...어. 고맙다. 귀까지 타는 줄 알았네.", early: "" },
      { in: "살펴보기", name: "피어싱", weak: "피어싱", line: "이거? ...누가 골라 준 거야. 누군지는 묻지 마.", early: "뭘 봐. 더워 죽겠는데." },
      { in: "말 걸기", name: "그 녀석 이야기를 꺼낸다", weak: "그 녀석", line: "뭐? 걔, 걔 얘기가 왜 나와!", early: "걔 얘기를 네가 왜 해. 아직 안 친하거든?" } ],
    intro: "뭘 봐?",
    still: ["왜 쳐다봐.", "더워 죽겠는데.", "...아직도 있네."],
    shot: "귀찮게 하지 마. 더워 죽겠는데.",
    breakLine: "...하. 됐어, 졌다고 쳐.",
    weatherLine: { snow: "야, 갑자기 추워졌잖아!", bolt: "깜짝이야. ...안 놀랐거든?" },
    menu: [
      { name: "살펴보기", items: [
        { name: "머리", line: "만지지 마. 세팅한 거야." },
        { name: "피어싱", line: "뭐. 하나 뚫어 줘?" },
        { name: "신발", line: "밟으면 진짜 화낸다." } ]},
      { name: "말 걸기", items: [
        { name: "칭찬한다", line: "됐고, 용건만 말해." },
        { name: "그 녀석 이야기를 꺼낸다", line: "걔 얘기가 왜 나와." },
        { name: "농담한다", line: "하나도 안 웃겨." } ]},
      { name: "건드리기", items: [
        { name: "볼을 찌른다", line: "손 치워라." },
        { name: "목걸이를 당긴다", line: "끊어지면 네가 물어내." } ]},
      { name: "그늘을 만들어 준다", line: "필요 없어." }
    ],
    secret: "여기서 누군가를 기다리고 있다. 누구냐고 물으면 화낸다.",
    record: [["이름", "여름 하, 보배 진"], ["머리", "애쉬블론드에 흰 브릿지"], ["특징", "귀 피어싱"], ["성격", "까칠함"]] },
  { id: "oscar",    name: "오스카",   zone: "sun",  sprite: "oscar.png", fine: "oscar_fine.png", face: .56,
    intro: "아이스크림 먹을래?", secret: "다정다감하다. 아이스크림은 늘 두 개씩 산다.",
    shot: "아이스크림 녹는다!", breakLine: "헤헤, 졌다. 아이스크림은 네가 골라.",
    point: { in: "살펴보기", name: "얼굴", weak: "얼굴", line: ["어, 왜? 뭐 묻었어?", "그, 그렇게 가까이서 보지 마..."] } },
  { id: "lucien",   name: "루시엘",   zone: "sun",  sprite: "lucien.png", fine: "lucien_fine.png", face: .68, foot: .58,
    intro: "안녕~? 인간.", shield: 3, secret: "악마 '녹스'를 사랑한다. 그 후, 천사링이 녹아내렸다.",
    shot: "어머, 천사한테 못 하는 말이 없네~?", breakLine: "졌네요. 녹스한테는 비밀이에요?",
    point: { in: "말 걸기", name: "녹스 이야기를 한다", weak: "녹스", line: ["녹스요? 지금 녹스라고 하셨어요?", "녹스를 어떻게 보셨지?", "녹스는 잘 있나요?"] } },
  { id: "rosetta",  name: "로제타",   zone: "sun",  sprite: "rosetta.png", fine: "rosetta_fine.png", face: .49, foot: .48,
    intro: "...뭐야, 구름?", secret: "불꽃 터지는 소리를 무서워한다. 귀가 너무 밝아서.",
    shot: "...귀찮아.", breakLine: "...됐어. 물총만 내려놔.",
    point: { in: "건드리기", name: "물총으로 불꽃을 끈다", weak: "물총", line: ["앗, 물 싫다 했잖아!!", "야!! 귀까지 다 젖었잖아!"] } },
  { id: "jaehee",   name: "한재희",   zone: "",  sprite: "jaehee.png", fine: "jaehee_fine.png", face: .5,
    intro: "누구?", secret: "한국계 미국인이지만, 꿈은 한국어로 꾼다.",
    point: { in: "건드리기", name: "대뜸 손을 잡는다", weak: "손", line: ["어? 어... 손은 갑자기 왜?", "잠깐만, 이거 언제까지 잡고 있을 거야?"] } },
  { id: "raya",     name: "라야",     zone: "",  sprite: "raya.png", fine: "raya_fine.png", face: .52,
    intro: "거기. 멈춰 봐.", secret: "등 뒤에 칼을 숨기고 있을지도.",
    point: { in: "건드리기", name: "등불을 건드린다", weak: "등불", line: ["...등불에서 손 떼.", "그 손, 치우는 게 좋을 텐데."] } },

  { id: "songi",    name: "백송이",   zone: "snow", boss: true, sprite: "songi.png", fine: "songi_fine.png",
    intro: "쉿. 얘 자고 있어.", secret: "눈토끼마다 이름을 붙여준다.",
    shot: "쉿. 깨잖아.", breakLine: "...얘가 너 마음에 든대.",
    order: [
      { in: "", name: "가만히 있기", weak: "침묵", line: "...조용히 해 줘서 고마워. 봐, 얘 귀 예쁘지?", early: "" },
      { in: "말 걸기", name: "눈토끼를 칭찬한다", weak: "눈토끼", line: "...너, 좀 아네. 만드느라 손은 꽁꽁 얼었지만.", early: "쉿, 목소리 커. 깨잖아." },
      { in: "살펴보기", name: "손", weak: "손", line: "...걱정해 주는 거야? 너도 하나 만들어 줄까?", early: "...손 말고 얘를 봐." } ] },
  { id: "seollang", name: "설랑",     zone: "snow", sprite: "seollang.png", fine: "seollang_fine.png", face: .4, foot: .4,
    intro: "...춥지 않나.", secret: "코코아에는 꼭 강아지 마시멜로를 띄운다.",
    shot: "...시끄럽다.", breakLine: "...졌다. 꼬리는 이제 그만 봐라.",
    point: { in: "살펴보기", name: "꼬리", weak: "꼬리", line: ["보지 마라. 멋대로 움직이는 거다.", "...기분 좋아서 흔드는 거 아니다."] } },
  { id: "blanche",  name: "블랑슈",   zone: "snow", sprite: "blanche.png", fine: "blanche_fine.png", face: 0.5, foot: 0.5,
    intro: "어서 와요. 눈 보러 왔어요?", secret: "스노우볼 속에 진짜 마을이 있다.",
    shot: "눈싸움이라면 자신 있어요!", breakLine: "졌어요. 스노우볼에 구름 하나 넣어 둘게요.",
    point: { in: "살펴보기", name: "스노우볼", weak: "스노우볼", line: ["앗, 흔들면 안 돼요! 안에 사람 있어요.", "방금 손 흔든 거, 봤어요?"] } },
  { id: "yuki",     name: "유키",     zone: "snow", sprite: "yuki.png", fine: "yuki_fine.png", face: .44, foot: .44,
    intro: "떡 드실래요?", secret: "달에서 떨어진 흰 토끼다.",
    shot: "떡이나 드세요!", breakLine: "...당근 있으면, 주셔도 돼요.",
    point: { in: "말 걸기", name: "토끼냐고 묻는다", weak: "토끼", line: ["저, 저는 토끼가 아니에요...!", "귀, 귀는... 장식이에요!"] } },
  { id: "bell",     name: "벨",       zone: "", shape: "short tail" },
  { id: "haku",     name: "하쿠",     zone: "", shape: "short" },

  { id: "dietrich", name: "디트리히", zone: "fog",  boss: true, sprite: "dietrich.png", fine: "dietrich_fine.png", face: 0.46, foot: 0.62,
    intro: "마침 지루하던 참이야.", secret: "잔에 든 건 포도주스다.",
    shot: "시시하네.", breakLine: "하하, 오랜만에 안 지루했어.",
    order: [
      { in: "말 걸기", name: "농담한다", weak: "농담", line: "...풋. 좀 웃기네. 한 잔 줄까? 잔은 하나뿐이지만.", early: "" },
      { in: "살펴보기", name: "잔", weak: "잔", line: "...술 아닌 거 들켰네. 날 지루하다고 한 녀석은 없었는데.", early: "보지 마. 아직 그런 사이 아니잖아." },
      { in: "말 걸기", name: "지루하다고 한다", weak: "지루함", line: "...지금 나보고 지루하다고 했어? 하, 재밌네.", early: "벌써? 난 시작도 안 했는데." } ] },
  { id: "marine",   name: "마린",     zone: "fog",  sprite: "marine.png", fine: "marine_fine.png", face: 0.56, foot: 0.56,
    intro: "이거? 가벼워.", secret: "사실 닻이 엄청 무겁다.",
    shot: "닻 맞을래?", breakLine: "...닻 좀 같이 들어 줄래?",
    point: { in: "살펴보기", name: "반창고", weak: "반창고", line: ["...닻에 부딪힌 거 아니거든.", "아니라니까. 웃지 마."] } },
  { id: "marinef",  name: "비올라",   zone: "",  shape: "bob dress" },
  { id: "haeju",    name: "해주",     zone: "fog",  sprite: "haeju.png", fine: "haeju_fine.png", face: 0.29, foot: 0.36,
    intro: "발소리가 없는 손님이네요.", secret: "눈을 가려도 다 보인다.",
    shot: "그쪽이 아니에요.", breakLine: "길을 잘 찾으시네요. 등불은 필요 없겠어요.",
    point: { in: "살펴보기", name: "안대", weak: "안대", line: ["그렇게 빤히 보시면 부끄러워요.", "...어떻게 알았냐고요? 글쎄요."] } },
  { id: "witch",    name: "헤카테",   zone: "fog",  sprite: "witch.png", fine: "witch_fine.png", face: 0.46, foot: 0.45,
    intro: "...책에 네 얘기가 있어.", secret: "예언서가 아니라 일기장이다.",
    shot: "...그건 책에 없는 말이야.", breakLine: "...오늘 일도 적어 둘게.",
    point: { in: "말 걸기", name: "다음 장을 읽어달라고 한다", weak: "다음 장", line: ["...거긴 아직 안 썼어.", "보, 보지 마. 거긴 진짜 안 돼."] } },

  { id: "leon",     name: "레온",     zone: "bolt", boss: true, sprite: "leon.png", fine: "leon_fine.png", face: 0.45, foot: 0.48,
    intro: "용건만.", secret: "거미 문신은 있는데 진짜 거미는 못 만진다.",
    shot: "꺼져.", breakLine: "...이름은 레온. 두 번 안 말한다.",
    order: [
      { in: "말 걸기", name: "용건만 말한다", weak: "용건", line: "...드물게 말이 통하네. 젠장, 바람에 불이 안 붙어.", early: "" },
      { in: "건드리기", name: "바람을 막아 준다", weak: "바람", line: "...고맙단 말은 안 해. 손등은 쳐다보지 말고.", early: "뭐 하는 거야. 비켜." },
      { in: "살펴보기", name: "거미 문신", weak: "거미", line: "...하. 눈도 좋네. 진짜 거미 얘기는 꺼내지 마.", early: "손은 왜 봐." } ] },
  { id: "hunwi",    name: "정헌위",   zone: "", shape: "short" },
  { id: "luyen",    name: "루옌",     zone: "bolt", sprite: "luyen.png", fine: "luyen_fine.png", face: 0.54, foot: 0.53,
    intro: "안 줘.", secret: "탕후루를 하루에 하나는 꼭 먹는다.",
    shot: "...하나도 안 줄 거야.", breakLine: "...반만 먹어. 반만.",
    point: { in: "살펴보기", name: "탕후루", weak: "탕후루", line: ["...뭘 봐. 안 준다니까.", "하... 한 알만이야."] } },
  { id: "nox",      name: "녹스",     zone: "bolt", sprite: "nox.png", fine: "nox_fine.png", face: 0.52, foot: 0.53,
    intro: "꺼져.", secret: "장미는 루시엘에게 주려던 거다.",
    shot: "죽고 싶냐.", breakLine: "...루시엘한테 안부나 전해.",
    point: { in: "말 걸기", name: "루시엘 이야기를 한다", weak: "루시엘", line: ["...그 이름, 함부로 부르지 마.", "...잘 지내? 걔."] } },
  { id: "planet",   name: "행성군",   zone: "bolt", sprite: "planet.png", fine: "planet_fine.png", face: .5, foot: 0.53,
    intro: "(머리의 고리가 천천히 돈다)", secret: "병 속의 별은 전부 누군가의 소원이었다.",
    shot: "(별을 하나 튕긴다)", breakLine: "(고리에 구름이를 태워 준다)",
    point: { in: "말 걸기", name: "별이 예쁘다고 한다", weak: "별", line: ["(고리가 두 배로 빨리 돈다)", "(병을 살짝 내밀어 보여 준다)"] } },
  { id: "seogyeol", name: "백서결",   zone: "", shape: "short tiger" },

  { id: "bada", name: "바다(남)", zone: "deep", boss: true, after: "badaf", need: 2, rage: 4, sprite: "bada.png", fine: "bada_fine.png", broken: "",
    /* 약점 일곱을 순서대로. w 는 그 차례에 불러야 하는 날씨. need 는 틀려도 안 아프려면 내야 하는 용기, rage 는 이만큼 열리면 틀릴 때 숨이 둘씩 닳음 */
    order: [
      { w: "sun", line: "...눈부셔. 근데 아까부터 목은 왜 봐." },
      { in: "살펴보기", name: "목", weak: "점", line: "...점 있는 건 어떻게 알았어. 얼굴 뜨거워. 식혀 줘.", early: "뭘 봐." },
      { w: "snow", line: "바다에도 눈이 오네. ...너도, 좋은 말 할 줄은 알아?" },
      { in: "말 걸기", name: "칭찬한다", weak: "칭찬", line: "...그런 말 하지 마. 보지 마. 어디든 숨을래.", early: "빈말은 됐어." },
      { w: "fog", line: "숨어도 다 보이네. ...너무 고요한데. 좀 시끄러워도 돼." },
      { w: "bolt", line: "...깜짝 놀랐잖아. 이제 아무 말도 하지 마." },
      { name: "가만히 있기", weak: "침묵", line: "...왜 아무 말도 안 해. 안 가고 있네.", early: "할 말 없으면 가." } ],
    notNow: "...지금은 그거 말고.",
    intro: "...여긴 왜 내려왔어. 어둡고 춥기만 한데.",
    secret: "사실 구름이가 올 때까지 기다렸다.",
    still: ["...", "볼일 없으면 올라가.", "숨 아깝지 않아?"],
    shot: "말 많네.",
    breakLine: "...졌어. 물어봐, 뭐든.",
    weatherLine: { sun: "...눈부셔.", snow: "바다에도 눈이 오네.", fog: "숨어도 다 보여.", bolt: "시끄러워. ...깜짝 놀랐잖아." },
    menu: [
      { name: "살펴보기", items: [
        { name: "머리", line: "뭘 그렇게 봐." },
        { name: "목", weak: "점", line: "...거기 점 있는 거, 어떻게 알았어." },
        { name: "총", line: "만지면 다쳐." } ]},
      { name: "말 걸기", items: [
        { name: "칭찬한다", weak: "칭찬", line: "...그런 말 하지 마. 익숙하지 않아." },
        { name: "농담한다", line: "재미없어." },
        { name: "이름을 묻는다", line: "바다. 됐지?" } ]},
      { name: "건드리기", items: [
        { name: "담배를 뺏는다", weak: "담배", line: "야, 그거 마지막 거야." },
        { name: "넥타이를 당긴다", line: "손 치워." } ]},
      { name: "가만히 있기", weak: "침묵", line: "...왜 아무 말도 안 해. 불안하게." }
    ],
    record: [["머리", "흑발에 푸른 브릿지"], ["눈", "가늘게 뜬 검은 눈"], ["피부", "창백한 편"], ["체형", "탄탄하게 잡힌 몸"], ["특징", "목에 있는 점"], ["성격", "쿨데레"]] },
  { id: "doah", name: "선도아", zone: "", shape: "long dress" },
  { id: "cheongun", name: "한청운", zone: "", shape: "long" },
  { id: "badaf", name: "바다(여)", zone: "deep", sub: true, need: 2, sprite: "badaf.png", fine: "badaf_fine.png", face: 0.55, foot: 0.57,
    intro: "여기까지 왔네? 귀엽다. 놀리면 빨개지려나?", secret: "진주는 처음부터 구름이한테 주려던 거였다.",
    shot: "아쉽다~ 땡.", breakLine: "아, 졌다. 진주는 네 거야. 안쪽에 걔도 있어.",
    order: [
      { in: "말 걸기", name: "맞받아 놀린다", weak: "장난", line: "푸흐, 제법인데? 근데 너, 자꾸 반짝이는 것만 보더라.", early: "" },
      { in: "살펴보기", name: "진주", weak: "진주", line: "눈을 못 떼네. 갖고 싶으면 손부터 줘 봐.", early: "벌써 탐내는 거야? 재미없게." },
      { in: "건드리기", name: "손을 내민다", weak: "손", line: "...진짜 내미네. 손 되게 폭신하다.", early: "어딜 잡으려고~" } ] }
];

/* 게임에 나오는 캐릭터. zone 을 "" 로 비우면 캐릭터 목록에만 남고 게임에서는 빠짐 */
window.PLAY = CAST.filter(c => c.zone);

/* 대사가 아직 없는 캐릭터가 쓰는 공통 메뉴. 약점은 캐릭터마다 다르게 자동으로 정해짐 */
window.COMMON = [
  { name: "살펴보기", items: [{ name: "얼굴" }, { name: "손" }, { name: "옷" }] },
  { name: "말 걸기", items: [{ name: "칭찬한다", key: "칭찬" }, { name: "농담한다", key: "농담" }, { name: "이름을 묻는다", key: "이름" }] },
  { name: "건드리기", items: [{ name: "어깨를 두드린다", key: "어깨" }, { name: "소매를 당긴다", key: "소매" }] },
  { name: "가만히 있기", key: "침묵" }
];

/* 모두 만났을 때 나오는 축하 화면. 글은 여기서 고치면 됩니다 */
const ENDING = { title: '바다 정복자', head: '축하합니다!', text: '구름이가 모두의 마음을 열었다.', got: '새 칭호를 얻었다' };
