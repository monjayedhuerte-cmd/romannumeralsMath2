const symbols=[
 {r:"I",v:1,m:"one",c:"#4f7cff"},{r:"V",v:5,m:"five",c:"#ff9a4d"},
 {r:"X",v:10,m:"ten",c:"#8157e8"},{r:"L",v:50,m:"fifty",c:"#48c99a"},
 {r:"C",v:100,m:"one hundred",c:"#ff6f91"},{r:"D",v:500,m:"five hundred",c:"#e3b83e"},
 {r:"M",v:1000,m:"one thousand",c:"#52617d"}];

const stages=["Learn","Explore","Practice","Play","Think","Check","Master"];
let current=0, soundOn=true;
const panels=[...document.querySelectorAll(".panel")];
const nav=[...document.querySelectorAll(".nav-btn")];
const progressBar=document.getElementById("progressBar"),stageName=document.getElementById("stageName"),progressText=document.getElementById("progressText");

function showStage(n){
 current=Math.max(0,Math.min(7,n));
 panels.forEach((p,i)=>p.classList.toggle("active",i===current));
 nav.forEach((b,i)=>b.classList.toggle("active",i===current));
 const pct=Math.round((current/7)*100);
 progressBar.style.width=pct+"%"; progressText.textContent=pct+"%";
 stageName.textContent=current===0?"Start":stages[current-1];
 window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-next]").forEach(b=>b.addEventListener("click",()=>showStage(current+1)));
nav.forEach(b=>b.addEventListener("click",()=>showStage(+b.dataset.go)));

function beep(freq=520,duration=.08){
 if(!soundOn)return;
 try{const C=window.AudioContext||window.webkitAudioContext,ctx=new C(),o=ctx.createOscillator(),g=ctx.createGain();
 o.frequency.value=freq;o.type="sine";g.gain.setValueAtTime(.05,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);
 o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+duration)}catch(e){}
}
document.getElementById("soundBtn").onclick=()=>{soundOn=!soundOn;document.getElementById("soundBtn").textContent=soundOn?"🔊":"🔇"};

const symbolGrid=document.getElementById("symbolGrid");
symbols.forEach(s=>{
 const card=document.createElement("button");card.className="symbol-card";card.style.setProperty("--symbol",s.c);
 card.innerHTML=`<span class="roman">${s.r}</span><span class="value">?</span><span class="meaning">Tap to discover</span>`;
 card.onclick=()=>{card.classList.add("revealed");card.querySelector(".value").textContent=s.v;card.querySelector(".meaning").textContent=s.m;beep(400+s.v)};
 symbolGrid.appendChild(card);
});

const buildPieces=document.getElementById("buildPieces"),treasure=document.getElementById("treasure"),chestContent=document.getElementById("chestContent");
symbols.forEach(s=>{
 const b=document.createElement("button");b.className="piece";b.draggable=true;b.textContent=s.r;b.dataset.value=s.v;b.dataset.roman=s.r;
 b.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",s.r));
 b.addEventListener("click",()=>addPiece(s.r));
 buildPieces.appendChild(b);
});
treasure.addEventListener("dragover",e=>e.preventDefault());
treasure.addEventListener("drop",e=>{const r=e.dataTransfer.getData("text/plain");addPiece(r)});
function addPiece(r){
 const span=document.createElement("span");span.textContent=r;span.dataset.r=r;span.style.color="#ffe6a9";chestContent.appendChild(span);
 if(chestContent.textContent==="Drop symbols here")chestContent.textContent="";
 updateBuild();
}
function romanToInt(str){
 const map={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};let total=0;
 for(let i=0;i<str.length;i++) total += map[str[i]] < (map[str[i+1]]||0) ? -map[str[i]] : map[str[i]];
 return total;
}
function updateBuild(){
 const roman=[...chestContent.children].map(x=>x.dataset.r).join("");
 document.getElementById("builtRoman").textContent=roman||"—";
 document.getElementById("builtValue").textContent=roman?romanToInt(roman):0;
 beep(330);
}

const practice=[
 ["XIV",14,"10 + 5 − 1 = 14"],
 ["XXVII",27,"10 + 10 + 5 + 1 + 1 = 27"],
 ["XL",40,"50 − 10 = 40"],
 ["XC",90,"100 − 10 = 90"],
 ["CD",400,"500 − 100 = 400"],
 ["MCMXLIV",1944,"1,000 + 900 + 40 + 4 = 1,944"]
];
let practiceIndex=0;
function loadPractice(){
 const [r]=practice[practiceIndex];document.getElementById("practiceRoman").textContent=r;
 document.getElementById("practiceHint").textContent="Think: Is each symbol added, or does one symbol subtract?";
 document.getElementById("practiceInput").value="";
 document.getElementById("practiceFeedback").textContent="";
}
loadPractice();
document.getElementById("practiceCheck").onclick=()=>{
 const item=practice[practiceIndex],input=+document.getElementById("practiceInput").value,fb=document.getElementById("practiceFeedback");
 if(input===item[1]){fb.className="feedback good";fb.textContent="✓ Excellent! "+item[2];beep(760);celebrate(18)}
 else{fb.className="feedback bad";fb.textContent="Not yet. Look carefully at the symbol that comes before a larger symbol.";beep(220)}
};
document.getElementById("practiceNext").onclick=()=>{practiceIndex=(practiceIndex+1)%practice.length;loadPractice()};

const gamePool=[
 ["VII",[7,17,5,70]],["IX",[9,11,19,6]],["XIV",[14,16,24,4]],["XX",[20,30,15,22]],
 ["XL",[40,60,50,30]],["LIV",[54,44,64,56]],["XC",[90,80,100,110]],["CXL",[140,130,160,110]]
];
let gameTimer=null,gameScore=0,gameTime=30,streak=0,gameItem;
function renderGame(){
 gameItem=gamePool[Math.floor(Math.random()*gamePool.length)];
 document.getElementById("gameQuestion").textContent="What is "+gameItem[0]+"?";
 const grid=document.getElementById("choiceGrid");grid.innerHTML="";
 [...gameItem[1]].sort(()=>Math.random()-.5).forEach(n=>{
  const b=document.createElement("button");b.textContent=n;b.onclick=()=>answerGame(n);grid.appendChild(b)
 });
}
function answerGame(n){
 const fb=document.getElementById("gameFeedback");
 if(n===romanToInt(gameItem[0])){gameScore++;streak++;fb.textContent="⭐ Correct!";beep(780);celebrate(7)}
 else{streak=0;fb.textContent="Try the next one!";beep(200)}
 document.getElementById("gameScore").textContent=gameScore;document.getElementById("streak").textContent=streak;renderGame();
}
document.getElementById("startGame").onclick=()=>{
 clearInterval(gameTimer);gameScore=0;streak=0;gameTime=30;
 document.getElementById("gameScore").textContent=0;document.getElementById("streak").textContent=0;document.getElementById("gameTime").textContent=30;
 renderGame();document.getElementById("startGame").textContent="Race running!";
 gameTimer=setInterval(()=>{gameTime--;document.getElementById("gameTime").textContent=gameTime;if(gameTime<=0){clearInterval(gameTimer);document.getElementById("gameFeedback").textContent=`Race over! You scored ${gameScore} point${gameScore===1?"":"s"}.`;document.getElementById("startGame").textContent="Race Again";}},1000);
};

document.querySelectorAll(".think-options").forEach(box=>{
 const answer=box.dataset.answer;
 box.querySelectorAll("button").forEach(btn=>btn.onclick=()=>{
  const value=btn.dataset.value||btn.textContent.trim(),fb=box.parentElement.querySelector(".think-feedback");
  const ok=value===answer;
  fb.textContent=ok?"✓ Great reasoning!":"Not quite. Re-read the rule and try again.";
  fb.className="think-feedback "+(ok?"good":"bad");btn.style.borderColor=ok?"#48c99a":"#ff6f91";beep(ok?760:220);
 });
});

const quiz=[
 {q:"What is V?",opts:["1","5","10","50"],a:"5"},
 {q:"What is XIV?",opts:["14","16","24","40"],a:"14"},
 {q:"What is 40?",opts:["XXXX","XL","LX","IV"],a:"XL"},
 {q:"What is XC?",opts:["60","80","90","110"],a:"90"},
 {q:"What is 674?",opts:["DCLXXIV","DCXXLIV","DCCLXXIV","DCLXIV"],a:"DCLXXIV"},
 {q:"Which rule explains IX?",opts:["Add 1 and 10","Subtract 1 from 10","Repeat X nine times","Multiply 10 by 1"],a:"Subtract 1 from 10"}
];
let qi=0,qscore=0,selected="";
function loadQuiz(){
 const item=quiz[qi];document.getElementById("quizCount").textContent=`Question ${qi+1} of ${quiz.length}`;document.getElementById("quizPoints").textContent=`${qscore} points`;document.getElementById("quizQuestion").textContent=item.q;
 const area=document.getElementById("quizArea");area.innerHTML=`<div class="quiz-options">${item.opts.map(o=>`<button data-opt="${o}">${o}</button>`).join("")}</div>`;
 selected="";document.getElementById("quizFeedback").textContent="";
 area.querySelectorAll("button").forEach(b=>b.onclick=()=>{area.querySelectorAll("button").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");selected=b.dataset.opt});
 document.getElementById("quizNext").textContent="Check Answer";
}
loadQuiz();
document.getElementById("quizNext").onclick=()=>{
 const item=quiz[qi],fb=document.getElementById("quizFeedback");
 if(!selected){fb.textContent="Choose an answer first.";return}
 if(selected===item.a){qscore++;fb.className="feedback good";fb.textContent="✓ Correct!";beep(780);celebrate(5)}
 else{fb.className="feedback bad";fb.textContent="Not yet. The correct answer is "+item.a+".";beep(220)}
 document.getElementById("quizPoints").textContent=`${qscore} points`;
 setTimeout(()=>{if(qi<quiz.length-1){qi++;loadQuiz()}else{fb.className="feedback good";fb.textContent=`Checkpoint complete! You earned ${qscore}/${quiz.length}.`;document.getElementById("quizNext").textContent="Review Complete";}},650);
};

document.querySelectorAll("[data-master]").forEach(btn=>btn.onclick=()=>{
 const type=btn.dataset.master,fb=document.getElementById("masterFeedback"+type);
 if(type==="A"){const v=document.getElementById("masterA").value.trim();if(v==="1944"){fb.textContent="✓ Correct! M + CM + XL + IV = 1,944.";fb.style.color="#15976f";celebrate(25)}else{fb.textContent="Hint: break it into 1,000 + 900 + 40 + 4.";fb.style.color="#e65373"}}
 if(type==="B"){const v=document.getElementById("masterB").value.trim().toUpperCase().replace(/\s/g,"");if(v==="MMCDLXXXIV"){fb.textContent="✓ Correct! 2,000 + 400 + 80 + 4.";fb.style.color="#15976f";celebrate(25)}else{fb.textContent="Hint: split 2,484 into 2,000 + 400 + 80 + 4.";fb.style.color="#e65373"}}
 if(type==="C"){const v=document.getElementById("masterC").value.trim();fb.textContent=v.length>8?"✓ Reflection saved. You explained an important historical idea!":"Write a little more so your idea is clear.";fb.style.color=v.length>8?"#15976f":"#e65373"}
});
document.getElementById("celebrate").onclick=()=>{celebrate(80);beep(900);document.getElementById("certificate").scrollIntoView({behavior:"smooth",block:"center"})};
document.getElementById("restart").onclick=()=>{qi=0;qscore=0;practiceIndex=0;loadPractice();loadQuiz();showStage(0)};

function celebrate(count=25){
 const holder=document.getElementById("confetti");
 for(let i=0;i<count;i++){const x=document.createElement("i");x.className="confetti-piece";x.style.left=Math.random()*100+"vw";x.style.top=(-10-Math.random()*20)+"vh";x.style.background=["#4f7cff","#8157e8","#ff9a4d","#48c99a","#ff6f91","#ffd95a"][Math.floor(Math.random()*6)];x.style.setProperty("--x",(Math.random()*220-110)+"px");x.style.animationDelay=(Math.random()*.25)+"s";holder.appendChild(x);setTimeout(()=>x.remove(),2100)}
}
showStage(0);
