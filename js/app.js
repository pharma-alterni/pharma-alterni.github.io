"use strict";
const $ = (s) => document.querySelector(s);
const CHAR = Object.fromEntries(GAME_DATA.characters.map(c => [c.id, c]));
const MODES = {
  story: "物語モード：助け舟を使いながら読み進めます。",
  study: "学習モード：助け舟なし。知識確認と解説で確かめます。",
  exercise: "演習モード：助け舟あり。判断の正確さで評価します。"
};
const CHAPTER_NUM = ["第一章", "第二章", "第三章", "第四章", "第五章", "第六章", "第七章", "第八章", "第九章", "第十章", "第十一章", "第十二章", "第十三章", "第十四章", "第十五章", "第十六章", "最終章"];
const EP_NUM = ["第一話","第二話","第三話","第四話","第五話"];
/* 灰原の解説の切り出し（学習内容はそのまま、口調だけ付ける） */
const HAIBARA_INTRO = ["いい？", "覚えておいて。", "ここが要点よ。", "博士の資料とも一致するわ。", "最後に確認よ。"];
/* 章ごとの導入と結び（物語の起承転結） */
const CHAPTER_FRAME = [
  { open:"紀元前から中世。人は草木の中に、病を癒やす力と命を奪う毒の両方を見つけた。薬学の物語は、ここから始まる。", close:"経験の積み重ねは本草書に刻まれた。だが、効く理由はまだ誰も知らない。" },
  { open:"1796年、英国。病気になってから治すのではなく、かかる前に防ぐ。予防医学の扉が開いた。", close:"ワクチンは感染症との向き合い方を変えた。防ぐ医療は、公衆衛生の柱になった。" },
  { open:"1804年、ドイツ。植物の中から、効き目の正体である一つの物質が取り出された。", close:"単離された成分は、用量を量れる薬になった。同時に、依存という影も姿を現した。" },
  { open:"1846年。眠っている間に手術が終わる。痛みを制した人類は、消毒で感染にも挑んだ。", close:"麻酔と消毒は外科医療を変えた。安全は、技術と手順の両方で守るものになった。" },
  { open:"1886年、日本。薬の品質に国の基準ができ、薬剤師という専門職の礎が築かれた。", close:"薬局方と分業の考え方は、日本の薬学の土台になった。基準があるから、信頼が育つ。" },
  { open:"1897年、ドイツ。一つの化学反応が、痛みと熱に苦しむ人々の日常を変えていく。", close:"アスピリンから始まった合成と製剤の工夫は、現代のDDSへと受け継がれている。" },
  { open:"1921年、カナダ。死の病だった糖尿病に、膵臓から取り出した物質が光を当てた。", close:"インスリンは治療を変え、単位と標準化の大切さを教えてくれた。" },
  { open:"1928年、ロンドン。偶然の発見が、感染症と戦う人類の切り札になる——その始まりの培養皿が、いま目の前にある。", close:"アオカビの小さな阻止円から始まった物語は、抗菌薬の時代を切り開いた。だが、耐性菌との戦いは今も続いている。" },
  { open:"1935年、ドイツ。染料の研究から生まれた赤い薬が、細菌感染症に立ち向かった。", close:"化学療法の時代が始まった。効く仕組みを知ることが、次の薬を生む。" },
  { open:"1952年、フランス。心の病と炎症に、薬が届く時代が始まった。", close:"受容体という考え方が、薬の設計を科学にした。長期使用の見守りも欠かせない。" },
  { open:"1961年。薬は人を救うはずだった。その信頼が崩れたとき、社会は薬とどう向き合うのかを問われた。", close:"悲劇を繰り返さないための仕組みが、少しずつ形になった。安全は、祈りではなく制度で守るものになった。" },
  { open:"1970年、日本。原因不明の病の集団発生が、薬の安全対策を問い直した。", close:"因果関係を証明する疫学と、被害者救済の仕組みが前に進んだ。" },
  { open:"1973年、東京。約6,000株のカビを探索し続けた先に、心臓と血管を守る薬の種が眠っていた。", close:"コレステロールを下げる薬は、世界の循環器医療を変えた。効く薬ほど、使い分けと見守りが要る。" },
  { open:"1998年。がんの原因を分子のレベルで狙い撃つ時代が、静かに幕を開けようとしていた。", close:"標的を定めて撃つ医療は、耐性と副作用という新しい宿題を残しながらも、確かに前へ進んだ。" },
  { open:"2015年、日本。長寿の国で、薬は暮らしのすぐそばにある。だからこそ、薬剤師の目が要る。", close:"地域で人を支える医療は、一人ひとりの暮らしを見ることから始まる。その中心に、薬剤師がいる。" },
  { open:"2020年。未知のウイルスが世界を止めた。人類は、科学の総力で立ち向かうことになる。", close:"ワクチンと公衆衛生の戦いは、次に備える体制を残した。備えは、平時にこそ作るものだ。" },
  { open:"2026年、東京。計算と遺伝情報が、薬の作り方と使い方を変えようとしている。", close:"時代を巡って得た知恵は、未来の患者を救う力になる。薬学の物語は、ここから先も続いていく。" }
];

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} }
};
let settings = Object.assign({ textSpeed: 28, autoWait: 1600, fontSize: 112 }, store.get("pa_settings", {}));
let progress = Object.assign({ cleared: {}, eps: {} }, store.get("pa_progress", {}));
let mode = store.get("pa_mode", "story");

let G = null; // game state
let typeTimer = null, autoTimer = null, typing = false, fullText = "";

function charImg(id, expr) { return `assets/chars/${id}_${expr || "normal"}.webp?v=11`; }
/* 画像がまだ届いていない人物は、壊れた表示にせずシルエットで出す */
const CHAR_FALLBACK = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">' +
  '<rect width="600" height="800" fill="#2b3240"/>' +
  '<circle cx="300" cy="300" r="120" fill="#454f61"/>' +
  '<path d="M110 800c0-150 85-230 190-230s190 80 190 230z" fill="#454f61"/></svg>');
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img && img.tagName === "IMG" && /assets\/chars\//.test(img.getAttribute("src") || "") && !img.dataset.fallback) {
    img.dataset.fallback = "1";
    img.src = CHAR_FALLBACK;
  }
}, true);
function bgImg(id) { return GAME_DATA.bg[id] ? GAME_DATA.bg[id].file : `assets/bg/${id}.webp`; }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.add("hidden"), 2600);
}
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id));
  stopAuto();
}

/* ============ テキストのページ分け（実測） ============ */
let measureEl = null;
function textFits(text, narration) {
  const body = $("#textBody"), box = $("#textBox");
  if (!body || !box || body.clientHeight === 0) return null; // 測れないときは null
  if (!measureEl) {
    measureEl = document.createElement("p");
    measureEl.className = "text-body";
    measureEl.setAttribute("aria-hidden", "true");
    measureEl.style.cssText = "position:absolute;left:0;top:0;height:auto;visibility:hidden;pointer-events:none;overflow:hidden";
    box.appendChild(measureEl);
  }
  measureEl.classList.toggle("narration", !!narration);
  measureEl.style.width = body.clientWidth + "px";
  measureEl.textContent = text;
  return measureEl.scrollHeight <= body.clientHeight + 1;
}
function splitUnits(text, pattern) {
  return text.match(pattern) || [text];
}
function paginateText(text, narration) {
  if (!text) return [text];
  const fits = (t) => textFits(t, narration);
  const whole = fits(text);
  if (whole === true) return [text];
  if (whole === null) {
    /* 測れない環境では保守的な文字数で、文の切れ目で分ける */
    const limit = window.innerWidth <= 900 ? 44 : 96;
    if (text.length <= limit) return [text];
    const parts = splitUnits(text, /[^。！？\n]+[。！？]+[」』）)]*|[^。！？\n]+/g);
    const out = []; let c = "";
    parts.forEach(p => {
      if (c && (c + p).length > limit) { out.push(c); c = p; } else c += p;
      while (c.length > limit) { out.push(c.slice(0, limit)); c = c.slice(limit); }
    });
    if (c) out.push(c);
    return out;
  }
  const sentences = splitUnits(text, /[^。！？\n]+[。！？]+[」』）)]*|[^。！？\n]+/g);
  const chunks = [];
  let cur = "";
  const flush = () => { if (cur) { chunks.push(cur); cur = ""; } };
  const addUnit = (unit) => {
    if (fits(cur + unit) !== false) { cur += unit; return; }
    if (cur && !/[。！？、，・：；）」』はがをにへとでもやの]$/.test(cur)) {
      /* 単語の途中で切れないよう、助詞や読点の後で早めに改ページできないか探す */
      for (let i = Math.max(1, cur.length - 16); i < cur.length; i++) {
        if (!/[、，・はがをにへとでもやの：；）」』]/.test(cur[i - 1])) continue;
        const head = cur.slice(0, i), tail = cur.slice(i);
        if (fits(head) !== false && fits(tail + unit) !== false) {
          chunks.push(head); cur = tail + unit; return;
        }
      }
    }
    flush();
    if (fits(unit) !== false) { cur = unit; return; }
    /* 1文が収まらない場合は読点などの切れ目で分ける */
    const clauses = splitUnits(unit, /[^、，；：・]+[、，；：・]?/g);
    if (clauses.length > 1) { clauses.forEach(addUnit); return; }
    /* 読点も無い長文は単語の切れ目で分ける */
    if (window.Intl && Intl.Segmenter) {
      const words = [...new Intl.Segmenter("ja", { granularity: "word" }).segment(unit)].map(s => s.segment);
      if (words.length > 1) { words.forEach(addUnit); return; }
    }
    /* それでも収まらない場合は、収まる最大の長さで分ける（助詞・記号の後を優先） */
    let rest = unit;
    while (rest && fits(rest) === false) {
      let lo = 1, hi = rest.length;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (fits(rest.slice(0, mid)) !== false) lo = mid; else hi = mid - 1;
      }
      let cut = lo;
      const tail = rest.slice(Math.max(0, cut - 12), cut);
      const m = tail.match(/.*[、，・はがをにへとでもやの：；）」』]/);
      if (m && m[0].length >= 4) cut = cut - tail.length + m[0].length;
      chunks.push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    cur = rest;
  };
  sentences.forEach(addUnit);
  flush();
  return chunks.length ? chunks : [text];
}
/* 表示後にまだ溢れる場合（画面回転・文字サイズ変更）の安全策として文字を少し縮める */
function fitTextBody() {
  const body = $("#textBody");
  if (!body) return;
  body.style.fontSize = "";
  let scale = 1;
  while (body.scrollHeight > body.clientHeight + 1 && scale > 0.78) {
    scale -= 0.04;
    body.style.fontSize = scale + "em";
  }
}

/* ============ シナリオ構築 ============ */
function buildChapter(ci) {
  const era = GAME_DATA.eras[ci];
  const frame = CHAPTER_FRAME[ci];
  const adv = era.advisors;
  const eraBgs = Object.keys(GAME_DATA.bg).filter(k => GAME_DATA.bg[k].era_id === era.id);
  const steps = [];
  let n = 0;
  const add = (s) => { s.id = "s" + (n++); steps.push(s); return s; };
  /* 長い文章は、テキストボックスの実寸で測って文の切れ目でページ分けする。
     文字数だけの目安では、画面の高さや文字サイズ設定で末尾が見切れるため。 */
  const splitText = (text, speaker) => paginateText(text, !speaker);
  const line = (o) => {
    const chunks = splitText(o.text, o.speaker);
    let first = null;
    chunks.forEach((chunk, i) => {
      const step = Object.assign({}, o, { type: "line", text: chunk });
      if (i > 0) { delete step.card; delete step.delta; }
      const added = add(step);
      if (!first) first = added;
    });
    return first;
  };
  const pair = (a, b, exprA, exprB) => [
    { id: a, expr: exprA || "normal", pos: "left" },
    { id: b, expr: exprB || "normal", pos: "right" }
  ];

  /* プロローグ */
  line({ bg: era.main_bg, chars: [], speaker: null, text: frame.open, card: { kicker: CHAPTER_NUM[ci] + "　" + era.year + " " + era.location, title: era.title, sub: era.subtitle } });
  line({ bg: era.main_bg, chars: [], speaker: null, text: era.opening_lead });
  line({ bg: eraBgs[1] || era.main_bg, chars: pair(adv[0], adv[1], "tense", "normal"), speaker: adv[0], text: CHAR[adv[0]].greeting });
  line({ bg: eraBgs[1] || era.main_bg, chars: pair(adv[0], adv[1], "normal", "tense"), speaker: adv[1], text: era.opening_articles.pharma });
  line({ bg: eraBgs[2] || era.main_bg, chars: pair(adv[2 % adv.length], adv[3 % adv.length], "tense", "normal"), speaker: adv[2 % adv.length], text: era.opening_articles.clinical });
  line({ bg: eraBgs[2] || era.main_bg, chars: pair(adv[2 % adv.length], adv[3 % adv.length], "normal", "tense"), speaker: adv[3 % adv.length], text: era.opening_articles.law });
  line({ bg: era.main_bg, chars: [{ id: "conan", expr: "tense", pos: "center" }], speaker: "conan", text: "手がかりはそろった。あとは、一つひとつの判断を外さないことだ。" });

  era.turns.forEach((turn, ei) => {
    const a1 = adv[ei % adv.length], a2 = adv[(ei + 2) % adv.length];
    const epBg = eraBgs[1 + ei * 2] || era.main_bg;
    const epBg2 = eraBgs[2 + ei * 2] || epBg;
    line({ bg: epBg, chars: [], speaker: null, ep: ei, text: `${EP_NUM[ei]}「${turn.crisis.replace(/^第\d+局\s*/, "")}」`, card: { kicker: CHAPTER_NUM[ci] + "　" + EP_NUM[ei], title: turn.crisis.replace(/^第\d+局\s*/, ""), sub: "科目：" + turn.subjects.join("・") } });
    line({ bg: epBg, chars: pair(a1, a2, "tense", "normal"), speaker: a1, ep: ei, text: (CHAR[a1].quote_tense || "状況は待ってくれない。判断を急ごう。") });
    line({ bg: epBg2, chars: pair(a1, a2, "normal", "tense"), speaker: a2, ep: ei, text: turn.prompt_hint });
    const choice = add({ type: "choice", bg: epBg2, chars: pair(a1, a2, "tense", "tense"), ep: ei, turn, lead: "どうする？" });
    const branches = turn.chips.map((chip, idx) => {
      const good = idx !== turn.bad_chip_idx;
      const first = line({
        bg: good ? (era.bg_map.success[ei % era.bg_map.success.length]) : (era.bg_map.fail[ei % era.bg_map.fail.length]),
        chars: pair(a1, a2, good ? "smile" : "tense", good ? "smile" : "tense"),
        speaker: a1, ep: ei, delta: good ? { eff: 8, safe: 6, trust: 6, health: 6, score: 20 } : { eff: -10, safe: -12, trust: -10, health: -8, score: 0 },
        text: good ? CHAR[a1].quote_smile : CHAR[a1].quote_bad
      });
      line({ bg: good ? (era.bg_map.success[(ei + 1) % era.bg_map.success.length]) : (era.bg_map.ripple[ei % era.bg_map.ripple.length]),
        chars: [{ id: "haibara", expr: good ? "smile" : "tense", pos: "left" }, { id: "conan", expr: good ? "smile" : "tense", pos: "right" }],
        speaker: "haibara", ep: ei, text: HAIBARA_INTRO[ei % HAIBARA_INTRO.length] + turn.exam_point });
      line({ bg: epBg2, chars: [{ id: "haibara", expr: "normal", pos: "left" }, { id: "conan", expr: good ? "smile" : "normal", pos: "right" }],
        speaker: "conan", ep: ei, text: good ? ("よし、ここを押さえようぜ。" + turn.blue_pen) : ("待て、ここが罠だ。" + turn.red_pen) });
      return { first: first.id, last: steps[steps.length - 1].id };
    });
    choice.options = turn.chips.map((chip, idx) => ({ label: chip, good: idx !== turn.bad_chip_idx, next: branches[idx].first, last: branches[idx].last }));
    /* 分岐の合流先は次話の冒頭（後で接続） */
    choice.mergeAfter = steps.length;
  });

  line({ bg: era.bg_map.success[0], chars: [], speaker: null, text: frame.close });
  line({ bg: "bg_020", chars: [{ id: "conan", expr: "smile", pos: "left" }, { id: "haibara", expr: "smile", pos: "right" }], speaker: "conan", text: "この時代の真実はつかめたな。次の時代でも、薬の裏側を見抜いていこうぜ。" });
  add({ type: "end", bg: "bg_020" });

  /* next接続: choiceの各分岐末尾を次のchoice直前ステップへ */
  const byId = Object.fromEntries(steps.map(s => [s.id, s]));
  steps.forEach((s, i) => { if (s.type === "line") s.next = steps[i + 1] ? steps[i + 1].id : null; });
  steps.forEach((s) => {
    if (s.type === "choice") {
      const merge = steps[s.mergeAfter] ? steps[s.mergeAfter].id : null;
      s.options.forEach(o => { if (byId[o.last]) byId[o.last].next = merge; });
      delete s.mergeAfter;
    }
  });
  return { era, steps, byId };
}

/* ============ ゲーム進行 ============ */
function startChapter(ci, epStart) {
  showScreen("screenGame"); /* テキストボックスの実寸を測れる状態にしてから組み立てる */
  const built = buildChapter(ci);
  G = {
    ci, era: built.era, steps: built.steps, byId: built.byId,
    stepId: built.steps[0].id, history: [], log: [],
    gauges: { eff: 60, safe: 60, trust: 60, health: 60 }, score: 0,
    helps: {}, narrowed: {}, startedAt: Date.now(), ep: 0
  };
  if (epStart) {
    const target = built.steps.find(s => s.ep === epStart && s.card);
    if (target) G.stepId = target.id;
  }
  renderStep(true);
  saveAuto();
}
function curStep() { return G.byId[G.stepId]; }

function renderStep(first) {
  const s = curStep();
  if (!s) return;
  if (s.ep !== undefined) G.ep = s.ep;
  $("#gameHeadTitle").textContent = `${CHAPTER_NUM[G.ci]} ${G.era.year} ${G.era.title}`;
  $("#stageBg").style.backgroundImage = `url(${bgImg(s.bg || G.era.main_bg)})`;
  renderTachie(s);
  renderGauges();
  $("#btnHelp").classList.toggle("hidden", mode === "study" || s.type !== "choice");
  $("#choiceLayer").classList.add("hidden");
  if (s.type === "end") { finishChapter(); return; }
  if (s.card && !s._cardShown) {
    s._cardShown = true;
    showChapterCard(s.card, () => renderLine(s));
    return;
  }
  if (s.type === "choice") { renderChoice(s); return; }
  renderLine(s);
}
function renderTachie(s) {
  const map = { left: $("#tachieLeft"), center: $("#tachieCenter"), right: $("#tachieRight") };
  Object.values(map).forEach(el => { el.classList.remove("show", "speaking"); });
  // 話者1人だけを中央に表示する。地の文・選択肢では立ち絵を出さない。
  if (!s.speaker) return;
  const c = (s.chars || []).find(ch => ch.id === s.speaker) || { id: s.speaker, expr: "normal" };
  const el = map.center;
  const img = el.querySelector("img");
  const src = charImg(c.id, c.expr);
  if (img.getAttribute("src") !== src) { delete img.dataset.fallback; img.src = src; }
  img.alt = CHAR[c.id].name;
  el.classList.add("show", "speaking");
}
function renderGauges() {
  [["eff","#gEff","#gEffV"],["safe","#gSafe","#gSafeV"],["trust","#gTrust","#gTrustV"],["health","#gHealth","#gHealthV"]].forEach(([k, bar, val]) => {
    $(bar).style.width = G.gauges[k] + "%"; $(val).textContent = G.gauges[k];
  });
}
function showChapterCard(card, done) {
  $("#chapterCardKicker").textContent = card.kicker;
  $("#chapterCardTitle").textContent = card.title;
  $("#chapterCardSub").textContent = card.sub || "";
  const el = $("#chapterCard"); el.classList.remove("hidden");
  $("#screenGame").classList.add("card-open");
  const close = () => { el.classList.add("hidden"); $("#screenGame").classList.remove("card-open"); el.removeEventListener("click", close); done(); };
  el.addEventListener("click", close);
  setTimeout(() => { if (!el.classList.contains("hidden")) close(); }, 2600);
}
function renderLine(s) {
  $("#screenGame").classList.remove("choice-open");
  const plate = $("#namePlate");
  if (s.speaker) { plate.textContent = CHAR[s.speaker].name; plate.classList.remove("hidden"); }
  else plate.classList.add("hidden");
  const body = $("#textBody");
  body.classList.toggle("narration", !s.speaker);
  fullText = s.text;
  body.textContent = s.text;
  fitTextBody();
  typeText(s.text);
  if (!s._logged) {
    s._logged = true;
    G.log.push({ speaker: s.speaker, text: s.text });
  }
  markRead(s);
}
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");
function typeText(text) {
  clearInterval(typeTimer); typing = true;
  if (REDUCED_MOTION.matches) { fullText = text; finishTyping(); return; }
  const body = $("#textBody"); body.textContent = "";
  $("#nextMark").style.opacity = "0";
  let i = 0;
  const speed = Math.max(4, 60 - settings.textSpeed);
  typeTimer = setInterval(() => {
    i += 1; body.textContent = text.slice(0, i);
    if (i >= text.length) finishTyping();
  }, speed);
  if (settings.textSpeed >= 58) { body.textContent = text; finishTyping(); }
}
function finishTyping() {
  clearInterval(typeTimer); typing = false;
  $("#textBody").textContent = fullText;
  $("#nextMark").style.opacity = "1";
  if (G && G.auto) { clearTimeout(autoTimer); autoTimer = setTimeout(advance, settings.autoWait); }
}
function advance() {
  const s = curStep(); if (!s || s.type !== "line") return;
  if (typing) { finishTyping(); return; }
  if (!s.next) return;
  G.history.push(G.stepId);
  G.stepId = s.next;
  const ns = curStep();
  if (ns && ns.delta && !ns._deltaApplied) {
    ns._deltaApplied = true;
    ["eff","safe","trust","health"].forEach(k => { G.gauges[k] = Math.max(0, Math.min(100, G.gauges[k] + (ns.delta[k] || 0))); });
    G.score += ns.delta.score || 0;
  }
  renderStep();
  saveAuto();
}
function prevPage() {
  if (!G || !G.history.length) { toast("これ以上戻れません"); return; }
  stopAuto();
  G.stepId = G.history.pop();
  const s = curStep();
  if (s) s._cardShown = true;
  renderStep();
}
function renderChoice(s) {
  const plate = $("#namePlate"); plate.classList.add("hidden");
  $("#screenGame").classList.add("choice-open");
  fullText = s.turn.prompt_hint; typing = false;
  $("#choiceLead").innerHTML =
    `<span class="choice-crisis">${esc(s.turn.crisis.replace(/^第\d+局\s*/, ""))}</span>` +
    `<span class="choice-ask">どうする？</span>`;
  if (!s._shuffled) { /* 不正解の位置が固定されないよう一度だけ並び替える */
    for (let i = s.options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [s.options[i], s.options[j]] = [s.options[j], s.options[i]];
    }
    s._shuffled = true;
  }
  const list = $("#choiceList"); list.innerHTML = "";
  s.options.forEach((o, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "choice-btn"; b.textContent = o.label;
    b.style.setProperty("--i", i);
    if (G.narrowed[s.id] && !o.good) b.disabled = true;
    b.addEventListener("click", () => chooseOption(s, o));
    list.appendChild(b);
  });
  $("#choiceLayer").classList.remove("hidden");
  $("#btnHelp").classList.toggle("hidden", mode === "study");
  markRead(s);
}
function chooseOption(s, o) {
  stopAuto();
  G.log.push({ speaker: null, text: "選択：" + o.label });
  G.history.push(G.stepId);
  G.stepId = o.next;
  const ns = curStep();
  if (ns && ns.delta && !ns._deltaApplied) {
    ns._deltaApplied = true;
    ["eff","safe","trust","health"].forEach(k => { G.gauges[k] = Math.max(0, Math.min(100, G.gauges[k] + (ns.delta[k] || 0))); });
    G.score += ns.delta.score || 0;
  }
  progress.eps[G.ci + "-" + s.ep] = o.good ? "good" : "bad";
  store.set("pa_progress", progress);
  renderStep();
  saveAuto();
}
function finishChapter() {
  stopAuto();
  progress.cleared[G.ci] = true;
  store.set("pa_progress", progress);
  const rank = G.score >= 100 ? "S" : G.score >= 80 ? "A" : G.score >= 60 ? "B" : G.score >= 40 ? "C" : "D";
  $("#resultBg").style.backgroundImage = `url(${bgImg("bg_020")})`;
  $("#resultKicker").textContent = CHAPTER_NUM[G.ci] + " クリア";
  $("#resultTitle").textContent = G.era.title;
  $("#resultRank").textContent = rank;
  $("#resultText").textContent = CHAPTER_FRAME[G.ci].close;
  $("#resultStats").innerHTML =
    `<span class="stat-chip">判断スコア <b>${G.score} / 100</b></span>` +
    `<span class="stat-chip">有効性 <b>${G.gauges.eff}</b></span>` +
    `<span class="stat-chip">安全性 <b>${G.gauges.safe}</b></span>` +
    `<span class="stat-chip">信頼 <b>${G.gauges.trust}</b></span>` +
    `<span class="stat-chip">公衆衛生 <b>${G.gauges.health}</b></span>`;
  $("#btnNextChapter").classList.toggle("hidden", G.ci >= 7);
  showScreen("screenResult");
}
function markRead(s) {
  const read = store.get("pa_read", {});
  read[G.ci + ":" + s.id] = 1;
  store.set("pa_read", read);
}
function isRead(s) { return !!store.get("pa_read", {})[G.ci + ":" + s.id]; }

/* ============ 助け舟 ============ */
function openHelp() {
  const s = curStep(); if (!s || s.type !== "choice") return;
  const used = G.helps[s.id] || {};
  openModal("助け舟", `
    <div class="help-grid">
      <button type="button" class="help-card" data-help="hotline" ${used.hotline ? "disabled" : ""}>
        <span class="help-seal" aria-hidden="true">電</span>
        <h4>参謀ホットライン</h4><p>この時代の参謀に電話して、助言を聞く。${used.hotline ? '<br><span class="help-used">使用済み</span>' : ""}</p></button>
      <button type="button" class="help-card" data-help="narrow" ${used.narrow ? "disabled" : ""}>
        <span class="help-seal" aria-hidden="true">絞</span>
        <h4>選択肢の絞り込み</h4><p>誤った選択肢を1つ消す。${used.narrow ? '<br><span class="help-used">使用済み</span>' : ""}</p></button>
      <button type="button" class="help-card" data-help="audience" ${used.audience ? "disabled" : ""}>
        <span class="help-seal" aria-hidden="true">世</span>
        <h4>学会・世論動向照会</h4><p>専門家と世論がどの選択を支持するかを見る。${used.audience ? '<br><span class="help-used">使用済み</span>' : ""}</p></button>
      <button type="button" class="help-card" data-help="trump" ${used.trump ? "disabled" : ""}>
        <span class="help-seal" aria-hidden="true">眠</span>
        <h4>眠りの小五郎</h4><p>切り札の推理で、核心を突く。${used.trump ? '<br><span class="help-used">使用済み</span>' : ""}</p></button>
    </div>`);
  document.querySelectorAll("[data-help]").forEach(b => b.addEventListener("click", () => useHelp(b.dataset.help)));
}
function useHelp(kind) {
  const s = curStep(); if (!s || s.type !== "choice") return;
  G.helps[s.id] = G.helps[s.id] || {};
  G.helps[s.id][kind] = true;
  if (kind === "narrow") {
    G.narrowed[s.id] = true; closeModal(); renderChoice(s); toast("誤った選択肢を1つ消しました"); return;
  }
  if (kind === "audience") {
    const aud = s.turn.audience;
    openModal("学会・世論動向照会", s.options.map((o, i) => `
      <div class="audience-row"><p>${esc(o.label)}</p>
      <div class="audience-bar"><div class="track"><div class="fill" style="width:${aud[i]}%"></div></div><b>${aud[i]}%</b></div></div>`).join(""));
    return;
  }
  if (kind === "trump") {
    closeModal();
    $("#trumpImgKogoro").src = charImg("kogoro", "tense");
    $("#trumpImgConan").src = charImg("conan", "tense");
    $("#trumpHint").textContent = s.turn.trump_hint;
    $("#trumpLayer").classList.remove("hidden");
    return;
  }
  if (kind === "hotline") {
    const adv = G.era.advisors;
    openModal("参謀ホットライン", adv.map(id => `
      <button type="button" class="advisor-row" data-adv="${id}">
        <img src="${charImg(id, "normal")}" alt="${esc(CHAR[id].name)}">
        <span><h4>${esc(CHAR[id].name)}</h4><p>${esc(CHAR[id].role)}</p></span>
      </button>`).join(""));
    document.querySelectorAll("[data-adv]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.adv;
      const hints = (G.era.advisor_hints && G.era.advisor_hints[id]) || [];
      const hint = hints[Math.min(s.ep, hints.length - 1)] || CHAR[id].greeting;
      openModal(CHAR[id].name, `
        <div class="advisor-row" style="cursor:default">
          <img src="${charImg(id, "tense")}" alt="${esc(CHAR[id].name)}">
          <span><h4>${esc(CHAR[id].name)}</h4><p>${esc(hint)}</p></span>
        </div>`);
      G.log.push({ speaker: id, text: hint });
    }));
  }
}

/* ============ モーダル・セーブ ============ */
function openModal(title, html) {
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = html;
  $("#modalBody").scrollTop = 0;
  $("#modal").classList.remove("hidden");
  $("#modalClose").focus({ preventScroll: true });
}
function closeModal() { $("#modal").classList.add("hidden"); }
function snapshot() {
  return { ci: G.ci, stepId: G.stepId, gauges: G.gauges, score: G.score, helps: G.helps, narrowed: G.narrowed, log: G.log, history: G.history, mode, at: Date.now() };
}
function saveAuto() { if (G) store.set("pa_auto", snapshot()); }
function restore(snap) {
  mode = snap.mode || mode; syncModeUI();
  showScreen("screenGame"); /* 実寸を測れる状態にしてから組み立てる */
  const built = buildChapter(snap.ci);
  G = { ci: snap.ci, era: built.era, steps: built.steps, byId: built.byId, stepId: snap.stepId,
    history: snap.history || [], log: snap.log || [], gauges: snap.gauges, score: snap.score,
    helps: snap.helps || {}, narrowed: snap.narrowed || {}, startedAt: Date.now(), ep: 0 };
  /* 通過済みステップの二重加算を防ぐ */
  G.steps.forEach(st => { if (G.history.includes(st.id)) { st._logged = true; st._cardShown = true; } });
  const cur = curStep(); if (cur) { cur._cardShown = true; }
  showScreen("screenGame");
  renderStep();
}
function slotLabel(snap, i) {
  if (!snap) return `スロット ${i + 1}<small>空き</small>`;
  const era = GAME_DATA.eras[snap.ci];
  const d = new Date(snap.at);
  return `<span>スロット ${i + 1}　${CHAPTER_NUM[snap.ci]} ${esc(era.year)}</span><small>${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}　スコア ${snap.score}</small>`;
}
function openSaveLoad(kind) {
  const slots = store.get("pa_slots", [null, null, null, null, null, null]);
  openModal(kind === "save" ? "セーブ" : "ロード",
    slots.map((s, i) => `<button type="button" class="slot-btn" data-slot="${i}">${slotLabel(s, i)}</button>`).join(""));
  document.querySelectorAll("[data-slot]").forEach(b => b.addEventListener("click", () => {
    const i = Number(b.dataset.slot);
    if (kind === "save") {
      if (!G) { toast("ゲーム中のみセーブできます"); return; }
      slots[i] = snapshot(); store.set("pa_slots", slots);
      closeModal(); toast("セーブしました");
    } else {
      if (!slots[i]) { toast("空きスロットです"); return; }
      closeModal(); restore(slots[i]); toast("ロードしました");
    }
  }));
}
function openGameMenu() {
  openModal("メニュー", `
    <div class="game-menu-list">
      <button type="button" class="menu-btn" data-gm="materials"><span class="menu-label">博士の資料</span><span class="menu-en">ARCHIVE</span></button>
      <button type="button" class="menu-btn" data-gm="log"><span class="menu-label">ログ</span><span class="menu-en">LOG</span></button>
      <button type="button" class="menu-btn" data-gm="auto"><span class="menu-label">オート${G && G.auto ? "（再生中）" : ""}</span><span class="menu-en">AUTO</span></button>
      <button type="button" class="menu-btn" data-gm="skip"><span class="menu-label">スキップ</span><span class="menu-en">SKIP</span></button>
      <button type="button" class="menu-btn" data-gm="save"><span class="menu-label">セーブ</span><span class="menu-en">SAVE</span></button>
      <button type="button" class="menu-btn" data-gm="load"><span class="menu-label">ロード</span><span class="menu-en">LOAD</span></button>
      <button type="button" class="menu-btn" data-gm="settings"><span class="menu-label">設定</span><span class="menu-en">SETTINGS</span></button>
    </div>`);
  document.querySelectorAll("[data-gm]").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.gm;
    if (k === "materials") openMaterials();
    else if (k === "log") openLog();
    else if (k === "auto") { closeModal(); toggleAuto(); }
    else if (k === "skip") { closeModal(); skipRead(); }
    else if (k === "save") openSaveLoad("save");
    else if (k === "load") openSaveLoad("load");
    else if (k === "settings") openSettings();
  }));
}
function openMaterials() {
  const ci = G ? G.ci : 0;
  const era = GAME_DATA.eras[ci];
  const hints = (era.advisor_hints && era.advisor_hints.agasa) || [];
  openModal(`博士の資料　${CHAPTER_NUM[ci]}`, `
    <div class="material-head">
      <img class="cast-face" src="${charImg("agasa", "normal")}" alt="阿笠博士">
      <div><h3>${esc(era.year)} ${esc(era.location)}</h3>
      <p class="cast-role">${esc(era.title)}</p>
      <p class="cast-bio">${esc(era.opening_exam_note)}</p>
      <p class="agasa-note"><b>赤ペン</b>　${esc(era.opening_red)}</p>
      <p class="agasa-note"><b>青ペン</b>　${esc(era.opening_blue)}</p></div>
    </div>
    ${era.turns.map(t => `<div class="material-item"><h4>${esc(t.crisis)}</h4>
      <p class="cast-org">${esc(t.subjects.join("・"))}</p>
      <p class="cast-bio">${esc(t.exam_point)}</p>
      <p class="agasa-note"><b>赤ペン</b>　${esc(t.red_pen)}</p>
      <p class="agasa-note"><b>青ペン</b>　${esc(t.blue_pen)}</p></div>`).join("")}
    ${hints.map(h => `<p class="agasa-note"><b>博士の助言</b>　${esc(h)}</p>`).join("")}`);
}
function openLog() {
  if (!G || !G.log.length) { openModal("ログ", "<p>まだ記録がありません。</p>"); return; }
  openModal("ログ", G.log.map(l => l.speaker
    ? `<div class="log-line"><span class="log-name">${esc(CHAR[l.speaker].name)}</span><span class="log-text">${esc(l.text)}</span></div>`
    : `<div class="log-line log-narr">${esc(l.text)}</div>`).join(""));
  const body = $("#modalBody"); body.scrollTop = body.scrollHeight;
}
function openSettings() {
  openModal("設定", `
    <div class="setting-row"><div class="setting-text"><label for="setSpeed">文字の速さ</label><small>文章が表示される速さ</small></div>
      <div class="setting-control"><input type="range" id="setSpeed" min="4" max="58" value="${settings.textSpeed}"><span class="setting-value" id="valSpeed"></span></div></div>
    <div class="setting-row"><div class="setting-text"><label for="setAuto">オートの待ち時間</label><small>オート再生で次の文章へ進むまで</small></div>
      <div class="setting-control"><input type="range" id="setAuto" min="600" max="4000" step="200" value="${settings.autoWait}"><span class="setting-value" id="valAuto"></span></div></div>
    <div class="setting-row"><div class="setting-text"><label for="setFont">文字の大きさ</label><small>会話文の文字サイズ</small></div>
      <div class="setting-control"><input type="range" id="setFont" min="92" max="140" step="4" value="${settings.fontSize}"><span class="setting-value" id="valFont"></span></div></div>
    <div class="setting-row"><div class="setting-text"><label>進行記録を消す</label><small>クリアした章と話の記録を初期化する</small></div>
      <button type="button" class="head-btn" id="setReset">初期化</button></div>`);
  const syncVals = () => {
    $("#valSpeed").textContent = settings.textSpeed >= 58 ? "一瞬" : settings.textSpeed;
    $("#valAuto").textContent = (settings.autoWait / 1000).toFixed(1) + "秒";
    $("#valFont").textContent = settings.fontSize + "%";
  };
  syncVals();
  $("#setSpeed").addEventListener("input", e => { settings.textSpeed = Number(e.target.value); saveSettings(); syncVals(); });
  $("#setAuto").addEventListener("input", e => { settings.autoWait = Number(e.target.value); saveSettings(); syncVals(); });
  $("#setFont").addEventListener("input", e => { settings.fontSize = Number(e.target.value); saveSettings(); applyFont(); syncVals(); });
  $("#setReset").addEventListener("click", () => {
    progress = { cleared: {}, eps: {} }; store.set("pa_progress", progress);
    store.set("pa_read", {}); toast("進行記録を初期化しました"); buildChapters();
  });
}
function saveSettings() { store.set("pa_settings", settings); }
function applyFont() {
  document.documentElement.style.setProperty("--font-scale", settings.fontSize / 100);
  fitTextBody();
}

/* ============ 章選択・登場人物 ============ */
function buildChapters() {
  const cleared = Object.keys(progress.cleared).length;
  $("#chapterProgress").textContent = `クリアした章 ${cleared}`;
  $("#chapterGrid").innerHTML = GAME_DATA.eras.map((era, ci) => `
    <div class="chapter-item" data-chapter="${ci}" role="button" tabindex="0" style="--i:${ci}">
      <div class="thumb" style="background-image:url(${bgImg(era.main_bg)})">
        <span class="era"><small>${CHAPTER_NUM[ci]}</small>${esc(era.year)} ${esc(era.location)}</span>
        ${progress.cleared[ci] ? '<span class="clear">クリア</span>' : ""}
      </div>
      <div class="body">
        <h3>${esc(era.title)}</h3>
        <p>${esc(era.subtitle)}</p>
        <div class="eps">${era.turns.map((t, ei) => `<button type="button" class="ep-chip ${progress.eps[ci + "-" + ei] ? "done" : ""}" data-ep="${ci}:${ei}">${EP_NUM[ei]}</button>`).join("")}</div>
      </div>
    </div>`).join("");
  document.querySelectorAll(".chapter-grid .chapter-item").forEach(card => {
    card.addEventListener("click", e => {
      if (e.target.closest(".ep-chip")) return;
      startChapter(Number(card.dataset.chapter), 0);
    });
  });
  document.querySelectorAll(".ep-chip").forEach(chip => chip.addEventListener("click", () => {
    const [ci, ei] = chip.dataset.ep.split(":").map(Number);
    startChapter(ci, ei);
  }));
}
function buildCast() {
  $("#castCount").textContent = `全${GAME_DATA.characters.length}名`;
  $("#castGrid").innerHTML = GAME_DATA.characters.map((c, i) => `
    <div class="cast-card" style="--i:${Math.min(i, 14)}">
      <span class="cast-no">No.${String(i + 1).padStart(2, "0")}</span>
      <img class="cast-face" src="${charImg(c.id, "normal")}" alt="${esc(c.name)}" loading="lazy">
      <div>
        <h3>${esc(c.name)}</h3>
        <p class="cast-org">${esc(c.org)}</p>
        <p class="cast-role">${esc(c.role)}</p>
        <p class="cast-bio">${esc(c.bio)}</p>
        <p class="cast-spec">専門：${esc(c.specialty)}</p>
      </div>
    </div>`).join("");
}
/* 博士の資料：阿笠博士の紹介と、章ごとの資料・参謀の助言 */
function buildAgasa() {
  const a = CHAR.agasa;
  const hero = `
    <div class="cast-card agasa-hero" style="--i:0">
      <img class="cast-face" src="${charImg("agasa", "normal")}" alt="${esc(a.name)}">
      <div>
        <h3>${esc(a.name)}</h3>
        <p class="cast-org">${esc(a.org)}</p>
        <p class="cast-role">${esc(a.role)}</p>
        <p class="cast-bio">${esc(a.bio)}</p>
        <p class="agasa-note">「${esc(a.greeting)}」</p>
        <p class="cast-spec">専門：${esc(a.specialty)}</p>
      </div>
    </div>`;
  const cards = GAME_DATA.eras.map((era, ci) => {
    const hints = (era.advisor_hints && era.advisor_hints.agasa) || [];
    return `
    <div class="cast-card" style="--i:${Math.min(ci + 1, 14)}">
      <div>
        <h3>${CHAPTER_NUM[ci]}　${esc(era.year)} ${esc(era.location)}</h3>
        <p class="cast-role">${esc(era.title)}</p>
        <p class="cast-bio">${esc(era.opening_exam_note)}</p>
        <p class="agasa-note"><b>赤ペン</b>　${esc(era.opening_red)}</p>
        <p class="agasa-note"><b>青ペン</b>　${esc(era.opening_blue)}</p>
        ${era.turns.map(t => `<p class="agasa-note"><b>${esc(t.crisis)}</b>（${esc(t.subjects.join("・"))}）<br>${esc(t.exam_point)}<br><b>赤ペン</b>　${esc(t.red_pen)}<br><b>青ペン</b>　${esc(t.blue_pen)}</p>`).join("")}
        ${hints.map(h => `<p class="agasa-note"><b>博士の助言</b>　${esc(h)}</p>`).join("")}
      </div>
    </div>`;
  }).join("");
  $("#agasaGrid").innerHTML = hero + cards;
}
function setCastTab(agasa) {
  $("#tabCast").classList.toggle("on", !agasa);
  $("#tabAgasa").classList.toggle("on", agasa);
  $("#tabCast").setAttribute("aria-selected", String(!agasa));
  $("#tabAgasa").setAttribute("aria-selected", String(agasa));
  $("#castGrid").classList.toggle("hidden", agasa);
  $("#agasaGrid").classList.toggle("hidden", !agasa);
}

/* ============ オート・スキップ ============ */
function stopAuto() {
  clearTimeout(autoTimer);
  if (G) G.auto = false;
  const b = $("#btnAuto"); if (b) b.classList.remove("on");
}
function toggleAuto() {
  if (!G) return;
  G.auto = !G.auto;
  $("#btnAuto").classList.toggle("on", G.auto);
  if (G.auto && !typing && curStep() && curStep().type === "line") {
    autoTimer = setTimeout(advance, settings.autoWait);
  }
}
function skipRead() {
  if (!G) return;
  let guard = 0;
  while (guard++ < 300) {
    const s = curStep();
    if (!s || s.type !== "line" || !isRead(s) || !s.next) break;
    G.history.push(G.stepId);
    G.stepId = s.next;
    const ns = curStep();
    if (ns && ns.delta && !ns._deltaApplied) {
      ns._deltaApplied = true;
      ["eff","safe","trust","health"].forEach(k => { G.gauges[k] = Math.max(0, Math.min(100, G.gauges[k] + (ns.delta[k] || 0))); });
      G.score += ns.delta.score || 0;
    }
    if (ns) ns._cardShown = true;
  }
  renderStep();
  toast("既読をスキップしました");
}

/* ============ 初期化・イベント ============ */
function syncModeUI() {
  document.querySelectorAll(".mode-btn").forEach(b => b.classList.toggle("on", b.dataset.mode === mode));
  $("#modeDesc").textContent = MODES[mode];
}
function init() {
  applyFont(); syncModeUI(); buildChapters(); buildCast(); buildAgasa();
  $("#tabCast").addEventListener("click", () => setCastTab(false));
  $("#tabAgasa").addEventListener("click", () => setCastTab(true));
  document.querySelectorAll(".mode-btn").forEach(b => b.addEventListener("click", () => {
    mode = b.dataset.mode; store.set("pa_mode", mode); syncModeUI();
  }));
  $("#btnNewGame").addEventListener("click", () => startChapter(0, 0));
  $("#btnContinue").addEventListener("click", () => {
    const auto = store.get("pa_auto", null);
    if (auto) restore(auto); else toast("続きの記録がありません");
  });
  $("#btnChapters").addEventListener("click", () => { buildChapters(); showScreen("screenChapters"); });
  $("#btnCast").addEventListener("click", () => showScreen("screenCast"));
  $("#btnMaterials").addEventListener("click", openMaterials);
  $("#btnSettings").addEventListener("click", openSettings);
  document.querySelectorAll("[data-back]").forEach(b => b.addEventListener("click", () => showScreen("screenTitle")));
  $("#textBox").addEventListener("click", advance);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (!$("#trumpLayer").classList.contains("hidden")) { $("#trumpLayer").classList.add("hidden"); return; }
      if (!$("#modal").classList.contains("hidden")) { closeModal(); return; }
    }
    if (!$("#screenGame").classList.contains("active")) return;
    if (!$("#modal").classList.contains("hidden") || !$("#trumpLayer").classList.contains("hidden")) return;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); advance(); }
    if (e.key === "ArrowLeft") prevPage();
  });
  $("#btnPrevPage").addEventListener("click", prevPage);
  $("#btnChapterList").addEventListener("click", () => { buildChapters(); showScreen("screenChapters"); });
  $("#btnGameMenu").addEventListener("click", openGameMenu);
  $("#btnLog").addEventListener("click", openLog);
  $("#btnAuto").addEventListener("click", toggleAuto);
  $("#btnSkip").addEventListener("click", skipRead);
  $("#btnSave").addEventListener("click", () => openSaveLoad("save"));
  $("#btnLoad").addEventListener("click", () => openSaveLoad("load"));
  $("#btnHelp").addEventListener("click", openHelp);
  $("#modalClose").addEventListener("click", closeModal);
  $("#modal").addEventListener("click", e => { if (e.target.id === "modal") closeModal(); });
  $("#trumpClose").addEventListener("click", () => $("#trumpLayer").classList.add("hidden"));
  $("#btnNextChapter").addEventListener("click", () => startChapter(Math.min(7, G.ci + 1), 0));
  $("#btnResultChapters").addEventListener("click", () => { buildChapters(); showScreen("screenChapters"); });
  $("#btnResultTitle").addEventListener("click", () => showScreen("screenTitle"));
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitTextBody, 120);
  });
}
document.addEventListener("DOMContentLoaded", init);
