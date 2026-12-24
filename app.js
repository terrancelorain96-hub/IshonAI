const $=s=>document.querySelector(s);
const messagesEl=$("#messages"), welcome=$("#welcome"), input=$("#messageInput"), form=$("#chatForm"), sendBtn=$("#sendBtn");
let history=[];
const escapeText=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function addMessage(role,content){
  const row=document.createElement("div");row.className=`message ${role}`;
  row.innerHTML=`<div class="avatar">${role==="assistant"?"✦":"Y"}</div><div class="bubble">${escapeText(content)}</div>`;
  messagesEl.appendChild(row);messagesEl.scrollIntoView({block:"end",behavior:"smooth"});return row;
}
function startChat(){welcome.classList.add("hidden");}
async function checkHealth(){
  try{const r=await fetch("/api/health");const d=await r.json();const el=$("#connection");el.classList.toggle("ok",d.configured);el.querySelector("span").textContent=d.configured?"AI connected":"AI setup required";}
  catch{$("#connection").querySelector("span").textContent="Server connection unavailable";}
}
async function send(text){
  text=text.trim();if(!text||sendBtn.disabled)return;
  startChat();history.push({role:"user",content:text});addMessage("user",text);input.value="";input.style.height="auto";sendBtn.disabled=true;
  const pending=addMessage("assistant","Thinking…");pending.querySelector(".bubble").classList.add("typing");
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history})});
    const data=await response.json();pending.remove();
    if(!response.ok)throw new Error(data.error||"Unable to get a response.");
    history.push({role:"assistant",content:data.answer});addMessage("assistant",data.answer);
  }catch(err){pending.remove();addMessage("assistant","⚠ "+err.message).querySelector(".bubble").classList.add("error");}
  finally{sendBtn.disabled=false;input.focus();}
}
form.addEventListener("submit",e=>{e.preventDefault();send(input.value);});
input.addEventListener("input",()=>{input.style.height="auto";input.style.height=Math.min(input.scrollHeight,160)+"px";});
input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>send(b.dataset.prompt)));
$("#newChat").addEventListener("click",()=>{history=[];messagesEl.innerHTML="";welcome.classList.remove("hidden");$("#sidebar").classList.remove("open");});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#exportBtn").addEventListener("click",()=>{
  const text=history.map(m=>(m.role==="user"?"You":"ISHON AI")+":\n"+m.content).join("\n\n");
  if(!text){alert("There is no conversation to export yet.");return;}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/plain"}));a.download="ishon-ai-chat.txt";a.click();URL.revokeObjectURL(a.href);
});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
checkHealth();
const creativeView=$("#creativeView"), chatArea=$("#chatArea");
function showCreative(){
  creativeView.classList.remove("hidden");chatArea.classList.add("hidden");welcome.classList.add("hidden");
  $("#sidebar").classList.remove("open");
}
document.querySelectorAll('[data-view="creative"]').forEach(b=>b.addEventListener("click",showCreative));
$("#newChat").addEventListener("click",()=>{creativeView.classList.add("hidden");chatArea.classList.remove("hidden");});
function buildVideoPrompt(){
  const idea=$("#videoIdea").value.trim();
  if(!idea){alert("Describe the video or movie you want to create first.");$("#videoIdea").focus();return;}
  const prompt=`Create a ${$("#videoDuration").value} ${$("#videoType").value.toLowerCase()} in ${$("#videoLook").value.toLowerCase()} style, formatted for ${$("#videoFormat").value}.\n\nCORE IDEA:\n${idea}\n\nADDITIONAL DIRECTION:\n${$("#videoNotes").value.trim()||"Use creative judgement while keeping the story coherent and visually consistent."}\n\nDELIVERABLE:\nDevelop a production-ready video-generation prompt. Specify subject and action, setting, visual continuity, composition, camera movement, lens feel, lighting, colour palette, atmosphere, pacing, transitions and sound direction. Keep character appearance and locations consistent across shots. Avoid unwanted text, logos, distorted anatomy and visual glitches unless requested. Include a negative prompt and practical shot-by-shot guidance.`;
  navigator.clipboard?.writeText(prompt).then(()=>alert("Video prompt copied. You can paste it into a compatible AI video generator.")).catch(()=>{});
  creativeView.classList.add("hidden");chatArea.classList.remove("hidden");send("Please refine this video-generation prompt and prepare a shot-by-shot plan:\n\n"+prompt);
}
function makeStoryboard(){
  const idea=$("#videoIdea").value.trim();
  if(!idea){alert("Describe your movie or video idea first.");$("#videoIdea").focus();return;}
  const request=`Develop a production-ready ${$("#videoType").value.toLowerCase()} based on this idea: ${idea}\nDuration: ${$("#videoDuration").value}. Visual style: ${$("#videoLook").value}. Format: ${$("#videoFormat").value}. Extra direction: ${$("#videoNotes").value.trim()||"Use creative judgement."}\n\nProvide: title and logline; story summary; screenplay or voiceover; scene-by-scene storyboard in a table with shot duration, visuals/action, camera angle/movement, lighting, dialogue/voiceover and sound; character/location continuity notes; prompts for generating each shot; editing and music notes. Keep timing realistic for the requested duration.`;
  creativeView.classList.add("hidden");chatArea.classList.remove("hidden");send(request);
}
$("#makeVideoPrompt").addEventListener("click",buildVideoPrompt);
$("#makeStoryboard").addEventListener("click",makeStoryboard);
