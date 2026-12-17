(() => {
"use strict";
const topics = window.HSK_TOPICS || [];
const $ = id => document.getElementById(id);
const state = {topic:0, question:0, done:new Set(), answers:{}, scores:{}, recognition:null, recording:false};
const totalQuestions = topics.reduce((sum,t)=>sum+t.questions.length,0);
const storeKey = "hsk3-speaking-v1";
function loadState(){
  try { const saved=JSON.parse(localStorage.getItem(storeKey)||"{}"); state.done=new Set(saved.done||[]);state.answers=saved.answers||{};state.scores=saved.scores||{}; }
  catch(e){ console.warn("Không thể đọc tiến độ đã lưu",e); }
}
function persist(){
  try { localStorage.setItem(storeKey,JSON.stringify({done:[...state.done],answers:state.answers,scores:state.scores})); }
  catch(e){ toast("Không thể lưu trong trình duyệt này."); }
}
function qKey(){return `${state.topic}:${state.question}`;}
function current(){return topics[state.topic];}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2200);}
function updateProgress(){
 const n=state.done.size, pct=Math.round(n/totalQuestions*100);
 $("statTopics").textContent=topics.length;$("statQuestions").textContent=totalQuestions;$("statDone").textContent=n;$("statPercent").textContent=pct+"%";
 $("progressLabel").textContent=pct+"%";$("progressBar").style.width=pct+"%";$("progressDetail").textContent=`Bạn đã luyện ${n} trên tổng số ${totalQuestions} câu hỏi.`;
}
function renderTopics(){
 const nav=$("topicList"),filter=$("topicSearch").value.trim().toLowerCase();nav.innerHTML="";
 topics.forEach((t,i)=>{
   if(filter&&!t.title.toLowerCase().includes(filter))return;
   const b=document.createElement("button");b.className="topic-item"+(i===state.topic?" active":"");
   const num=document.createElement("span");num.className="topic-num";num.textContent=String(i+1).padStart(2,"0");
   const label=document.createElement("span");label.textContent=t.title;
   b.append(num,label);b.addEventListener("click",()=>{state.topic=i;state.question=0;render();});nav.append(b);
 });
 $("topicCount").textContent=topics.length+" chủ đề";
}
function render(){
 const t=current(),q=t.questions[state.question],k=qKey();
 $("topicBadge").textContent=t.title.toUpperCase();
 $("questionPosition").textContent=`Câu ${state.question+1} / ${t.questions.length}`;
 $("questionText").textContent=q;
 $("questionTranslation").textContent=translateQuestion(q);
 $("vocabChips").innerHTML="";
 t.hint.split("、").forEach(word=>{const s=document.createElement("span");s.className="vocab-chip";s.textContent=word;$("vocabChips").append(s);});
 $("sentenceFrame").textContent=sentenceFrame(state.topic);
 $("sampleChinese").textContent=t.sample;$("sampleVietnamese").textContent=t.vi;
 $("sampleAnswer").classList.add("hidden");$("toggleAnswer").textContent="Hiện đáp án ↓";
 $("pinyinText").classList.add("hidden");$("showPinyin").textContent="拼 Pinyin";
 $("myAnswer").value=state.answers[k]||"";updateCharCount();
 $("savedMessage").textContent="";
 $("markDone").textContent=state.done.has(k)?"✓ Đã đánh dấu luyện":"✓ Đánh dấu đã luyện";
 $("prevQuestion").disabled=state.topic===0&&state.question===0;
 $("bottomPrev").disabled=state.topic===0&&state.question===0;
 const last=state.topic===topics.length-1&&state.question===t.questions.length-1;
 $("nextQuestion").textContent=last?"Luyện lại từ đầu ↺":"Câu tiếp theo →";
 $("bottomNext").textContent=last?"Luyện lại từ đầu ↺":"Câu tiếp theo →";
 $("questionDots").innerHTML="";
 for(let i=0;i<t.questions.length;i++){const d=document.createElement("span");d.className="dot"+(i===state.question?" active":"")+(state.done.has(`${state.topic}:${i}`)?" done":"");$("questionDots").append(d);}
 renderTopics();updateProgress();stopRecognitionIfNeeded();
}
function translateQuestion(q){
 const known={
 "你觉得好的酒店应该有什么服务？":"Bạn nghĩ một khách sạn tốt nên có những dịch vụ gì？",
 "你现在住在哪儿？":"Hiện tại bạn sống ở đâu？","你为什么学习汉语？":"Tại sao bạn học tiếng Trung？",
 "你觉得汉语难不难？":"Bạn thấy tiếng Trung có khó không？","请介绍一下你平时的一天。":"Hãy giới thiệu một ngày bình thường của bạn.",
 "你最难忘的一次旅游是什么时候？":"Chuyến du lịch đáng nhớ nhất của bạn là khi nào？",
 "你最好的朋友是谁？":"Người bạn thân nhất của bạn là ai？","你家住在哪儿？":"Nhà bạn ở đâu？",
 "你以后想做什么工作？":"Sau này bạn muốn làm công việc gì？","你学习汉语多长时间了？":"Bạn học tiếng Trung được bao lâu rồi？"
 };
 return known[q]||"Hãy tự trả lời câu hỏi này bằng khoảng 3–5 câu tiếng Trung.";
}
function sentenceFrame(i){
 const frames=[
 "我觉得……应该有……。另外，……也很重要。",
 "我现在住在……。我家有……。我觉得这里很……，因为……。",
 "我家有……口人。我最喜欢……，因为……。我们经常……。",
 "我觉得……比较方便，因为……。平时我会……。",
 "我喜欢穿……。我觉得……，因为……。",
 "我每天……点起床。然后……。晚上我……。",
 "我学习汉语是因为……。我每天……。我希望以后……。",
 "我最喜欢……，因为天气……。我喜欢……。",
 "我最好的朋友是……。我们经常……。我喜欢他/她，因为……。",
 "我觉得健康很重要，所以我每天……。",
 "我喜欢……，因为……。买东西以前，我会……。",
 "先介绍早上，再介绍中午和晚上，最后说一说自己的感受。",
 "介绍旅游的时间、同伴、地点、活动和感受。",
 "介绍朋友的外貌、性格、共同爱好和喜欢他的原因。",
 "介绍房子的位置、房间、最喜欢的地方和周围环境。",
 "介绍理想工作、原因、需要的能力和自己的计划。",
 "介绍学习时间、学习原因、困难和未来目标。"
 ];
 return frames[i]||frames[0];
}
function move(delta){
 let t=state.topic,q=state.question+delta;
 if(q<0){if(t===0)return;t--;q=topics[t].questions.length-1;}
 else if(q>=topics[t].questions.length){if(t===topics.length-1){t=0;q=0;}else{t++;q=0;}}
 state.topic=t;state.question=q;render();
}
function updateCharCount(){$("charCount").textContent=[...$("myAnswer").value].length+" ký tự";}
function markDone(){state.done.add(qKey());persist();$("markDone").textContent="✓ Đã đánh dấu luyện";updateProgress();toast("Đã ghi nhận câu này!");}
function saveAnswer(){state.answers[qKey()]=$("myAnswer").value;persist();$("savedMessage").textContent="Đã lưu câu trả lời trên thiết bị này.";toast("Đã lưu câu trả lời.");}

function scoreAnswer(){
 try {
  const answerEl=$("myAnswer");
  const raw=answerEl ? answerEl.value.trim() : "";
  if(!raw){toast("Bạn hãy nhập hoặc nói câu trả lời trước nhé.");if(answerEl)answerEl.focus();return;}
  const topic=current()||{};
  const hintText=Array.isArray(topic.hint)?topic.hint.join("、"):(topic.hint||"");
  const hints=hintText.split(/[、，,]/).map(x=>x.trim()).filter(Boolean);
  const compact=raw.replace(/\s/g,"");
  const chineseChars=(compact.match(/[\u3400-\u9fff]/g)||[]).length;
  const sentenceCount=(raw.match(/[。！？!?；;]/g)||[]).length || (raw.match(/[\n]/g)||[]).length+1;
  const matched=hints.filter(word=>word && raw.includes(word));
  const connectors=["因为","所以","但是","而且","另外","然后","如果","虽然","首先","最后","也","还"];
  const used=connectors.filter(word=>raw.includes(word));
  const lengthScore=Math.min(30,Math.round(chineseChars/55*30));
  const sentenceScore=Math.min(20,Math.round(sentenceCount/4*20));
  const vocabScore=hints.length?Math.round(matched.length/Math.min(5,hints.length)*30):15;
  const structureScore=Math.min(20,used.length*5);
  const total=Math.min(100,lengthScore+sentenceScore+vocabScore+structureScore);
  const level=total>=85?"Rất tốt":total>=70?"Khá tốt":total>=50?"Cần luyện thêm":"Hãy thử nói dài hơn";
  const notes=[];
  if(chineseChars<45)notes.push("Hãy phát triển câu trả lời dài hơn, khoảng 3–5 câu.");
  if(sentenceCount<3)notes.push("Thử chia ý thành ít nhất 3 câu rõ ràng.");
  if(hints.length && matched.length<Math.min(3,hints.length))notes.push("Bổ sung thêm từ vựng đúng chủ đề: "+hints.slice(0,4).join("、")+"。");
  if(used.length<2)notes.push("Dùng từ nối như 因为、所以、然后、另外 để câu trả lời mạch lạc hơn.");
  if(!notes.length)notes.push("Câu trả lời có độ dài và cấu trúc khá tốt. Hãy nghe lại và tự kiểm tra phát âm, thanh điệu.");
  $("scoreNumber").textContent=total;
  $("scoreLevel").textContent=level;
  const breakdown=$("scoreBreakdown");
  breakdown.replaceChildren();
  [["Độ dài",lengthScore,30],["Số câu",sentenceScore,20],["Từ vựng chủ đề",vocabScore,30],["Từ nối & mạch lạc",structureScore,20]].forEach(([label,value,max])=>{
   const row=document.createElement("div");row.className="score-row";
   const top=document.createElement("div");top.className="score-row-top";
   const name=document.createElement("span");name.textContent=label;
   const points=document.createElement("b");points.textContent=value+" / "+max;
   const track=document.createElement("div");track.className="score-track";
   const fill=document.createElement("div");fill.className="score-fill";fill.style.width=(value/max*100)+"%";
   top.append(name,points);track.append(fill);row.append(top,track);breakdown.append(row);
  });
  $("scoreFeedback").textContent=notes.join(" ");
  $("scoreResult").classList.remove("hidden");
  state.scores[qKey()]={total,breakdown:{lengthScore,sentenceScore,vocabScore,structureScore}};
  persist();
 } catch(error) {
  console.error("Lỗi chấm điểm HSK:",error);
  toast("Chưa chấm được. Hãy tải lại trang; nếu vẫn lỗi, gửi ảnh màn hình cho mình nhé.");
 }
}
function speak(text){
 if(!("speechSynthesis" in window)){toast("Trình duyệt không hỗ trợ đọc văn bản.");return;}
 window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang="zh-CN";utterance.rate=.82;window.speechSynthesis.speak(utterance);
}
function initSpeech(){
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SpeechRecognition){$("speechSupport").className="support-note warning";$("speechSupport").textContent="Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy dùng Chrome hoặc Edge bản mới và mở website bằng HTTPS. Bạn vẫn có thể nhập câu trả lời bằng bàn phím."; $("micButton").disabled=true;$("micButton").style.opacity=".45";return;}
 state.recognition=new SpeechRecognition();state.recognition.lang="zh-CN";state.recognition.continuous=true;state.recognition.interimResults=true;
 state.recognition.onstart=()=>{state.recording=true;$("micButton").classList.add("recording");$("micTitle").textContent="Đang nghe bạn nói…";$("micHelp").textContent="Nói tiếng Trung rõ ràng, bấm lại để kết thúc.";$("micStatus").textContent="Đang ghi nhận";$("micStatus").style.color="#c93435";};
 state.recognition.onresult=e=>{
  let finalText="",interim="";
  for(let i=e.resultIndex;i<e.results.length;i++){const text=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=text;else interim+=text;}
  const existing=$("myAnswer").value.trim();if(finalText){$("myAnswer").value=(existing?existing+" ":"")+finalText;state.answers[qKey()]=$("myAnswer").value;updateCharCount();}
  $("recognitionResult").classList.remove("hidden");$("recognitionResult").textContent="Nhận diện: "+($("myAnswer").value||interim||"Đang nghe…");
 };
 state.recognition.onerror=e=>{if(e.error!=="no-speech"&&e.error!=="aborted")toast("Lỗi micro: "+e.error+". Hãy kiểm tra quyền truy cập micro.");};
 state.recognition.onend=()=>{state.recording=false;$("micButton").classList.remove("recording");$("micTitle").textContent="Bấm để bắt đầu nói";$("micHelp").textContent="Bạn có thể nói lại hoặc chỉnh sửa phần văn bản bên dưới.";$("micStatus").textContent="Sẵn sàng";$("micStatus").style.color="";};
 $("micButton").addEventListener("click",()=>{
  if(!state.recognition)return;
  if(state.recording){state.recognition.stop();return;}
  try{$("recognitionResult").classList.remove("hidden");$("recognitionResult").textContent="Đang chờ giọng nói…";state.recognition.start();}
  catch(e){toast("Không thể bật micro. Vui lòng thử lại.");}
 });
 $("speechSupport").className="support-note success";$("speechSupport").textContent="Micro được hỗ trợ trên trình duyệt tương thích. Cần cấp quyền micro và sử dụng HTTPS (GitHub Pages đã có HTTPS).";
}
function stopRecognitionIfNeeded(){if(state.recording&&state.recognition){try{state.recognition.stop();}catch(e){}}}
$("prevQuestion").onclick=()=>move(-1);$("bottomPrev").onclick=()=>move(-1);$("nextQuestion").onclick=()=>move(1);$("bottomNext").onclick=()=>move(1);
$("topicSearch").addEventListener("input",renderTopics);
$("toggleAnswer").onclick=()=>{const hidden=$("sampleAnswer").classList.toggle("hidden");$("toggleAnswer").textContent=hidden?"Hiện đáp án ↓":"Ẩn đáp án ↑";};
$("speakQuestion").onclick=()=>speak($("questionText").textContent);
$("speakAnswer").onclick=()=>speak($("sampleChinese").textContent);
$("showPinyin").onclick=()=>{
 const target=$("questionText").textContent;
 if(window.pinyinPro&&typeof window.pinyinPro.pinyin==="function"){
   const hidden=$("pinyinText").classList.toggle("hidden");
   if(!hidden){$("pinyinText").textContent=window.pinyinPro.pinyin(target,{toneType:"symbol",type:"string"});$("showPinyin").textContent="Ẩn Pinyin";}else{$("showPinyin").textContent="拼 Pinyin";}
 }else{toast("Chưa tải được công cụ Pinyin. Hãy kiểm tra kết nối Internet.");}
};
$("copyAnswer").onclick=async()=>{try{await navigator.clipboard.writeText($("sampleChinese").textContent);toast("Đã sao chép đáp án mẫu.");}catch(e){toast("Không thể sao chép. Hãy chọn và sao chép thủ công.");}};
$("myAnswer").addEventListener("input",()=>{state.answers[qKey()]=$("myAnswer").value;updateCharCount();});
$("clearAnswer").onclick=()=>{if(confirm("Bạn có chắc muốn xóa câu trả lời này?")){$("myAnswer").value="";state.answers[qKey()]="";updateCharCount();persist();}};
$("saveAnswer").onclick=saveAnswer;$("markDone").onclick=markDone;$("scoreAnswer").addEventListener("click",scoreAnswer);
$("themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("hsk3-theme",document.body.classList.contains("dark")?"dark":"light");};
if(localStorage.getItem("hsk3-theme")==="dark")document.body.classList.add("dark");
loadState();initSpeech();render();
})();