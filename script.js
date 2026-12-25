const codes = ("aa ab ae af ak am an ar as av ay az ba be bg bi bm bn bo br bs ca ce ch co cr cs cu cv cy da de dv dz ee el en eo es et eu fa ff fi fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz ia id ie ig ii ik io is it iu ja jv ka kg ki kj kk kl km kn ko kr ks ku kv kw ky la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my na nb nd ne ng nl nn no nr nv ny oc oj om or os pa pi pl ps pt qu rm rn ro ru rw sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw ta te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh yi yo za zh zu " +
  "pcm yue fil haw ceb").split(" ");
const names = new Intl.DisplayNames(["en"], {type: "language"});
const list = codes.map(c => [c, names.of(c)]).sort((a, b) => a[1].localeCompare(b[1]));
const $ = id => document.getElementById(id);

for (const id of ["from", "to"])
  for (const [code, name] of list) $(id).add(new Option(name, code));
$("from").value = "en";
$("to").value = "yo";

$("go").onclick = async () => {
  const q = $("text").value.trim();
  if (!q) return $("out").textContent = "Type something to translate.";
  $("go").disabled = true;
  $("out").textContent = "Translating…";
  try {
    const url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(q) +
      "&langpair=" + $("from").value + "|" + $("to").value;
    const data = await (await fetch(url)).json();
    if (Number(data.responseStatus) !== 200) throw new Error(data.responseDetails);
    $("out").textContent = data.responseData.translatedText;
  } catch (e) {
    $("out").textContent = "Could not translate. This language pair may not be supported, the text may be too long, or the daily limit is used up.";
  }
  $("go").disabled = false;
};

$("swap").onclick = () => {
  [$("from").value, $("to").value] = [$("to").value, $("from").value];
};
$("copy").onclick = () => navigator.clipboard.writeText($("out").textContent);
$("listen").onclick = () => {
  const u = new SpeechSynthesisUtterance($("out").textContent);
  u.lang = $("to").value;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
};
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
$("mic").onclick = () => {
  if (!Recognition) return $("out").textContent = "Voice input is not supported in this browser.";
  const r = new Recognition();
  r.lang = $("from").value;
  r.onstart = () => $("mic").textContent = "Listening...";
  r.onresult = e => { $("text").value = e.results[0][0].transcript; $("go").click(); };
  r.onerror = e => $("out").textContent = "Voice error: " + e.error;
  r.onend = () => $("mic").textContent = "Speak";
  r.start();
};