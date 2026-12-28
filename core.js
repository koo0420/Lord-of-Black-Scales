// 흑린의 군주 - 게임 규칙. 화면과 분리되어 있어 node에서 그대로 시험할 수 있습니다.
const Core=(()=>{
const R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
// 받침에 맞는 조사 붙이기: j('드워프','이/가')
const j=(w,p)=>{const [a,b]=p.split('/'),c=w.charCodeAt(w.length-1),f=c>=0xac00&&c<=0xd7a3?(c-0xac00)%28:0;return w+(p==='으로/로'?(f&&f!==8?a:b):(f?a:b))};

// ---------- 데이터 ----------
const RES={gem:'마정석',mana:'마력',food:'식량',fame:'위명'};
const ROOM={mine:{n:'채굴장'},haul:{n:'운반로'},smelt:{n:'제련소'},store:{n:'창고'},well:{n:'마력샘'},farm:{n:'버섯밭'},dorm:{n:'일꾼 숙소'},nest:{n:'산란장'},train:{n:'훈련장'}};
const maxl=()=>!S||S.act<2?8:S.act===2?12:15;
// w: 공격받을 확률 가중치, need: 필요한 산란장 레벨, c: [마정석, 마력]
const UNIT={
 spear:{n:'창병',atk:6,hp:22,hit:1,w:1,v:10,c:[18,8],need:1,d:'기본 병력'},
 shield:{n:'방패병',atk:3,hp:44,hit:1,w:3,v:10,c:[20,8],need:1,d:'적의 공격을 대신 맞습니다'},
 venom:{n:'독니 사수',atk:5,hp:16,hit:1,w:.6,v:13,c:[24,16],need:2,sp:'poison',d:'맞은 적이 매 턴 독 피해를 입습니다'},
 witch:{n:'주술사',atk:6,hp:15,hit:2,w:.6,v:15,c:[28,26],need:3,d:'한 번에 둘을 공격합니다'},
 shadow:{n:'그림자 라미아',atk:11,hp:18,hit:1,w:.4,v:16,c:[36,22],need:3,sp:'back',d:'적 후방을 노립니다. 첩보와 이간질에도 도움이 됩니다'},
 healer:{n:'치유사',atk:2,hp:18,hit:1,w:.5,v:14,c:[30,30],need:3,sp:'heal',d:'아군을 치료하고 전투 뒤 전사자를 줄입니다'},
 guard:{n:'근위대',atk:13,hp:48,hit:1,w:2,v:26,c:[80,45],need:5,lim:1,sp:'guard',d:'주인과 함께 싸우면 공격력이 50% 오릅니다'},
 kobold:{n:'코볼트 돌팔매꾼',atk:5,hp:14,hit:1,w:1,v:7,c:[10,2],race:'kob',d:'싸고 빠르게 모입니다'},
 bone:{n:'해골 병사',atk:5,hp:20,hit:1,w:1.5,v:9,c:[8,20],race:'und',food:0,d:'식량을 먹지 않습니다'},
 dwarf:{n:'드워프 망치병',atk:12,hp:22,hit:1,w:.8,v:14,c:[38,8],race:'dwa',d:'한 방이 강합니다'},
 orc:{n:'오크 광전사',atk:10,hp:32,hit:1,w:1.5,v:16,c:[34,14],race:'orc',d:'공격과 체력이 모두 높습니다'},
 pale:{n:'백린 창병',atk:21,hp:80,hit:1,w:1,v:26,c:[60,20],race:'pal',d:'은빛 비늘의 정예 창병입니다'},
 thrall:{n:'흡혈 종자',atk:26,hp:74,hit:1,w:.9,v:28,c:[66,34],race:'vam',d:'빠르고 사납습니다'},
 weaver:{n:'거미 사냥꾼',atk:19,hp:61,hit:1,w:.6,v:27,c:[62,36],race:'spi',sp:'poison',d:'맞은 적이 매 턴 독 피해를 입습니다'},
 mino:{n:'미노타우로스',atk:40,hp:184,hit:1,w:2.2,v:48,c:[120,30],race:'min',d:'크고 단단하며 한 방이 무겁습니다'},
 golem:{n:'골렘',atk:34,hp:240,hit:1,w:3,v:54,c:[130,70],race:'gol',food:0,d:'먹지 않고 지치지 않습니다'},
 imp:{n:'계약 악마',atk:42,hp:200,hit:1,w:1,v:64,d:'계약서에 적힌 만큼만 정확히 싸웁니다'},
 drake:{n:'용아병',atk:60,hp:370,hit:1,w:2,v:104,d:'변경에서 백 년을 버틴 군대입니다'},
 moth:{n:'나방 술사',atk:34,hp:150,hit:2,w:.6,v:62,d:'한 번에 둘을 공격합니다'},
 valet:{n:'달빛 시종',atk:46,hp:170,hit:1,w:.7,v:63,d:'웃으며 다가와 등을 노립니다'},
 shade:{n:'왕좌의 그림자',atk:44,hp:230,hit:1,w:1.2,v:66,d:'이름을 바친 왕들의 잔상입니다'},
 inf:{n:'왕국 보병',atk:46,hp:215,hit:1,w:1.1,v:70,d:'방패를 맞대고 전진합니다'},
 arch:{n:'왕국 궁수',atk:36,hp:120,hit:2,w:.5,v:66,d:'두 번 쏩니다'},
 priest:{n:'왕국 사제',atk:58,hp:150,hit:1,w:.5,v:70,d:'성스러운 불로 태웁니다'},
 knight:{n:'왕국 기사',atk:68,hp:420,hit:1,w:2,v:126,d:'왕국이 자랑하는 갑주 기사입니다'},
 lost:{n:'얼굴 없는 제물',atk:50,hp:230,hit:1,w:1,v:72,d:'이름을 빼앗긴 사람들입니다'},
 mirror:{n:'거울',atk:90,hp:3000,hit:4,w:2,v:400,d:'얼굴을 빌린 존재입니다'},
 ghost:{n:'떠도는 망령',atk:14,hp:48,hit:1,w:1,v:15,d:'주인을 잃은 병사들입니다'},
 harpy:{n:'하피 습격자',atk:8,hp:18,hit:2,w:.5,v:17,c:[34,30],race:'har',d:'한 번에 둘을 공격하고 잘 맞지 않습니다'},
 human:{n:'모험가',atk:7,hp:26,hit:1,w:1,v:11}};
const LAMIA=['spear','shield','venom','witch','shadow','healer','guard'];
const TRAP={spike:{n:'가시 함정',d:'침입자에게 피해'},fog:{n:'독안개',d:'침입자 공격력 감소'},post:{n:'감시 초소',d:'아군 공격력 증가'}};
const TAC={rush:{n:'돌격',b:'flank'},flank:{n:'우회',b:'hold'},hold:{n:'수비',b:'rush'}};
const counter=t=>Object.keys(TAC).find(k=>TAC[k].b===t);
// 승급 단계: 능력 배수와 조건
const TIER=[{n:'병사',a:1,h:1,v:1},{n:'정예병',a:1.4,h:1.4,v:1.5,need:{xp:30,loy:40},c:25},{n:'영웅',a:2,h:3,v:3.5,hit:1},{n:'장군',a:2.8,h:4.5,v:6,hit:1,need:{lv:5,loy:60,war:5},c:120,lead:.08},{n:'대장군',a:4.2,h:7.5,v:11,hit:2,need:{lv:10,loy:85,war:20,tg:10,act:3},c:300,lead:.15}];
// 흑린장군: 장군(3)과 대장군(4) 사이. 예전 저장의 숫자를 바꾸지 않으려고 3.5로 둡니다
TIER[3.5]={n:'흑린장군',a:3.4,h:5.8,v:8,hit:1,need:{lv:8,loy:75,war:12,tg:5,act:2},c:200,lead:.11};
const SEAT={3.5:3,4:1},upT=t=>({0:1,1:0,2:3,3:3.5,3.5:4})[t];
const TR={brave:{n:'용맹',d:'공격력 +40%'},iron:{n:'철벽',d:'체력 +50%'},lead:{n:'지휘',d:'아군 공격력 +8%'}};
const FOE=[
 {id:'kob',n:'이끼 굴',l:'피크',lt:'잔꾀꾼',r:'코볼트',u:'kobold',n0:28,g:.4,ag:.4,lord:[10,2,110],tac:'flank',ty:'눈치꾼',d:'강한 쪽에 붙습니다. 약해 보이면 얕봅니다.'},
 {id:'und',n:'뼈무덤',l:'모르웬',lt:'묘지기',r:'언데드',u:'bone',n0:31,g:.72,ag:.8,lord:[12,2,180],tac:'hold',ty:'배신형',d:'다정하게 웃지만 약속을 가볍게 여깁니다.'},
 {id:'dwa',n:'무쇠 화로',l:'브롬',lt:'장인',r:'드워프',u:'dwarf',n0:31,g:.68,ag:.25,lord:[20,2,260],tac:'hold',ty:'상인형',d:'거래를 좋아하고 먼저 싸움을 걸지 않습니다.'},
 {id:'orc',n:'붉은 송곳니',l:'가르쉬',lt:'전쟁광',r:'오크',u:'orc',n0:38,g:1.0,ag:1.3,lord:[18,3,340],tac:'rush',ty:'호전형',d:'힘만 존중합니다. 이긴 상대는 인정합니다.'},
 {id:'har',n:'검은 날개 회랑',l:'셀리아',lt:'여백작',r:'하피',u:'harpy',n0:50,g:1.35,ag:.6,lord:[18,4,420],tac:'flank',ty:'오만형',d:'이 층의 1등. 약한 던전은 상대하지 않습니다.'}];
// 2막 「가라앉은 도시」. k: 내려갔을 때 우리 세력의 몇 배인가
const FOE2=[
 {id:'pal',n:'백린궁',l:'이슈벨',lt:'백린의 여주인',r:'라미아',u:'pale',k:1.15,ag:.7,lord:[30,3,620],tac:'flank',ty:'옛 동료',d:'백 년 전 흑린궁을 떠난 라미아들의 던전입니다. 미르네를 잘 압니다.'},
 {id:'min',n:'돌뿔 미궁',l:'오르둔',lt:'미궁지기',r:'미노타우로스',u:'mino',k:1.4,ag:.2,lord:[46,2,1300],tac:'hold',ty:'은둔형',d:'먼저 싸움을 걸지 않습니다. 대신 좀처럼 뚫리지 않습니다.'},
 {id:'spi',n:'비단 둥지',l:'네브라',lt:'실 잣는 이',r:'거미족',u:'weaver',k:1.6,ag:.6,lord:[26,5,700],tac:'flank',ty:'모략가',d:'정보를 사고팝니다. 다른 던전끼리 손잡게 만드는 데 능합니다.'},
 {id:'vam',n:'붉은 만찬관',l:'라드반',lt:'만찬의 주인',r:'흡혈귀',u:'thrall',k:1.9,ag:1.1,lord:[40,4,900],tac:'rush',ty:'귀족형',d:'예의 바르게 웃습니다. 빚은 언제나 피로 받습니다.'},
 {id:'gol',n:'잠든 종탑',l:'이름 없는 자',lt:'종지기',r:'골렘',u:'golem',k:2.4,ag:.5,lord:[60,3,2200],tac:'hold',ty:'침묵',d:'이 도시의 1등. 아무 말도 하지 않습니다. 외교가 통하지 않습니다.'}];
// 3막 「심연의 궁정」. w: 표의 무게, need: 까다로움
const FOE3=[
 {id:'bel',n:'벨레트 공작가',l:'벨레트',lt:'의장',r:'악마',u:'imp',k:1.5,ag:.25,lord:[70,3,1500],tac:'hold',w:3,need:18,ty:'법률가',d:'회의의 의장입니다. 규칙을 바꾸는 일은 무엇이든 반대합니다.',fav:['밀린 장부를 대신 갚는다','gem',260]},
 {id:'gra',n:'그라흐 변경백가',l:'그라흐',lt:'변경백',r:'용족',u:'drake',k:1.9,ag:.7,lord:[95,3,2400],tac:'rush',w:3,need:4,ty:'군인',d:'말보다 칼을 믿습니다. 결투에서 이긴 사람의 편을 듭니다.',fav:['변경의 군량을 댄다','food',260]},
 {id:'iol',n:'이올레 백작가',l:'이올레',lt:'기억 상인',r:'나방족',u:'moth',k:1.1,ag:.2,lord:[60,4,1100],tac:'flank',w:2,need:0,ty:'수집가',d:'기억을 사고팝니다. 값만 맞으면 누구의 편도 됩니다.',fav:['기억을 담을 빛을 채워 준다','mana',220]},
 {id:'nok',n:'녹티아 대공가',l:'녹티아',lt:'여대공',r:'서큐버스',u:'valet',k:1.5,ag:.5,lord:[80,5,1700],tac:'flank',w:3,need:6,ty:'유혹자',d:'가장 오래된 혈통입니다. 원하는 것은 언제나 상대가 먼저 내밀게 합니다.',fav:['밤 연회를 열어 준다','gem',220]}];
const FD=Object.fromEntries([...FOE,...FOE2,...FOE3].map(f=>[f.id,f]));
// 구역: 이름, 지도 위치, 종류, 처음 주인, 이웃
const RT={gem:{n:'광맥',d:'매일 마정석 +40'},mana:{n:'샘',d:'매일 마력 +25'},food:{n:'밭',d:'매일 식량 +25'},gate:{n:'관문',d:'침입을 막을 때 아군 공격력 +6%'},ruin:{n:'유적',d:'매일 카엔 경험치 +6'},cap:{n:'본거지',d:'이 던전의 핵이 있는 곳'},home:{n:'교두보',d:'계단 위 흑린궁으로 이어지는 문'}};
const REG={home:['흑린 교두보',480,480,'home','me','a b e'],a:['물 먹은 시장',320,425,'gem','','home c f e'],b:['잠긴 우물터',645,425,'mana','','home e j d'],c:['버섯 수로',150,430,'food','pal','a f pal'],d:['무너진 성문',820,440,'gate','min','b j min'],e:['유리 광장',480,345,'ruin','','home a b f g h i'],f:['하얀 계단',270,315,'mana','pal','a c e pal g'],g:['피의 포도밭',375,225,'food','vam','f e h vam'],h:['종지기 거리',505,232,'gem','gol','e g i gol'],i:['실타래 골목',625,275,'gem','spi','e h j spi'],j:['돌기둥 숲',735,340,'gate','min','b d i min'],k:['검은 부두',850,105,'ruin','spi','spi min'],l:['잠긴 도서관',110,105,'ruin','vam','pal vam'],pal:['백린궁',115,275,'cap','pal','c f l'],vam:['붉은 만찬관',285,115,'cap','vam','g l gol'],gol:['잠든 종탑',480,108,'cap','gol','vam h spi'],spi:['비단 둥지',680,145,'cap','spi','gol i k'],min:['돌뿔 미궁',865,275,'cap','min','j d k']};
for(const k in REG){const[n,x,y,t,o,a]=REG[k];REG[k]={id:k,n,x,y,t,o,a:a.split(' ')}}
const SEC=[{n:'시녀',xp:0,d:'아침 보고와 할 일 추천'},{n:'집사',xp:60,d:'자동 배치와 건설, 방어 준비 제안'},{n:'책사',xp:170,d:'승률 계산과 방어 계획 세 가지, 외교 성공률 +10%'},{n:'재상',xp:330,d:'싸우지 않고 침입을 막는 길, 외교 성공률 +20%'}];
const POL={bal:'균형',gem:'마정석 우선',mana:'마력 우선',food:'식량 우선'};
const BOND=[{n:'충성',at:0},{n:'염려',at:20},{n:'특별함',at:45},{n:'애틋함',at:72},{n:'말하지 못한 마음',at:96}];
// 카엔의 성장 세 갈래. 앞의 것을 배워야 다음이 열립니다.
const SK={
 ruin:{n:'파멸',d:'혼자 적을 쓸어버립니다',s:[['압도','공격력 +25%'],['연속 가르기','대지 가르기를 전투당 2번 사용'],['난무','공격 횟수 +2'],['재앙의 등장','참전하는 순간 적 전체에 큰 피해']]},
 reign:{n:'군림',d:'병력과 충성도를 키웁니다',s:[['군주의 기세','참전하면 아군 공격력 +15%'],['두터운 신망','충성도가 50% 더 오름'],['넓은 산란장','병력 한도 +6'],['한 명도 버리지 않는다','참전한 전투의 전사자 절반']]},
 dom:{n:'지배',d:'두려움과 외교로 이깁니다',s:[['위압','모든 던전의 두려움 +10'],['꿰뚫는 눈','외교 성공률 +12%'],['지배자의 몫','조공과 봉신 수입 +50%'],['공포','전투가 시작될 때 적의 12%가 도망']]}};
// 미르네의 성장: 직책 안에서도 레벨이 오르고, 오를 때마다 하나를 배웁니다
const MLV=[[20,40],[95,130],[220,275],[380,430,480,535,595,660,730,805,890]];
const MS={
 home:{n:'살림',d:'던전이 저절로 굴러가게 합니다',s:[['꼼꼼한 장부','모든 생산 +8%'],['넉넉한 곳간','창고 한도 +30%'],['흥정','건설·고용·함정 비용 -12%'],['일꾼들의 스승','일하는 일꾼의 숙련도가 매일 2 더 오름'],['백 년의 살림','하루 행동력 +1']]},
 plan:{n:'책략',d:'전쟁과 외교를 뒤에서 받칩니다',s:[['밀서','외교 성공률 +8%'],['전장을 읽는 눈','모든 전투에서 아군 공격력 +6%'],['퇴로 확보','쓰러진 병사가 살아 돌아올 확률 +12%'],['약한 곳을 짚다','원정과 점령전에서 적 공격력 -10%'],['장막 뒤의 재상','침입하는 적의 15%가 길을 잃고 오지 못함']]},
 heart:{n:'곁',d:'카엔과 흑린궁 식구들을 돌봅니다',s:[['따뜻한 차','카엔의 피로가 하루 3 더 풀림'],['다독임','병사와 일꾼의 충성도가 매일 조금씩 오름'],['적어 둔 하루','출격할 때 쌓이는 침식 45 → 35 (2막)'],['꺼지지 않는 등불','밤에 이야기하면 침식이 6 더 가라앉음 (2막)'],['두 사람 몫의 기억','침식이 가득 차도 기억을 잃지 않음. 10일에 한 번 (2막)']]}};
const PER=[{n:'수줍음',like:'praise',no:'joke'},{n:'호탕함',like:'joke',no:'listen'},{n:'우직함',like:'advise',no:'joke'},{n:'외로움',like:'listen',no:'advise'}];
// 이름과 성별. 남녀 비율은 3:7에 맞춰지고, 한번 정해진 성별은 승급·각성해도 바뀌지 않습니다.
const NAF=['네리','시아','이스라','마레','유나','아일라','니카','리에','미로','타샤','셀마','아루','베라','에다','키라','수리','야라','가야','미카','엘린','조라','코라','누리','루나','모나','비올','리사','힐다','메이','슈','페이','솔','비스','노아','테사','이레','다나','오르나','세라','이벨','마야','로사','하나','제나','티아','올가','파라','네아','소하','벨라','샤이','린','아샤','도라','메브','카야','이나','레아'];
const NAM=['오르가','벨렌','다린','루카','토르','핀','카심','세드','브란','하산','파벨','고르','진','테오','라즈','몬','한','오딘','렌','보리스','두만','소렌','로웬','산','하르','델','이반','케일','에릭','잔','오스카','덴','아스','쿤','타르','로샨','엘바','가론','미르코','하킴','베른','오웬','칼','단테','시몬'];
const NA=[...NAF,...NAM],OLDF=['shadow','guard'];
const sexOf=(k,n)=>OLDF.includes(k)?'f':NAM.includes(n.split(' ').pop())?'m':'f';
const NX=['','둘째 ','셋째 ','넷째 ','다섯째 '];

let S;
const MALE=.3;
const lock=m=>Object.defineProperty(m,'g',{value:m.g,enumerable:true,writable:false,configurable:false});
// 지금 남성이 모자라면 남성이, 넘치면 여성이 조금 더 잘 태어납니다.
const newSex=L=>{return R()<cl(MALE+(MALE*(L.length+1)-L.filter(m=>m.g==='m').length)*.3,.03,.8)?'m':'f'};
const newName=g=>{const P=g==='f'?NAF:NAM,A=[...S.men,...(S.ws||[]),...S.spec];let n='',i=0;do{n=(i>60?pick(NX.slice(1)):'')+pick(P);i++}while(i<160&&A.some(m=>m.n===n));return n};
// 해골, 골렘, 거미족은 성별이 없습니다. 백린은 라미아처럼 3:7, 나머지 종족은 반반입니다
const NOSEX=['bone','golem','weaver'],raceSex=k=>{const L=S.men.filter(m=>m.k===k),n=L.filter(m=>m.g==='m').length;return R()<cl(.5+(.5*(L.length+1)-.5-n)*.12,.1,.9)?'m':'f'};
const mkMan=(k,loy)=>{const g=LAMIA.includes(k)?newSex(S.men.filter(m=>LAMIA.includes(m.k))):k==='pale'?newSex(S.men.filter(m=>m.k==='pale')):raceSex(k),n=newName(g);return lock({id:++S.uid,n,g,k,loy:loy??ri(38,55),xp:0,t:0,lv:1,p:ri(0,3),tr:null,hurt:0,war:0})};
// 일꾼: 이름과 숙련도, 충성도가 있습니다. r 0 일꾼, 1 정예일꾼, 2 작업반장
const WR=[{n:'일꾼',k:'worker',u:1},{n:'정예일꾼',k:'elite',u:2,sk:30,loy:40,c:25,d:'두 명 몫을 합니다'},{n:'작업반장',k:'chief',u:2,sk:80,loy:70,c:80,d:'두 명 몫을 하고, 맡은 시설의 생산을 15% 올립니다'}],JOB={mine:'채굴장',well:'마력샘',farm:'버섯밭'};
const mkW=(job=null,o={})=>{const g=newSex([...S.ws.filter(w=>!w.b),...S.spec]),n=newName(g);return lock({id:++S.uid,n,g,p:ri(0,3),loy:ri(38,55),sk:0,r:0,job,...o})};
const sync=()=>{S.wk=S.ws.length;S.job={mine:0,well:0,farm:0};for(const w of S.ws)if(w.job)S.job[w.job]++};
const wkr=id=>S.ws.find(w=>w.id===id),chiefAt=k=>S.ws.some(w=>w.job===k&&w.r===2),hands=k=>S.ws.reduce((a,w)=>a+(w.job===k?WR[w.r].u:0),0)*(chiefAt(k)?1.15:1);
const wTitle=w=>(w.b?'고블린 ':'')+WR[w.r].n;
function promoW(w){const T=WR[w.r+1];if(!T)return null;const y=[[`숙련도 ${Math.floor(w.sk)}/${T.sk}`,w.sk>=T.sk],[`충성도 ${Math.round(w.loy)}/${T.loy}`,w.loy>=T.loy],[`마정석 ${T.c}`,S.gem>=T.c]];if(w.r===1){const c=S.ws.filter(x=>x.r===2).length;y.push([`작업반장 ${c}/3명`,c<3])}return{r:w.r+1,n:T.n,d:T.d,c:T.c,ok:y.every(x=>x[1]),why:y}}
function upW(id){const w=wkr(id),p=w&&promoW(w);if(!p||!p.ok)return E('아직 조건이 모자랍니다.');S.gem-=p.c;w.r=p.r;loyAdd(w,5);
 if(w.r===2&&w.job&&S.ws.some(x=>x!==w&&x.r===2&&x.job===w.job)){const k=Object.keys(JOB).find(k=>!chiefAt(k));const o=k&&S.ws.find(x=>x.job===k);if(k){if(S.job[k]>=jobMax(k)&&o)o.job=w.job;w.job=k}}
 sync();if(S.auto.job&&S.sec.lv>1)assign();log(`${j(w.n,'이/가')} ${j(p.n,'이/가')} 되었습니다.`,'g');return{ok:`${w.n}, ${j(p.n,'으로/로')} 전직!`,wup:w}}
const eliteReady=()=>S.ws.filter(w=>{if(w.r)return false;const p=promoW(w);return p.why[0][1]&&p.why[1][1]});
function upAll(){let c=0;for(const w of eliteReady().sort((a,b)=>b.sk-a.sk))if(!upW(w.id).err)c++;return c?{ok:`${c}명이 정예일꾼이 되었습니다.`}:E('마정석이 부족합니다.')}
function moveW(id,k){const w=wkr(id);if(!w)return{};if(k&&w.job!==k){if(S.job[k]>=jobMax(k))return E(`${JOB[k]} 자리가 가득 찼습니다. 다른 일꾼을 먼저 빼 주세요.`);if(w.r===2&&chiefAt(k))return E(`${JOB[k]}에는 이미 작업반장이 있습니다.`)}w.job=k||null;S.auto.job=0;sync();return{}}
const addW=(n,o)=>{for(let i=0;i<n;i++)S.ws.push(mkW(null,o));sync()};
function fresh(){const o={v:2,day:1,ap:3,gem:100,mana:45,food:45,fame:0,core:100,uid:0,
 rm:{mine:1,haul:1,smelt:0,store:1,well:1,farm:1,dorm:1,nest:1,train:0},wk:5,job:{mine:2,well:1,farm:2},ws:[],spec:[],gear:{},forge:0,
 slot:[null,null,null,null],men:[],grave:[],race:{},lord:{lv:1,xp:0,fat:0,out:0,pt:0,sk:{ruin:0,reign:0,dom:0}},sec:{xp:0,lv:1,l:1,got:0,pt:0,sk:{home:0,plan:0,heart:0}},bond:{v:4,st:1,talk:0},talked:0,wtalk:0,auto:{job:1,build:1,pol:'bal',save:1},
 foe:FOE.map(f=>({id:f.id,num:f.n0,rel:f.id==='dwa'?10:f.id==='orc'?-20:-5,fear:0,st:'free',pact:0,trade:0,trib:0,spy:0,over:0})),
 act:1,f1:[],reg:{},ero:0,mem:[],memDay:0,d2:0,d3:0,ct:null,wr:null,dp:null,hs:[],vow:[],dia:[],raid:null,ev:[],log:[],ph:0,best:6,won:0,st:{win:0,lose:0,kill:0},flag:{},ts:0};
 const keep=S;S=o;for(let i=0;i<3;i++)o.men.push(mkMan('spear',50));for(let i=0;i<2;i++)o.men.push(mkMan('shield',50));for(const k of['mine','mine','well','farm','farm'])o.ws.push(mkW(k));S=keep;return o}
const log=(m,c='')=>{S.log.unshift({d:S.day,m,c});S.log.length=Math.min(S.log.length,90)};
const foe=id=>S.foe.find(f=>f.id===id)||(S.f1||[]).find(f=>f.id===id),free=()=>S.foe.filter(f=>f.st==='free'),allF=()=>S.act>=2?[...S.foe,...S.f1]:S.foe,absorbed=()=>allF().filter(f=>f.st==='absorb').length;
const sk=(b,n)=>S.lord.sk[b]>=n;

// ---------- 수치 ----------
const ms=(b,n)=>S.sec.sk[b]>=n,apMax=()=>3+(ms('home',5)?1:0)-(S.ct&&S.ct.wed===1&&S.ct.charm>=70?1:0);
const cap=()=>Math.round((100+250*S.rm.store+absorbed()*100)*(ms('home',2)?1.3:1));
const wkMax=()=>4+3*S.rm.dorm+(S.race.kob?4:0),wkAll=()=>S.wk+S.spec.length;
const armyN=()=>S.men.length;
const armyMax=()=>6+4*S.rm.nest+absorbed()*4+(sk('reign',3)?6:0)+(S.ct&&S.ct.m>1?8:0);
const cnt=k=>S.men.filter(m=>m.k===k).length;
const jobMax=k=>2+2*S.rm[k];
const idle=()=>S.ws.filter(w=>!w.job).length;
const pct=()=>(.85+.15*S.rm.haul)*(ms('home',1)?1.08:1);
const eats=()=>wkAll()+S.men.reduce((a,m)=>a+(UNIT[m.k].food??1),0);
const smiths=()=>S.spec.filter(s=>s.k==='smith').length,envoys=()=>S.spec.filter(s=>s.k==='envoy');
function income(){
 const lv=k=>1+.12*(S.rm[k]-1),p=pct(),dm=sk('dom',3)?1.5:1;
 const o={gem:hands('mine')*6*lv('mine')*p*(1+.15*S.rm.smelt)*(S.race.dwa?1.25:1),mana:hands('well')*4*lv('well')*p,food:hands('farm')*7*lv('farm')*p};
 const src=[['채굴장',Math.round(o.gem)]];if(S.act>=2){const r=regs('me').map(k=>REG[k].t),c=t=>r.filter(x=>x===t).length;if(c('gem')){o.gem+=40*c('gem');src.push(['점령한 광맥',40*c('gem')])}o.mana+=25*c('mana');o.food+=25*c('food')}
 for(const f of allF()){let g=0;if(f.st==='vassal')g=tribute(f);else if(f.st==='absorb')g=12;else g=(f.trade?7:0)+(f.trib?8*dm:0);g=Math.round(g);if(g){o.gem+=g;src.push([FD[f.id].n,g])}}
 if(S.ct&&S.ct.tax>S.day)o.gem*=1.3;for(const k in o)o[k]=Math.round(o[k]);o.eat=eats();o.net=o.food-o.eat;o.src=src;return o}
const manV=m=>UNIT[m.k].v*TIER[m.t].v*(m.t>1?1+.06*(m.lv-1):1);
const fm=f=>Math.round(f.num*UNIT[FD[f.id].u].v+20);
const might=()=>Math.round(S.men.reduce((a,m)=>a+manV(m),0)+Object.values(S.rm).reduce((a,b)=>a+b,0)*3+allF().reduce((a,f)=>a+(f.st==='vassal'?fm(f)*.4:f.st==='absorb'?25:0),0)+(S.act>=2?regs('me').length*12:0));
const ranks=()=>[{id:'me',n:'흑린궁',m:might()},...S.foe.filter(f=>f.st==='free'||f.st==='vassal').map(f=>({id:f.id,n:FD[f.id].n,m:fm(f),st:f.st}))].sort((a,b)=>b.m-a.m);
const myRank=()=>ranks().filter(r=>r.st!=='vassal').findIndex(r=>r.id==='me')+1;
const fearOf=f=>Math.round(cl(45*(might()/fm(f)-.8)+S.fame*.35+f.fear+(sk('dom',1)?10:0),0,100));
const dc=()=>ms('home',3)?.88:1;
const roomCost=k=>{const l=S.rm[k]+1;return[Math.round(16*Math.pow(l,1.8)*dc()),Math.round(6*l*dc())]};
const trapCost=l=>[Math.round(22*(l+1)*dc()),Math.round(12*(l+1)*dc())];
const pay=(g,m=0)=>{if(S.gem<g||S.mana<m)return false;S.gem-=g;S.mana-=m;return true};
const add=(k,n)=>{S[k]=k==='fame'?Math.max(0,S[k]+n):cl(Math.round(S[k]+n),0,Math.max(cap(),S[k]))};
const loyAdd=(m,n)=>{if(n>0&&sk('reign',2))n*=1.5;m.loy=cl(m.loy+n,0,100)};
const loyAll=n=>[...S.men,...S.ws].forEach(m=>loyAdd(m,n));
const secXp=n=>{S.sec.xp+=n;while(S.sec.lv<SEC.length&&S.sec.xp>=SEC[S.sec.lv].xp){S.sec.lv++;log(`미르네가 ${j(SEC[S.sec.lv-1].n,'으로/로')} 성장했습니다.`,'g');S.ev.push({t:'sec',a:S.sec.lv})}secUp()};
const secUp=q=>{const u=S.sec,L=MLV[u.lv-1];u.l=1+L.filter(x=>u.xp>=x).length;const got=MLV.slice(0,u.lv).flat().filter(x=>u.xp>=x).length;if(got>u.got){u.pt+=got-u.got;u.got=got;if(!q)log(`${SEC[u.lv-1].n} 미르네가 ${u.l}레벨이 되었습니다. 배울 것을 하나 고를 수 있습니다.`,'g')}};
const secNext=()=>{const u=S.sec,a=[0,...MLV.flat(),...SEC.map(s=>s.xp)].sort((x,y)=>x-y),n=a.find(x=>x>u.xp);return n?{from:a.filter(x=>x<=u.xp).pop(),to:n,job:SEC.find(s=>s.xp===n)}:null};
const teach=b=>{const u=S.sec;if(!u.pt)return E('배움 점수가 없습니다.');if(u.sk[b]>=5)return E('이 갈래를 모두 익혔습니다.');u.pt--;const s=MS[b].s[u.sk[b]++];if(b==='home'&&u.sk[b]===5)S.ap++;log(`미르네가 “${j(s[0],'을/를')}” 익혔습니다.`.replace(/”(을|를)/,'”$1'),'g');return{ok:`미르네: ${s[0]}. ${s[1]}`}};
const bondAdd=n=>{S.bond.v=cl(S.bond.v+n,0,100);if(S.bond.st<BOND.length&&S.bond.v>=BOND[S.bond.st].at){S.bond.st++;if(S.bond.st===5)vow('stair');S.ev.push({t:'bond',a:S.bond.st})}};
const lordNeed=()=>45*S.lord.lv;
const lordXp=n=>{S.lord.xp+=n;while(S.lord.xp>=lordNeed()){S.lord.xp-=lordNeed();S.lord.lv++;S.lord.pt++;log(`카엔이 ${S.lord.lv}레벨이 되었습니다. 권능을 하나 고를 수 있습니다.`,'g')}};
const learn=b=>{const l=S.lord;if(!l.pt)return E('권능 점수가 없습니다.');if(l.sk[b]>=4)return E('이 갈래를 모두 익혔습니다.');l.pt--;const s=SK[b].s[l.sk[b]++];log(`권능 “${s[0]}”을 익혔습니다.`,'g');return{ok:`${s[0]}: ${s[1]}`}};
const E=m=>({err:m}),need=n=>S.ap<n?E('오늘 쓸 행동력이 부족합니다. 하루를 보내면 다시 찹니다.'):null;
// 호칭: 세력이 큰 주인만 이름을 부릅니다. 셀리아는 마지막까지 이름을 고집합니다.
const call=id=>{const f=foe(id);if(f.st==='vassal')return'주군';if(id==='gol')return'……';if(id==='har')return'카엔';return fm(f)>might()?'카엔':'흑린궁주'};

// ---------- 던전 ----------
function build(k,auto){const[g,m]=roomCost(k);if(S.rm[k]>=maxl())return E('최고 레벨입니다.');const e=!auto&&need(1);if(e)return e;if(!pay(g,m))return E('자원이 부족합니다.');if(!auto)S.ap--;S.rm[k]++;log(`${auto?'미르네 · ':''}${ROOM[k].n} ${S.rm[k]}레벨`);if(S.auto.job&&S.sec.lv>1)assign();check();return{ok:`${j(ROOM[k].n,'이/가')} ${S.rm[k]}레벨이 되었습니다.`}}
function trap(i,t){const o=S.slot[i],l=o&&o.t===t?o.l:0;if(l>=5)return E('최고 레벨입니다.');const e=need(1);if(e)return e;if(!pay(...trapCost(l)))return E('자원이 부족합니다.');S.ap--;S.slot[i]={t,l:l+1};log(`${i+1}번 길목에 ${TRAP[t].n} ${l+1}레벨`);return{ok:`${j(TRAP[t].n,'을/를')} 설치했습니다.`}}
const wkCost=()=>Math.round((12+wkAll()*2)*dc());
function hire(){if(wkAll()>=wkMax())return E('숙소가 가득 찼습니다. 일꾼 숙소를 올려 주세요.');if(!pay(wkCost()))return E('마정석이 부족합니다.');const w=mkW();S.ws.push(w);if(S.auto.job&&S.sec.lv>1)assign();else{w.job=['mine','farm','well'].find(k=>S.job[k]<jobMax(k))||null;sync()}return{ok:`일꾼 ${j(w.n,'이/가')} 들어왔습니다.`}}
function setJob(k,d){if(d>0&&idle()<1)return E('쉬는 일꾼이 없습니다.');if(d>0&&S.job[k]>=jobMax(k))return E('자리가 가득 찼습니다. 시설을 올려 주세요.');const by=(a,b)=>b.r-a.r||b.sk-a.sk;if(d>0){const w=S.ws.filter(w=>!w.job).sort(by).find(w=>w.r<2||!chiefAt(k));if(!w)return E(`${JOB[k]}에는 이미 작업반장이 있습니다.`);w.job=k}else{const w=S.ws.filter(w=>w.job===k).sort(by).pop();if(!w)return{};w.job=null}S.auto.job=0;sync();return{}}
// 숙련된 일꾼부터 중요한 곳에, 식량은 되도록 신참에게 맡깁니다. 작업반장은 시설마다 한 명씩
function assign(){for(const w of S.ws)w.job=null;const J=S.job={mine:0,well:0,farm:0},Q=S.ws.slice().sort((a,b)=>b.r-a.r||b.sk-a.sk||a.id-b.id);let n=Q.length;
 const go=(w,k)=>{Q.splice(Q.indexOf(w),1);w.job=k;J[k]++;n--;return 1},put=k=>n>0&&J[k]<jobMax(k)?go(k==='farm'?Q[n-1]:Q[0],k):0;
 const F={bal:['mine','well','farm'],gem:['mine','farm','well'],mana:['well','mine','farm'],food:['farm','mine','well']}[S.auto.pol];for(const w of Q.filter(w=>w.r===2)){const k=F.find(k=>!chiefAt(k));if(k)go(w,k)}
 const want=S.auto.pol==='food'?10:S.food<30?6:1;while(income().net<want&&put('farm'));
 const o={bal:['mine','mine','well'],gem:['mine','mine','mine','mine','well'],mana:['well','well','mine'],food:['mine','well','mine']}[S.auto.pol];let i=0,f=0;while(n>0&&f<8){if(put(o[i++%o.length]))f=0;else f++}while(n>0&&put('farm'));sync()}
function autoBuild(){const f=income();let q=[];if(f.net<2&&S.job.farm>=jobMax('farm'))q.push('farm');if(wkAll()>=wkMax())q.push('dorm');if(S.gem>=cap()*.95||f.gem>cap()*.4)q.unshift('store');if(armyN()>=armyMax()-1)q.push('nest');q.push(...['mine','well','smelt','haul','store','dorm','nest','farm','train'].sort((a,b)=>S.rm[a]-S.rm[b]));
 const k=q.find(k=>S.rm[k]<maxl());if(!k)return;const[g,m]=roomCost(k);if(S.gem>=g+15&&S.mana>=m+8)build(k,1);if(wkAll()<wkMax()&&S.gem>wkCost()+25)hire()}
// 전문가: 일꾼 한 명이 전직합니다
const specMax={smith:()=>S.rm.smelt,envoy:()=>[3,3,4,5,5,5][S.act]||5};
function special(k,id){if(S.wk<4)return E('일꾼이 너무 적습니다.');const w=id?wkr(id):S.ws.filter(w=>!w.b).sort((a,b)=>a.r-b.r||a.sk-b.sk)[0];if(!w||w.b)return E('맡길 라미아 일꾼이 없습니다.');if(S.spec.filter(s=>s.k===k).length>=specMax[k]())return E(k==='smith'?'제련소 레벨만큼만 둘 수 있습니다.':`사절은 지금 ${specMax.envoy()}명까지입니다. 막이 넘어가면 한 명씩 늘어납니다.`);if(!pay(30,15))return E('마정석 30, 마력 15가 필요합니다.');const m=w;S.ws.splice(S.ws.indexOf(w),1);sync();S.spec.push(lock({id:m.id,n:m.n,g:m.g,k,loy:m.loy,p:m.p,at:null}));if(S.auto.job&&S.sec.lv>1)assign();log(`${j(m.n,'이/가')} ${j(k==='smith'?'대장장이':'사절','이/가')} 되었습니다.`,'g');return{ok:`${j(m.n,'이/가')} 전직했습니다.`}}
const gear=k=>S.gear[k]||{w:0,a:0},gearMax=()=>Math.min(5,S.rm.smelt);
const gearCost=l=>25*(l+1);
function forge(k,t){if(S.forge>=smiths())return E(smiths()?'오늘은 대장장이가 모두 일했습니다.':'대장장이가 필요합니다. 던전 탭에서 일꾼을 전직시켜 주세요.');const g=S.gear[k]||(S.gear[k]={w:0,a:0});if(g[t]>=gearMax())return E('제련소 레벨이 더 필요합니다.');if(!pay(gearCost(g[t])))return E('마정석이 부족합니다.');g[t]++;S.forge++;log(`${UNIT[k].n} ${t==='w'?'무기':'갑옷'} +${g[t]}`);return{ok:`모든 ${UNIT[k].n}의 ${j(t==='w'?'무기':'갑옷','이/가')} +${g[t]} 되었습니다.`}}
// 사절: 강대국의 마음을 얻거나, 봉신의 불만을 달랩니다. 한곳에 열흘 머물면 믿음을 얻습니다
const envAt=id=>S.spec.find(s=>s.k==='envoy'&&s.at===id),envDays=s=>S.day-(s.since??S.day),envCut=id=>{const s=envAt(id);return s&&!s.host?envDays(s)>=10?4.5:3:0};
const homeEnv=()=>{for(const s of S.spec){const f=s.at&&(S.f1||[]).find(x=>x.id===s.at&&(x.st==='vassal'||x.st==='rebel'));if(!f){s.at=null;s.host=0}}};
const dispatch=(id,f)=>{const s=S.spec.find(s=>s.id===id);if(!s)return{};if(s.host)return E(`${j(s.n,'은/는')} ${FD[s.at].n}에 인질로 잡혀 있습니다.`);if(s.at===f){s.at=null;return{ok:`${j(s.n,'이/가')} 흑린궁으로 돌아왔습니다.`}}const v=(S.f1||[]).find(x=>x.id===f);if(v){if(v.st!=='vassal')return E('지금은 사절을 보낼 수 없습니다.');const o=envAt(f);if(o){if(o.host)return E('지금은 사절을 보낼 수 없습니다.');o.at=null}}s.at=f;s.since=S.day;return{ok:`${j(s.n,'이/가')} ${j(FD[f].n,'으로/로')} 떠났습니다.`}};
const avail=()=>Object.keys(UNIT).filter(k=>UNIT[k].c&&(!UNIT[k].race||S.race[UNIT[k].race]));
const unitLim=k=>UNIT[k].lim?Math.floor(S.rm.nest/2):99;
function summon(k,n=1){const u=UNIT[k];if(u.need>S.rm.nest)return E(`산란장 ${u.need}레벨이 필요합니다.`);if(cnt(k)>=unitLim(k))return E(`${u.n}는 산란장 2레벨마다 1명까지입니다.`);let c=0,l;while(c<n&&armyN()<armyMax()&&cnt(k)<unitLim(k)&&pay(...u.c)){l=mkMan(k);S.men.push(l);c++}check();return c?{ok:c>1?`${u.n} ${c}명이 태어났습니다.`:`${u.n} ${j(l.n,'이/가')} 태어났습니다.`}:E(armyN()>=armyMax()?'병력이 가득 찼습니다. 산란장을 올려 주세요.':'자원이 부족합니다.')}
const dismiss=id=>{const i=S.men.findIndex(m=>m.id===id);if(i<0)return E('없는 병사입니다.');const m=S.men.splice(i,1)[0];return{ok:`${j(m.n,'을/를')} 떠나보냈습니다.`}};

// ---------- 병사: 대화와 승급 ----------
const man=id=>S.men.find(m=>m.id===id);
const job=m=>m.t>1?`${TIER[m.t].n} ${m.lv}, ${UNIT[m.k].n}`:title(m),title=m=>m.t>1?TIER[m.t].n:(m.t?'정예 ':'')+UNIT[m.k].n;
function promo(m){const t=upT(m.t),T=TIER[t];if(m.t===1)return{t:2,n:'영웅',ok:0,why:['전투에서 살아남으면 각성할 수 있습니다. 충성도가 높을수록 확률이 오릅니다.']};if(!T||m.t===4)return null;if(t>1&&!LAMIA.includes(m.k))return null;
 const w=[];if(T.need.xp)w.push([`훈련 경험 ${Math.floor(m.xp)}/${T.need.xp}`,m.xp>=T.need.xp]);if(T.need.lv)w.push([`레벨 ${m.lv}/${T.need.lv}`,m.lv>=T.need.lv]);w.push([`충성도 ${Math.round(m.loy)}/${T.need.loy}`,m.loy>=T.need.loy]);if(T.need.war)w.push([`출전 ${m.war||0}/${T.need.war}번`,(m.war||0)>=T.need.war]);if(T.need.tg)w.push([`지도 ${m.tg||0}/${T.need.tg}번`,(m.tg||0)>=T.need.tg]);if(T.need.act)w.push([`${T.need.act}막부터`,S.act>=T.need.act]);w.push([`마정석 ${T.c}`,S.gem>=T.c]);if(SEAT[t]){const n=S.men.filter(x=>x.t===t).length;w.push([t===4?'대장군은 한 명만':`빈자리 ${Math.max(0,SEAT[t]-n)}/${SEAT[t]}`,n<SEAT[t]])}return{t,n:T.n,ok:w.every(x=>x[1]),why:w}}
const ready=m=>{const p=promo(m);return!!(p&&p.ok)};
function promote(id){const m=man(id),p=promo(m);if(!p||!p.ok)return E('아직 조건이 모자랍니다.');S.gem-=TIER[p.t].c;m.t=p.t;m.loy=cl(m.loy+5,0,100);if(m.t>2)note('up',m.n,p.n);log(`${j(m.n,'이/가')} ${j(title(m),'으로/로')} 승급했습니다.`,'g');check();return{ok:`${m.n}, ${j(p.n,'으로/로')} 승급!`,up:m}}
// 대화: 성격에 맞는 말이 크게 통합니다
function talk(id,how){const wk=wkr(id),m=wk||man(id)||S.spec.find(s=>s.id===id),p=PER[m.p];if(wk?S.wtalk:S.talked)return E('오늘은 이미 이야기를 나눴습니다.');if(wk)S.wtalk=1;else S.talked=1;const v=how===p.like?12:how===p.no?1:6;const b=m.loy;loyAdd(m,v);if(how==='advise'){if(wk)wk.sk=Math.min(100,wk.sk+6);else if(m.xp!==undefined)m.xp+=6}return{v:Math.round(m.loy-b),fit:how===p.like?2:how===p.no?0:1}}
function feast(){const e=need(1);if(e)return e;if(S.food<30||S.gem<20)return E('식량 30과 마정석 20이 필요합니다.');S.ap--;S.food-=30;S.gem-=20;loyAll(6);bondAdd(1);log('병영에서 연회를 열었습니다.','g');return{ok:'병영이 웃음소리로 가득합니다. 모두의 충성도 +6'}}

// ---------- 전투 ----------
const mk=(k,s={},m=1)=>{const u={...UNIT[k],k,...s};u.hp=u.max=Math.round(u.hp*m);return u};
const lordU=()=>{const l=S.lord.lv;return{k:'lord',n:'카엔',lord:1,sp:'',atk:(12+2*l)*(sk('ruin',1)?1.25:1)*(1+(S.ero||0)*.004),hit:4+(sk('ruin',3)?2:0),hp:150+30*l,w:2.5}};
function manU(m,mul=1){const u=UNIT[m.k],T=TIER[m.t],g=gear(m.k),x=m.t>1?1+.1*(m.lv-1):1;return mk(m.k,{id:m.id,n:m.n,t:m.t,atk:u.atk*T.a*x*(1+.1*g.w)*(1+(m.loy-50)*.002)*(m.tr==='brave'?1.4:1),hp:u.hp*T.h*x*(1+.1*g.a)*(m.tr==='iron'?1.5:1),hit:u.hit+(T.hit||0),lead:(T.lead||0)+(m.tr==='lead'?.08:0),w:u.w*(m.t>1?1.3:1)},mul)}
function sideFoe(id,n,boss,m=1){const f=FD[id],a=[];for(let i=0;i<n;i++)a.push(mk(f.u,{},m));if(boss)a.push(mk(f.u,{n:f.l,boss:id,atk:f.lord[0],hit:f.lord[1],hp:f.lord[2],w:1.5},m));return a}
// 한 명의 전투력: 등급, 레벨, 장비, 충성도, 특성을 모두 반영합니다
const pow1=m=>{const u=UNIT[m.k],x=manU(m);return Math.round(u.v*Math.sqrt(x.atk*x.hit*x.max/(u.atk*u.hit*u.hp)))};
// 한번에 승급: 마정석만 있으면 오를 수 있는 병사들. 대장군은 한 명뿐이라 직접 고르게 남겨 둡니다
function upList(){const L=S.men.map(m=>({m,p:promo(m)})).filter(({m,p})=>p&&p.t<=3&&m.t!==1&&p.why.every(w=>w[1]||w[0].startsWith('마정석'))).map(({m,p})=>({m,t:p.t,c:TIER[p.t].c,v:pow1(m)})).sort((a,b)=>b.t-a.t||b.v-a.v);let g=S.gem,n=0,c=0;for(const x of L)if(g>=x.c){g-=x.c;c+=x.c;n++;x.go=1}return{L,n,c,all:L.reduce((a,x)=>a+x.c,0)}}
// 봉신의 하루 조공. pol을 주면 그 방침일 때의 값
const tribute=(f,pol=f.pol)=>Math.round((8+f.num*.25)*(sk('dom',3)?1.5:1)*(S.act>=2?(pol===undefined?2.5:3*[.6,1,1.6][pol]):1)*(f.tx||1));
// 하루에 쌓이는 불만: 방침 + 주인의 기질
const TEMP={orc:.6,har:.5,vam:.5,und:.4,spi:.3,kob:0,dwa:0,pal:0,min:-.4,gol:-.8},// 봉신이 둘째부터 하나 늘 때마다 모든 봉신의 불만이 하루 0.35씩 더 오릅니다
vasN=()=>allF().filter(f=>f.st==='vassal').length,crowd=(n=vasN())=>+(Math.max(0,n-1)*.35).toFixed(2),unDay=(f,pol=f.pol??1)=>+([-2,1.2,4][pol]+(TEMP[f.id]||0)+crowd()-envCut(f.id)).toFixed(1);
// ---------- 반란 ----------
// 반란군은 그날의 우리 병력과 함정에 맞춰 일어납니다. 아무 준비 없이 병력만으로 막으면 절반은 뚫립니다
function rebEn(id,join,num,mul){const a=sideFoe(id,Math.max(6,num-join.length*5),1),b=join.flatMap(x=>sideFoe(x,5,1)),L=[...a,...b];for(const u of L){u.atk*=mul;u.hp=u.max=Math.max(1,Math.round(u.hp*mul))}return L}
function rebMul(want){if(!fit().length)return 1;const r=S.raid,o=r.mul;let a=.15,z=400;for(let i=0;i<13;i++){r.mul=Math.sqrt(a*z);if(odds(()=>raidB('hold'),0,24).p>=want)a=r.mul;else z=r.mul}r.mul=o;return +a.toFixed(3)}
const vassals=()=>(S.f1||[]).filter(f=>f.st==='vassal');
function revolt(f,why){const join=vassals().filter(x=>x!==f&&x.un>=65&&!envAt(x.id)).map(x=>x.id).slice(0,3),num=16+join.length*5;S.rv=(S.rv||0)+1;S.raid={id:f.id,day:S.day+(envAt(f.id)?5:3),num:num+1+join.length,n0:num,boss:1,rev:1,join,mul:1,why};S.raid.mul=rebMul(Math.max(34,48-join.length*5));S.ev=S.ev.filter(e=>e.t!=='plea');S.ev.push({t:'rise',a:f.id});const s=envAt(f.id);if(s)s.host=1;log(`영지의 ${j(FD[f.id].n,'이/가')} 반란을 일으켰습니다! ${s?4:2}일 뒤 밤 흑린궁으로 옵니다.${s?` 사절 ${j(s.n,'이/가')} 인질로 잡혔습니다.`:''}`,'r')}
function unrest(){const V=vassals();for(const f of S.f1)if(f.st==='rebel'&&f.reb)f.reb.mul*=.97;for(const f of V){f.un=cl(f.un+unDay(f),0,100);if(f.un<45)f.pl=0;const s=envAt(f.id);if(s&&!s.host&&envDays(s)===9)S.ev.push({t:'evlet',a:f.id})}
 if(V.length&&R()<.06){const f=pick(V);f.un=cl(f.un+10,0,100);log(`${FD[f.id].n}: ${pick(['흉작이 들어 조공을 버거워합니다','조공 수레가 습격당했습니다','흑린궁 관리와 다툼이 있었습니다','옛 깃발이 다시 걸렸습니다'])}. 불만 +10`,'r')}
 if(S.raid||S.act>4||(S.act===3&&S.ct&&S.ct.peace>S.day))return;const h=V.filter(f=>f.un>=100).sort((a,b)=>b.un-a.un)[0];if(h)return revolt(h,'un');
 // 한 번은 반드시 겪습니다: 조용하면 누군가 뒤에서 부추깁니다
 if(!S.rv&&((S.act===2&&S.day-S.d2>=12)||(S.act===3&&S.day-S.d3>=7))){const f=V.slice().sort((a,b)=>(envAt(a.id)?1:0)-(envAt(b.id)?1:0)||b.un-a.un||(TEMP[b.id]||0)-(TEMP[a.id]||0))[0]||S.f1.filter(f=>f.st==='absorb')[0];if(f){if(f.st==='vassal')f.un=Math.max(f.un,80);return revolt(f,f.st==='absorb'?'left':'inst')}}
 const p=V.find(f=>f.un>=70&&!f.pl);if(p&&!S.ev.length){p.pl=1;S.ev.push({t:'plea',a:p.id})}}
const pleaCost=()=>Math.round(cap()*.07/10)*10;
function quell(id,k){const f=foe(id),n=FD[id].n,o=vassals().filter(x=>x!==f),es=envAt(id);delete f.reb;if(es){if(es.host)es.loy=Math.min(100,es.loy+15);es.host=0;es.since=S.day;if(k==='absorb')es.at=null}if(k==='absorb'){f.st='absorb';S.race[id]=1;for(const x of o)x.un=cl(x.un+10,0,100);log(`${n}의 핵을 거두었습니다. 다른 봉신들이 두려워합니다.`,'g')}else{f.st='vassal';f.num=Math.max(f.num,8);if(k==='kneel'){f.un=35;f.tx=1.5;for(const x of o)x.un=cl(x.un-15,0,100);add('fame',8);log(`${j(n,'을/를')} 무릎 꿇렸습니다. 조공이 절반 늘었습니다.`,'g')}else{f.un=0;f.rel=cl(f.rel+20,-100,100);loyAll(2);log(`${j(n,'을/를')} 용서했습니다.`,'g')}}check()}
function rebB(id,ids,tac){const f=foe(id);return B0(S.men.filter(m=>!m.hurt&&ids.includes(m.id)).map(m=>manU(m)),rebEn(id,[],f.reb.num,f.reb.mul),{tm:tac,te:guess(FD[id].tac),kind:'reb',id})}
function attackReb(id,ids,tac){const e=need(2);if(e)return e;if(foe(id).st!=='rebel')return E('공격할 수 없는 상대입니다.');S.ap-=2;return{b:rebB(id,ids,tac)}}
function afterReb(b){const f=foe(b.id),r=settle(b);if(r.win){S.ev.unshift({t:'quell',a:b.id});const s=envAt(b.id);if(s)r.freed=s.n}else f.reb.mul*=.92;return r}
function promoteAll(){const q=upList(),up=[];for(const x of q.L)if(x.go&&!promote(x.m.id).err)up.push(x.m);return up.length?{ups:up}:E(q.L.length?'마정석이 부족합니다.':'승급할 수 있는 병사가 없습니다.')}
const fit=()=>S.men.filter(m=>!m.hurt);
const B0=(me,en,o)=>{o.am=(o.am||1)*(ms('plan',2)?1.06:1)*(S.must&&S.act<5&&o.kind!=='duel'?1.1:1);if(o.kind!=='raid'&&ms('plan',4))o.ae=(o.ae||1)*.9;if(o.kind==='raid'&&ms('plan',5)){const n=Math.floor(en.filter(u=>!u.boss).length*.15);for(let i=0;i<n;i++)en.splice(en.findIndex(u=>!u.boss),1)}if(sk('dom',4)){const n=Math.floor(en.filter(u=>!u.boss).length*.12);for(let i=0;i<n;i++)en.splice(en.findIndex(u=>!u.boss),1)}return{me,en,tm:'rush',te:'hold',am:1,ae:1,rd:0,lord:0,skill:0,end:0,...o}};
const live=a=>a.filter(u=>u.hp>0);
const skillN=()=>sk('ruin',2)?2:1;
// 카엔이 나서면 곧바로 한 번 공격합니다
function addLord(b){if(b.lord)return[];b.lord=1;b.skill=skillN();const u=mk('spear',lordU());b.me.unshift(u);const h=[];if(sk('ruin',4))h.push(...quake(b,u,16+4*S.lord.lv));if(b.rd>0&&!b.end){strike([u],live(b.en),1.3,h,'me');apply(b)}chk(b);return h}
function strike(A,D,mul,out,side,gl){for(const u of A){const m=u.atk*mul*(gl&&u.sp==='guard'?1.5:1);for(let i=0;i<u.hit;i++){const T=D.filter(x=>x.hp-(x.in||0)>0);if(!T.length)return;const wt=x=>u.sp==='back'?1/(x.w+.2):x.w;let s=T.reduce((a,x)=>a+wt(x),0)*R(),t=T[0];for(const x of T){s-=wt(x);if(s<=0){t=x;break}}const d=Math.max(1,Math.round(m*(.8+R()*.4)));t.in=(t.in||0)+d;if(u.sp==='poison')t.poi=Math.min(8,(t.poi||0)+2);out.push({s:side,u,t,d})}}}
const apply=b=>{for(const u of[...b.me,...b.en])if(u.in){u.hp=Math.max(0,u.hp-u.in);u.in=0}};
function step(b){const M=live(b.me),N=live(b.en),h=[],up=TAC[b.tm].b===b.te?1.25:TAC[b.te].b===b.tm?.85:1,un=TAC[b.te].b===b.tm?1.25:TAC[b.tm].b===b.te?.85:1;
 const L=M.some(u=>u.lord),lead=M.reduce((a,u)=>a+(u.lead||0),0);
 strike(M,N,b.am*up*(1+Math.min(.5,lead))*(L&&sk('reign',1)?1.15:1),h,'me',L);strike(N,M,b.ae*un,h,'en');apply(b);
 for(const u of N)if(u.poi&&u.hp>0)u.hp=Math.max(0,u.hp-u.poi);
 for(const u of M)if(u.sp==='heal'&&u.hp>0){const t=live(b.me).filter(x=>x.hp<x.max).sort((x,y)=>x.hp/x.max-y.hp/y.max)[0];if(t){const v=Math.round(9*(u.t?TIER[u.t].a:1));t.hp=Math.min(t.max,t.hp+v);h.push({s:'me',u,t,d:v,heal:1})}}
 b.rd++;chk(b);return h}
const quake=(b,l,d)=>{const h=[];for(const u of live(b.en)){u.hp=Math.max(0,u.hp-d);h.push({s:'me',u:l,t:u,d,sk:1})}chk(b);return h};
function skill(b){const l=b.me.find(u=>u.lord);if(!b.lord||!b.skill||!l||l.hp<=0)return[];b.skill--;return quake(b,l,10+3*S.lord.lv)}
const chk=b=>{if(b.end)return;if(!live(b.en).length)b.end=1;else if(!live(b.me).length)b.end=-1;else if(b.rd>=45)b.end=b.def?1:-1};
// 병사가 쓰러질 위기인가 (자동 참전)
const danger=b=>live(b.me).some(u=>!u.lord&&u.hp<u.max*.45);
const rescue=b=>{b.resc=live(b.me).filter(u=>!u.lord&&u.hp<u.max*.45).map(u=>u.id);return addLord(b)};
function run(b,L){if(L)addLord(b);while(!b.end){if(L&&b.skill&&b.rd)skill(b);if(!b.end)step(b)}return b}
const canLord=()=>S.lord.fat<=45&&!S.lord.out;
const lordWait=()=>S.lord.out&&S.lord.fat<=56?1:Math.max(1,Math.ceil((S.lord.fat-45)/rest()));
const rest=()=>11+(ms('heart',1)?3:0)+S.bond.st-2*(S.mem||[]).length;
// 여러 번 미리 싸워 본 승률과 평균 전사자
function odds(mkB,L,n=40){let w=0,d=0,k=0;for(let i=0;i<n;i++){const b=run(mkB(),L);if(b.end>0)w++;k+=b.en.filter(u=>u.hp<=0).length/Math.max(1,b.en.length);d+=b.me.filter(u=>u.id&&u.hp<=0&&(u.t||0)<2).length*(b.end>0?.6:b.def?.7:.9)}return{p:Math.round(w/n*100),d:Math.round(d/n),k:k/n*100}}
const known=f=>S.sec.lv>=3||f.spy>=S.day;
const guess=t=>R()<.7?t:pick(Object.keys(TAC));
function warB(id,ids,tac){const f=foe(id);return B0(S.men.filter(m=>!m.hurt&&ids.includes(m.id)).map(m=>manU(m)).concat(myAl(id)),withAl(f,sideFoe(id,Math.floor(f.num),1,1.25+(S.act===2?.12*outer(f):0))),{tm:tac,te:guess(FD[id].tac),ae:S.act===2?1+.12*outer(f):1,id,kind:'war'})}
function raidB(tac){const r=S.raid;if(!r)return null;let en=[],te='rush';if(r.k4)for(let i=0;i<r.num;i++)en.push(mk(['inf','inf','arch','inf','knight'][i%5]));else if(r.id==='hum')for(let i=0;i<r.num;i++)en.push(mk('human',{},1+S.day*.008));else if(r.rev){en=rebEn(r.id,r.join||[],r.n0||r.num,r.mul||1);te=guess(FD[r.id].tac)}else if(r.id==='all'){for(const f of r.ids.map(foe))if(f.st==='free'){en.push(...sideFoe(f.id,Math.floor(f.num*.6),1));te=FD[f.id].tac}}else{en=sideFoe(r.id,r.num,r.boss);te=guess(FD[r.id].tac)}
 let am=1+(S.act>=2?.06*regs('me').filter(k=>REG[k].t==='gate').length:0),ae=1;if(!r.reg)for(const s of S.slot)if(s){if(s.t==='post')am+=.08*s.l;if(s.t==='fog')ae-=.07*s.l;if(s.t==='spike')for(let i=0;i<2+s.l;i++){const u=pick(en);if(u)u.hp=Math.max(1,u.hp-9-3*s.l)}}
 return B0(fit().map(m=>manU(m,1.15)),en,{tm:tac||'hold',te,am,ae:Math.max(.4,ae),def:1,kind:'raid',id:r.id})}
const raidTac=r=>r.id==='hum'?'rush':r.id==='all'?FD[(r.ids.map(foe).filter(f=>f.st==='free').pop()||{id:'har'}).id].tac:FD[r.id].tac;
const raidWhere=r=>r.reg?REG[r.reg].n:'흑린궁';
const raidName=r=>r.k4?'왕국 토벌군':r.id==='hum'?'모험가 무리':r.id==='all'?'반란 연합':FD[r.id].n;
const useLord=()=>{S.lord.fat+=55;S.lord.out=1;if(S.act>=2)erode(ms('heart',3)?35:45)};
// 장군의 지도: 하루 한 번. 신병 훈련, 제자 지도, 전군 사열
const dgP=m=>m.sf?Math.min(.35,(m.dg||0)*.05):0;
const pupMax=g=>g.t>3?2:1,pupils=g=>S.men.filter(m=>m.sf===g.id&&m.t===1);
const recruits=g=>S.men.filter(m=>m.t===0&&!m.hurt&&m.xp<TIER[1].need.xp).sort((a,b)=>(b.k===g.k)-(a.k===g.k)||b.xp-a.xp).slice(0,5);
const pupC=g=>S.men.filter(m=>m.t===1&&!m.sf&&!m.hurt&&LAMIA.includes(m.k)).sort((a,b)=>(b.k===g.k)-(a.k===g.k)||b.loy-a.loy).slice(0,6);
function guide(id,kind,did){const g=man(id);if(!g||g.t<3)return E('장군부터 지도할 수 있습니다.');if(S.guid)return E('오늘은 이미 지도를 맡겼습니다.');if(g.hurt)return E('부상 중에는 지도할 수 없습니다.');let r;
 if(kind==='drill'){const L=recruits(g);if(!L.length)return E('훈련시킬 일반 병사가 없습니다.');for(const m of L)m.xp+=m.k===g.k?16:8;r={L,up:L.filter(m=>m.xp>=TIER[1].need.xp)}}
 else if(kind==='pupil'){const d=man(did);if(!d||d.t!==1||!LAMIA.includes(d.k))return E('제자가 될 수 없는 병사입니다.');const nw=d.sf!==g.id;if(nw&&pupils(g).length>=pupMax(g))return E('제자 자리가 없습니다.');if(nw){d.sf=g.id;d.sn=g.n;d.dg=0}const v=d.k===g.k?2:1;d.dg+=v;loyAdd(d,3);r={d,nw,p:Math.round(dgP(d)*100),same:v>1}}
 else if(kind==='muster'){if(g.t!==4)return E('대장군만 할 수 있습니다.');S.must=1;loyAll(1);r={}}else return E('?');
 S.guid=1;g.tg=(g.tg||0)+1;loyAdd(g,1);log(kind==='drill'?`${j(g.n,'이/가')} 신병 ${r.L.length}명을 훈련시켰습니다.`:kind==='pupil'?`${j(g.n,'이/가')} 제자 ${j(r.d.n,'을/를')} 지도했습니다.`:`${j(g.n,'이/가')} 전군을 사열했습니다. 다음 전투 공격력 +10%`,'g');return{ok:'',g,...r}}
// 전투 뒤 정리: 전사, 회복, 영웅 각성, 충성도
function settle(b){const r={win:b.end>0,dead:[],back:0,hero:null,hurt:[],saved:0},win=r.win,L=b.lord;S.must=0;
 const heal=b.me.filter(u=>u.sp==='heal'&&u.hp>0).length;let surv=(win?.4:b.def?.3:.1)+Math.min(.3,heal*.08);if(ms('plan',3))surv+=.12;if(L&&sk('reign',4))surv=1-(1-surv)/2;
 const mine=b.me.filter(u=>!u.lord),n0=mine.length;
 for(const u of mine){const m=man(u.id);if(!m)continue;m.war++;
  if(u.hp<=0){if(m.t>1){m.hurt=4;r.hurt.push(m.n);continue}if(R()<surv){r.back++;continue}{const q=m.sf&&man(m.sf);if(q)q.lp=m.n}r.dead.push(m.n+' ('+title(m)+')');note('fall',m.n);S.grave.unshift({n:m.n,k:title(m),d:S.day});S.men.splice(S.men.indexOf(m),1);continue}
  if(b.flee&&m.t<2&&R()<.12){r.dead.push(m.n+' ('+title(m)+')');note('fall',m.n);S.grave.unshift({n:m.n,k:title(m),d:S.day});S.men.splice(S.men.indexOf(m),1);continue}
  if(b.resc&&b.resc.includes(m.id)){loyAdd(m,10);r.saved++;note('save',m.n)}m.xp+=win?10:5;loyAdd(m,(win?2:0)+(L?3:0));if(m.t>1&&m.lv<10)m.lv=Math.min(10,m.lv+(win||R()<.5?1:0))}
 S.grave.length=Math.min(S.grave.length,60);
 if(n0>4&&r.dead.length/n0>.3){loyAll(-5);r.grief=1}
 const k=b.en.filter(u=>u.hp<=0).length;S.st.kill+=k;
 if(L){useLord();lordXp(10+k*2);bondAdd(3);if(b.me.find(u=>u.lord).hp<=0){S.lord.fat=100;r.lordDown=1;bondAdd(5)}}
 if(win){S.st.win++;const H=S.men.filter(m=>m.t>1).length;
  const c=mine.map(u=>u.hp>0&&man(u.id)).filter(m=>m&&m.t<2&&LAMIA.includes(m.k));const hs=x=>x.t*40+x.loy+(x.sf?(x.dg||0)*8:0)+R()*40,hc=c.map(x=>[hs(x),x]).sort((x,y)=>y[0]-x[0]);if(c.length&&H<([6,6,10,14][S.act]||14)+(hc[0][1].sf?3:0)){const m=hc[0][1],p=(H?.08:.3)+(m.t?.18:0)+m.loy*.0015+(k>14?.08:0)+dgP(m);if(R()<p){const tch=m.sf&&man(m.sf);m.t=2;m.lv=1;m.tr=tch&&tch.tr||pick(Object.keys(TR));if(m.sf){r.mentor={n:m.sn,m:tch||null};if(tch)tch.gr=(tch.gr||0)+1}m.loy=cl(m.loy+10,0,100);r.hero=m;note('hero',m.n);log(`${j(m.n,'이/가')} 격전 끝에 영웅으로 각성했습니다. (${TR[m.tr].n})`,'g')}}
 }else S.st.lose++;secXp(win?10:5);return r}
function attack(id,ids,tac,just){const f=foe(id),e=need(2);if(e)return e;if(f.st!=='free')return E('공격할 수 없는 상대입니다.');if(!canReach(f))return E('아직 길이 닿지 않습니다. 이웃한 구역부터 점령해 주세요.');
 S.ap-=2;breach(f);return{b:warB(id,ids,tac)}}
function breach(f){const id=f.id;if(f.al==='me'){f.al=null;add('fame',-12);log(`동맹인 ${j(FD[id].n,'을/를')} 공격했습니다. 도시 전체가 수군거립니다.`,'r')}if(f.pact>=S.day||f.trade){f.pact=0;f.trade=0;add('fame',-12);for(const o of free())o.rel=cl(o.rel-(o===f?40:15),-100,100);log(`${j(FD[id].n,'과/와')} 맺은 약속을 깼습니다. 다른 던전들의 신뢰가 떨어졌습니다.`,'r')}
 f.trib=0}
function afterWar(b){const f=foe(b.id),r=settle(b);f.num=Math.max(3,live(b.en).filter(u=>!u.boss).length);f.rel=cl(f.rel-25,-100,100);
 if(r.win){add('fame',8);for(const o of free())o.fear=cl(o.fear+8,0,50);f.fear=50;S.pend=f.id;bondAdd(2);log(`${FD[f.id].n} 원정에서 승리했습니다.`,'g')}else{f.fear=Math.max(0,f.fear-10);log(`${FD[f.id].n} 원정에서 물러났습니다.`,'r')}return r}
const SPOIL={
 absorb:{n:'흡수',d:f=>`핵을 흑린궁에 잇습니다. 불만이 생기지 않습니다. ${UNIT[FD[f.id].u].n} 소환, 매일 마정석 12, 병력 한도 +4${f.id==='kob'?', 일꾼 자리 +4':f.id==='dwa'?', 채굴 +25%':''}`},
 vassal:{n:'봉신으로 삼기',d:f=>`매일 조공을 받고, 상대 세력의 40%가 우리 세력에 더해집니다${vasN()?`. 봉신이 ${vasN()+1}곳이 되어 모든 봉신의 불만이 하루 +${crowd(vasN()+1)} 더 오릅니다`:''}`},
 crush:{n:'핵 파괴',d:f=>`마정석 ${120+Math.round(f.num)*2}, 위명 +12. 남은 던전들이 크게 두려워합니다`},
 ransom:{n:'배상금',d:f=>`마정석 80과 12일 불가침. 상대는 살아남습니다`}};
function spoil(id,k){const f=foe(id);S.pend=null;const n=FD[id].n;f.trade=f.trib=f.pact=0;if(id==='gol')vow('bell');
 if(S.act===2&&k!=='ransom'){for(const o of S.foe)if(o.al===id)o.al=null;f.al=null;if(k!=='vassal')for(const r of regs(id))S.reg[r]=k==='absorb'?'me':''}
 if(k==='absorb'){f.st='absorb';S.race[id]=1;log(`${j(n,'을/를')} 흡수했습니다.`,'g')}
 if(k==='vassal'){f.st='vassal';f.num=Math.max(f.num,8);f.rel=10;log(`${j(n,'이/가')} 흑린궁의 봉신이 되었습니다.`,'g')}
 if(k==='crush'){S.gem+=120+Math.round(f.num)*2;f.st='gone';add('fame',12);for(const o of free()){o.fear=cl(o.fear+18,0,60);o.rel-=8}log(`${n}의 핵을 부쉈습니다.`,'g')}
 if(k==='ransom'){S.gem+=80;f.pact=S.day+12;log(`${n}에서 배상금을 받았습니다.`)}
 if(S.raid&&S.raid.id===id)S.raid=null;S.ev=S.ev.filter(e=>e.a!==id||e.t==='bond'||e.t==='sec');for(const s of S.spec)if(s.at===id)s.at=null;check()}
const r_win=b=>b.end>0;
function afterRaid(b){const r=settle(b),R0=S.raid;S.raid=null;const f=foe(R0.id);r.name=raidName(R0);r.reg=R0.reg;
 if(f&&!R0.rev)f.num=Math.max(3,f.num-b.en.filter(u=>u.hp<=0&&!u.boss).length);
 if(R0.rev){for(const x of R0.join||[]){const o=foe(x);if(o.st==='vassal')o.un=r.win?25:50}if(r.win){S.ev.unshift({t:'quell',a:R0.id});const s=envAt(f.id);if(s)r.freed=s.n}else{if(f.st==='absorb')delete S.race[f.id];f.st='rebel';f.un=0;f.tx=0;f.reb={num:R0.n0||16,mul:(R0.mul||1)*.7};r.indep=1;{const s=envAt(f.id);if(s){s.host=2;r.cap=s.n}}for(const o of vassals())o.un=cl(o.un+8,0,100)}}
 if(r.win){const g=R0.id==='hum'?20+R0.num*4:15+b.en.length*2;r.loot=g;S.gem=Math.max(S.gem,Math.min(S.gem+g,cap()+g));add('fame',5);if(f)f.fear=cl(f.fear+15,0,60);log(`${r.name}의 침입을 막았습니다. 마정석 +${g}`,'g')}
 else if(R0.reg){S.reg[R0.reg]=R0.id;r.loot=0;r.core=0;add('fame',-3);loyAll(-1);log(`${j(REG[R0.reg].n,'을/를')} ${r.name}에게 빼앗겼습니다.`,'r')}
 else{const g=Math.round(S.gem*.3),d=R0.id==='all'?35:25;S.gem-=g;S.core-=d;r.loot=-g;r.core=d;add('fame',-4);loyAll(-2);log(`${r.name}에게 뚫렸습니다. 핵 -${d}, 마정석 -${g}`,'r');if(S.core<=0)r.over=1}
 if(R0.id==='all'){if(r.win){for(const i of R0.ids){const o=foe(i);if(o.st==='free')o.st='vassal'}S.won=1;log('반란 연합이 무너졌습니다. 잿빛 회랑의 모든 던전이 고개를 숙였습니다.','g')}else if(!r.over)S.raid={...R0,day:S.day+4}}
 return r}

// ---------- 미르네의 방어 계획 ----------
// 준비를 가상으로 해 보고, 전투를 미리 돌려 가장 효과가 큰 것부터 고릅니다.
const PREP={};
function doStep(s){if(s.t==='trap')return trap(s.i,s.k);if(s.t==='sum')return summon(s.k,s.n);return{}}
const stepName=s=>s.t==='trap'?`${s.i+1}번 길목에 ${TRAP[s.k].n}`:`${UNIT[s.k].n} ${s.n}명 소환`;
function plans(){if(!S.raid)return null;const key=[S.day,S.gem,S.mana,S.ap,S.men.length,S.sec.lv,S.lord.fat,JSON.stringify(S.slot),S.raid.id,S.raid.day].join();if(PREP.k===key)return PREP.v;
 const real=S,tac=S.sec.lv>=3?counter(raidTac(S.raid)):S.raid.id==='hum'?'hold':'hold',o=(L,n=26)=>odds(()=>raidB(tac),L,n),clone=()=>{S=JSON.parse(JSON.stringify(real))};
 const v={tac,base:o(0,40),lord:canLord()?o(1,40):null,list:[]};
 if(real.sec.lv>1&&fit().length+1){clone();const steps=[];const val=q=>q.p*2-q.d+q.k*.8;let cur=val(v.base),save=null;const g0=S.gem,m0=S.mana,a0=S.ap;
  const snap=q=>({steps:steps.slice(),tac,L:0,o:q,g:g0-S.gem,m:m0-S.mana,ap:a0-S.ap});if(v.base.p>=75)save=snap(v.base);
  for(let it=0;it<4;it++){const c=[],room=armyMax()-armyN();const i=S.slot.indexOf(null),lo=i>=0?i:S.slot.findIndex(s=>s.l<5);
   if(S.ap>0&&lo>=0)for(const k of i>=0?Object.keys(TRAP):[S.slot[lo].t]){const co=trapCost(i>=0?0:S.slot[lo].l);if(S.gem>=co[0]&&S.mana>=co[1])c.push({t:'trap',i:lo,k})}
   if(room>0)for(const k of avail()){const u=UNIT[k];if(u.need>S.rm.nest)continue;const n=Math.min(room,3,Math.floor(S.gem/u.c[0]),Math.floor(S.mana/u.c[1]));if(n>0&&(!u.lim))c.push({t:'sum',k,n})}
   if(!c.length)break;let best=null;const at=JSON.stringify(S);for(const s of c.slice(0,9)){doStep(s);const q=o(0,18),sc=val(q);if(!best||sc>best.sc)best={s,sc,q};S=JSON.parse(at)}
   if(best.sc<=cur+2)break;doStep(best.s);steps.push(best.s);cur=best.sc;const q=o(0,40);if(!save&&q.p>=75)save=snap(q);v.full=snap(q)}
  S=real;if(v.full)v.list.push({n:'안전하게',d:'가진 것을 아끼지 않습니다',...v.full});if(real.sec.lv>=3){if(save&&(!v.full||save.steps.length<v.full.steps.length))v.list.push({n:'아껴서',d:'꼭 필요한 만큼만 준비합니다',...save});if(v.lord)v.list.push({n:'주인님이 직접',d:'',steps:[],tac,L:1,o:v.lord,g:0,m:0,ap:0})}else v.list.length=Math.min(1,v.list.length);
  if(real.sec.lv>=4&&real.raid.id!=='hum'&&real.raid.id!=='all'&&!real.raid.rev){const f=foe(real.raid.id);v.peace=[['pact',chance(f,'pact')],['split',chance(f,'split')]].filter(x=>x[1]>0&&DIP[x[0]].ok(f))}}
 S=real;PREP.k=key;PREP.v=v;return v}
function usePlan(i){const p=plans().list[i];for(const s of p.steps){const r=doStep(s);if(r.err)return r}if(S.raid){S.raid.tac=p.tac;S.raid.L=p.L}return{ok:p.steps.length?'미르네가 준비를 마쳤습니다.':'작전을 정했습니다.'}}
// 원정 계획: 가장 승률 높은 작전
function warPlan(id,ids){const t=known(foe(id))?counter(FD[id].tac):'rush';return{t,o:odds(()=>warB(id,ids,t),0,40),l:canLord()?odds(()=>warB(id,ids,t),1,40):null}}

// ---------- 외교 ----------
const sb=()=>(ms('plan',1)?8:0)+(S.sec.lv>=4?20:S.sec.lv>=3?10:0)+(sk('dom',2)?12:0)+envoys().filter(s=>!s.at).length*4;
const DIP={
 gift:{n:'선물',c:30,d:'관계 +12',ok:f=>1,p:f=>[100]},
 spy:{n:'첩보',c:12,d:'10일 동안 병력과 작전을 봅니다',ok:f=>f.spy<S.day,p:f=>[100]},
 trade:{n:'교역',c:10,d:'매일 마정석 +7, 관계가 조금씩 오름',ok:f=>!f.trade,p:f=>[45+f.rel*1.5+(f.id==='dwa'?25:0)+(f.id==='har'&&myRank()>3?-35:0)+sb(),f.id==='dwa'?'장사를 좋아함 +25':f.id==='har'&&myRank()>3?'우리를 얕봄 -35':'']},
 pact:{n:'불가침',c:0,d:'12일 동안 서로 공격하지 않음',ok:f=>f.pact<S.day,p:f=>[25+f.rel+fearOf(f)*.7+(f.id==='orc'?-20:0)+sb(),f.id==='orc'?'싸움을 좋아함 -20':'']},
 trib:{n:'조공 요구',c:0,d:'매일 마정석 +8. 거절당하면 관계 -15',ok:f=>!f.trib,p:f=>[fearOf(f)*1.4-40+sb()+(f.id==='har'?-10:0)+(f.id==='kob'?10:0),'두려움이 중요']},
 vassal:{n:'봉신 권유',c:40,d:'싸우지 않고 거느립니다. 거절당하면 관계 -10',ok:f=>1,p:f=>[fearOf(f)*1.1+f.rel*.6-60+sb()+(f.id==='har'?-15:0),'두려움과 관계가 모두 필요']},
 ally:{n:'동맹',c:80,d:'원정에 지원군을 보내고 서로 공격하지 않음',ok:f=>S.act===2&&!f.al,p:f=>[f.rel*1.3-25+fearOf(f)*.25+sb(),'관계가 중요']},
 split:{n:'이간질',c:25,d:'다른 던전과 싸우게 하고 동맹을 깹니다',ok:f=>free().length>1,p:f=>[45+sb()+S.sec.lv*5+Math.min(20,cnt('shadow')*5),'미르네와 그림자 라미아']},
 name:{n:'이름으로 부르기',c:0,d:'도발합니다. 관계 -20, 위명 +5. 화가 나면 쳐들어옵니다',ok:f=>fm(f)>might()&&!S.raid&&f.pact<S.day,p:f=>[100]}};
const SURE=['gift','spy','name'];
const chance=(f,k)=>f.id==='gol'&&k!=='spy'&&k!=='split'?0:SURE.includes(k)?100:Math.round(cl(DIP[k].p(f)[0],0,95));
function dip(id,k){const f=foe(id),D=DIP[k],n=FD[id].n,e=need(1);if(e)return e;if(f.st!=='free'||!D.ok(f))return E('지금은 할 수 없습니다.');const p=chance(f,k);if(!p)return E('받아들일 가능성이 없습니다.');if(!pay(D.c))return E('마정석이 부족합니다.');S.ap--;secXp(3);
 const ok=R()*100<p,rel=v=>f.rel=cl(f.rel+v,-100,100);let m;
 if(k==='gift'){rel(12);m=`${j(n,'이/가')} 선물을 받았습니다. 관계 +12`}
 else if(k==='spy'){f.spy=S.day+10;m=`${n}: 병력 ${Math.floor(f.num)}, 자주 쓰는 작전 ${TAC[FD[id].tac].n}`}
 else if(k==='name'){rel(-20);add('fame',5);loyAll(1);if(R()<.35+FD[id].ag*.35){S.raid=mkRaid(f);m=`“${FD[id].l}.” 이름을 불린 ${j(FD[id].l,'이/가')} 격노했습니다. 2일 뒤 밤에 쳐들어옵니다.`}else m=`“${FD[id].l}.” 상대의 얼굴이 굳었지만 아무 일도 일어나지 않았습니다.`}
 else if(!ok){if(k==='trib')rel(-15);else if(k==='vassal'||k==='split')rel(-10);else rel(-3);m=k==='split'?`이간질이 들통났습니다. ${n} 관계 -10`:`${j(n,'이/가')} ${j(D.n,'을/를')} 거절했습니다.`}
 else if(k==='trade'){f.trade=1;rel(5);m=`${j(n,'과/와')} 교역을 시작했습니다.`}
 else if(k==='pact'){f.pact=S.day+12;rel(5);m=`${j(n,'과/와')} 12일 불가침을 맺었습니다.`}
 else if(k==='ally'){f.al='me';rel(10);m=`${j(n,'과/와')} 동맹을 맺었습니다.`}
 else if(k==='trib'){f.trib=1;rel(-5);m=`${j(n,'이/가')} 조공을 바치기로 했습니다.`}
 else if(k==='vassal'){mkVassal(f);m=`${j(n,'이/가')} 흑린궁의 봉신이 되었습니다!`}
 else if(k==='split'){const o=pick(free().filter(x=>x!==f));clash(f,o);m=`${j(n,'과/와')} ${j(FD[o.id].n,'이/가')} 맞붙었습니다.`;if(f.al&&f.al!=='me'){const p=foe(f.al);m+=` ${j(FD[p.id].n,'과/와')}의 동맹도 깨졌습니다.`;p.al=null;f.al=null}if(S.raid&&S.raid.id===id){S.raid=null;m+=' 침입할 겨를이 없어졌습니다.'}}
 log(m,ok?'g':'r');if(S.raid&&f.id===S.raid.id&&(f.pact>=S.day||f.st!=='free')){S.raid=null;m+=' 예정된 침입도 취소되었습니다.'}check();return ok?{ok:m}:{no:m}}
const mkVassal=f=>{f.st='vassal';f.trade=f.trib=0;add('fame',10);for(const s of S.spec)if(s.at===f.id)s.at=null};
function clash(a,b){const w=R()*(a.num+b.num)<a.num?a:b,l=w===a?b:a;l.num=Math.max(4,l.num*.75);w.num=Math.max(4,w.num*.9);log(`${j(FD[w.id].n,'이/가')} ${j(FD[l.id].n,'과/와')} 싸워 이겼습니다.`)}
const mkRaid=f=>S.act>=2?raid2(f):({id:f.id,day:S.day+2,num:Math.max(3,Math.round(Math.min(f.num*(.4+R()*.25),5+S.day*.85))),boss:R()<.25&&S.day>15});

// ---------- 사건 ----------
const loseW=()=>{const L=S.ws.filter(w=>!w.r),w=pick(L.length?L:S.ws);S.ws.splice(S.ws.indexOf(w),1);sync();log(`일꾼 ${j(w.n,'을/를')} 갱도에서 잃었습니다.`,'r');return w};
function explore(){const e=need(1);if(e)return e;S.ap--;secXp(2);S.ev.unshift({t:S.act===4&&S.flag.sky&&S.wr&&S.wr.ph>1&&Tales.surf?Tales.surf():pick(['vein','vein','camp','ruin','egg','beast','shop'])});return{}}
const event=()=>S.ev[0]?Tales.EV[S.ev[0].t](S.ev[0].a):null;
function choose(i){const e=S.ev.shift(),o=Tales.EV[e.t](e.a).o[i],m=o[2]();if(e.t!=='bond')log(m);check();return m}
const loyal=()=>free().filter(f=>f.id!=='har'&&(fearOf(f)>=75||f.rel>=45));

// ---------- 하루 넘기기 ----------
const raidDue=()=>S.raid&&S.raid.day<=S.day;
function check(){const r=myRank();if(S.act===2){if(!S.won2&&!free().length)S.won2=1}
 if(!S.ph){if(S.act<2&&r===1&&S.day>=10){S.ph=1;S.best=1;S.ev.push({t:'hege'})}else if(r<S.best&&r>1){S.best=r;S.ev.push({t:'rank',a:r})}}
 // 추월한 순간: 호칭이 바뀌거나 무례를 저지릅니다
 for(const f of free())if(!f.over&&f.id!=='gol'&&might()>fm(f)*1.05&&S.day>3){f.over=1;S.ev.push({t:['orc','har','und','pal','vam'].includes(f.id)?'rude':'bow',a:f.id})}
 if(S.ph&&!S.won&&!free().length&&!S.ev.some(e=>e.t==='hege')){S.won=1;if(S.raid&&S.raid.id==='all')S.raid=null}
 if(S.raid&&S.raid.id==='all'&&!S.raid.ids.some(i=>foe(i).st==='free'))S.raid=null}
function next(){
 if(S.act>=2)night2();if(S.act===3)night3();for(const f of free()){f.num+=S.act===3?0:S.act===2&&!outer(f)?-Math.max(0,f.num-6)*.025:S.act===2&&f.num>f.n0*1.25?0:S.act===2?f.n0*.012*(.4+.2*regs(f.id).length)*(.6+R()*.8):FD[f.id].g*(.6+R()*.8);f.fear=Math.max(0,f.fear-1);if(f.trade&&f.rel<50)f.rel+=.7;if(f.trade&&f.rel<-20){f.trade=0;log(`${j(FD[f.id].n,'이/가')} 교역을 끊었습니다.`,'r')}if(f.trib&&fearOf(f)<35){f.trib=0;log(`${j(FD[f.id].n,'이/가')} 조공을 거부합니다.`,'r')}}
 for(const s of S.spec){if(s.at){const f=foe(s.at);if(f.st==='free')f.rel=cl(f.rel+1.2,-100,80);else if(!(S.f1.includes(f)&&(f.st==='vassal'||f.st==='rebel'))){s.at=null;s.host=0}}}
 for(const f of S.foe)if(f.st==='vassal'&&f.num<20)f.num+=.12;
 const L=free();if(L.length>1&&R()<.2){const a=pick(L);clash(a,pick(L.filter(x=>x!==a)))}
 S.day++;S.ap=apMax();if(ms('heart',2))for(const m of[...S.men,...S.ws])m.loy=Math.min(100,m.loy+.6);S.talked=0;S.guid=0;S.wtalk=0;S.bond.talk=0;S.forge=0;S.lord.fat=Math.max(0,S.lord.fat-rest());S.lord.out=0;S.core=Math.min(100,S.core+4);
 for(const m of S.men){if(m.hurt)m.hurt--;m.xp+=.6+S.rm.train*.7;if(m.t>1&&m.lv<10&&R()<.05*S.rm.train)m.lv++}
 for(const w of S.ws){if(w.job)w.sk=Math.min(100,w.sk+(w.r?4:3)+(ms('home',4)?2:0));w.loy=Math.min(100,w.loy+.4)}
 if(S.sec.lv>1&&S.auto.job)assign();
 const i=income();i.over={};for(const k of['gem','mana']){const b=S[k];add(k,i[k]);i.over[k]=Math.max(0,i[k]-(S[k]-b))}S.food+=i.net;
 if(S.food<0){S.food=0;loyAll(-6);log('식량이 떨어져 모두가 굶주렸습니다. 충성도가 떨어집니다.','r')}else S.food=Math.min(S.food,cap());
 for(const m of S.men.slice())if(m.loy<12&&m.t<2&&R()<.35){S.men.splice(S.men.indexOf(m),1);log(`${title(m)} ${j(m.n,'이/가')} 밤사이 흑린궁을 떠났습니다.`,'r')}
 {const g=S.gem,m=S.mana;if(S.sec.lv>1&&S.auto.build)autoBuild();i.used={gem:g-S.gem,mana:m-S.mana}}if(S.ct&&S.ct.wed===1){i.dow=Math.round(i.gem*.4);S.gem=Math.max(0,S.gem-i.dow)}secXp(2);bondAdd(.35);
 if(!S.raid&&S.act<5&&S.day>=4&&!S.ph&&!(S.ct&&S.ct.peace>S.day)){let c=[];for(const f of free())if(f.pact<S.day||(f.id==='und'&&R()<.04)){if(f.al==='me'||(S.act===2&&!front(f).length))continue;const t=cl(fm(f)/might(),.3,1.6),p=.045*FD[f.id].ag*t*(1-f.rel/60)*(f.trade||f.trib?.4:1);if(R()<p)c.push(f)}
  if(c.length){const f=pick(c);if(f.pact>=S.day){f.pact=0;log(`${j(FD[f.id].n,'이/가')} 불가침을 깼습니다!`,'r')}S.raid=mkRaid(f)}
  else if(S.act===4){if(R()<.14&&S.wr&&S.wr.ph>1&&!S.wr.end)S.raid={id:'hum',k4:1,day:S.day+2,num:Math.max(6,Math.round(S.wr.pow*.24/80))}}
  else if(S.day===4||R()<.09)S.raid={id:'hum',day:S.day+(S.day===4?1:2),num:Math.round(3+Math.min(S.day,90)*(S.act>=2?.5:.28))};
  if(S.raid)log(`${S.raid.day-S.day}일 뒤 밤, ${j(raidName(S.raid),'이/가')} 쳐들어올 조짐입니다.`,'r')}
 if(!S.ev.length&&S.day>2){if(S.act<2&&S.day>9&&!S.flag.lure&&foe('har').st==='free'&&R()<.12){S.flag.lure=1;S.ev.push({t:'lure',a:'har'})}
  else if(S.act<3&&R()<.3){const L=free().filter(f=>f.id!=='gol'),o=L.filter(f=>!f.trib&&f.id!=='har'&&fearOf(f)>=60),d=L.filter(f=>fm(f)>might()*1.3&&f.rel<20&&f.pact<S.day),t=L.filter(f=>!f.trade&&f.rel>=12);
  if(o.length)S.ev.push({t:'offer',a:pick(o).id});else if(t.length&&R()<.5)S.ev.push({t:'deal',a:pick(t).id});else if(d.length)S.ev.push({t:'demand',a:pick(d).id})}}
 check();return i}
// ---------- 2막: 구역, 동맹, 영지, 침식 ----------
const regs=o=>Object.keys(REG).filter(k=>S.reg[k]===o);
const mineR=k=>S.reg[k]==='me'||(S.reg[k]&&foe(S.reg[k]).st==='vassal');
const near=k=>REG[k].a.some(mineR);
const outer=f=>Math.max(0,regs(f.id).length-1);
const canReach=f=>S.act>=3?false:S.act!==2||near(f.id);
const front=f=>regs('me').filter(k=>REG[k].a.some(a=>S.reg[a]===f.id));
const withAl=(f,L)=>{const a=f.al&&f.al!=='me'&&foe(f.al);return a&&a.st==='free'?L.concat(sideFoe(a.id,Math.max(2,Math.round(a.num*.15)),0,1.1)):L};
const myAl=id=>S.act===2?S.foe.filter(f=>f.st==='free'&&f.al==='me'&&f.id!==id).flatMap(f=>Array.from({length:Math.max(2,Math.round(f.num*.15))},()=>mk(FD[f.id].u))):[];
const garr=k=>{const o=S.reg[k];return o?Math.max(3,Math.round(foe(o).num*.24)):S.wild+Math.floor((S.day-S.d2)*.15)};
function regB(k,ids,tac){const o=S.reg[k],n=garr(k);return B0(S.men.filter(m=>!m.hurt&&ids.includes(m.id)).map(m=>manU(m)),o?sideFoe(o,n,0,1.1):Array.from({length:n},()=>mk('ghost')),{tm:tac,te:o?guess(FD[o].tac):pick(Object.keys(TAC)),id:o||'wild',rid:k,kind:'reg'})}
const oddsReg=(k,ids,tac,L)=>odds(()=>regB(k,ids,tac),L,24);
function attackReg(k,ids,tac){const o=S.reg[k],e=need(1);if(e)return e;if(o==='me'||mineR(k))return E('이미 우리 구역입니다.');if(o&&k===o)return E('본거지는 원정으로 무너뜨려야 합니다.');if(!near(k))return E('우리 땅과 맞닿은 구역만 공격할 수 있습니다.');S.ap--;if(o)breach(foe(o));return{b:regB(k,ids,tac)}}
function afterReg(b){const k=b.rid,o=S.reg[k],r=settle(b),n=REG[k].n;if(o){const f=foe(o);f.num=Math.max(3,f.num-b.en.filter(u=>u.hp<=0).length);f.rel=cl(f.rel-12,-100,100)}
 if(r.win){S.reg[k]='me';add('fame',4);if(o){foe(o).fear=cl(foe(o).fear+6,0,60);foe(o).num*=.96}log(`${j(n,'을/를')} 점령했습니다. ${RT[REG[k].t].d}`,'g');if(S.raid&&S.raid.id===o&&!S.raid.reg&&!front(foe(o)).length)S.raid=null;if(k==='l'&&!S.flag.trace){S.flag.trace=1;S.ev.push({t:'trace'})}}else log(`${n} 점령에 실패했습니다.`,'r');check();return r}
const raid2=f=>{if(S.f1.includes(f))return{id:f.id,day:S.day+2,num:Math.max(6,Math.round(f.num)),boss:1};if(S.act===3)return{id:f.id,day:S.day+2,num:Math.max(4,Math.round(f.num*(.24+R()*.1))),boss:R()<.25};const F0=front(f),c=F0.filter(k=>k!=='home'),reg=c.length&&(!F0.includes('home')||R()<.7)?pick(c):undefined;return{id:f.id,day:S.day+2,num:Math.max(4,Math.round(f.num*(reg?.28+R()*.14:.38+R()*.2))),boss:!reg&&R()<.3,reg}};
// 침식: 핵의 힘을 쓸수록 쌓이고, 가득 차면 미르네와의 기억 하나가 흐려집니다
function erode(n){S.ero=Math.min(100,S.ero+n);if(S.ero<100)return;const c=[];for(let i=2;i<=S.bond.st;i++)if(!S.mem.includes(i))c.push(i);S.ero=45;const kid=!S.flag.kid&&!S.mem.includes(1);if(kid)S.flag.kid=1;if(!c.length&&!kid)return;if(ms('heart',5)&&S.day>=(S.sec.save||0)){S.sec.save=S.day+10;log('기억이 흐려지려는 순간, 미르네가 적어 둔 하루를 읽어 주었습니다. 아무것도 잃지 않았습니다.','g');return}const id=kid?1:pick(c);S.mem.push(id);S.memN=(S.memN||0)+1;S.memDay=S.day;S.ev.push({t:'mem',a:id});log('카엔의 기억 하나가 흐려졌습니다.','r')}
// 미르네와 함께 겪은 일. 진엔딩은 숫자가 아니라 이것을 봅니다
// 미르네의 기록장: 플레이어가 실제로 고른 말과 구한 이름을 남깁니다. 5막에서 그대로 읽어 줍니다.
// k: night 밤의 대답, pick 중요한 선택, save 구한 병사, fall 떠난 병사, hero 각성, up 승급, talk 병사와의 대화
const note=(k,a,b)=>{const L=S.dia;if(['save','fall','talk'].includes(k)&&L.filter(x=>x.k===k).length>=24){const i=L.findIndex(x=>x.k===k);L.splice(i,1)}if(k==='night'&&L.filter(x=>x.k===k).length>=40)L.splice(L.findIndex(x=>x.k===k),1);L.push({d:S.day,c:S.act,k,a,b})};
const VOW={stair:'계단에 나란히 앉은 밤',trace:'전 주인의 일지를 함께 읽은 날',bell:'종탑에서 전 주인을 떠나보낸 날',mem:'흐려진 기억을 함께 되찾은 밤',jar:'옛 미르네가 담긴 병을 찾아 준 날',ball:'가면을 벗고 손을 내민 밤',door:'문 앞에서 다시 만난 새벽',sky:'처음 하늘을 본 날'};
const vow=k=>{if(!S.vow.includes(k)){S.vow.push(k);log(`함께 겪은 일: ${VOW[k]}`,'g')}};
const calmN=()=>2+S.bond.st+(ms('heart',4)?6:0);
const calm=()=>{if(S.act>=2)S.ero=Math.max(0,S.ero-calmN());if(S.ct&&S.ct.wed===1)S.ct.charm=Math.max(0,S.ct.charm-(9+S.bond.st))};
const blur=()=>S.mem.filter(x=>!S.sold.includes(x)),recall=()=>S.act>=2&&S.ero<=35&&S.day>=S.memDay+3?blur()[0]||0:0;
// 1층 영지: 0 관대하게, 1 보통, 2 무겁게
function fief(id,p){const f=foe(id);if(f.st==='vassal')f.pol=p;return{}}
function aid(id){const f=foe(id);if(f.st!=='vassal')return E('지금은 부를 수 없습니다.');if((f.aid||0)>S.day)return E(`${f.aid-S.day}일 뒤에 다시 부를 수 있습니다.`);const n=Math.min(3,armyMax()-armyN());if(n<1)return E('병력이 가득 찼습니다.');for(let i=0;i<n;i++){const m=mkMan(FD[id].u,55);m.t=1;S.men.push(m)}f.aid=S.day+8;f.un=Math.min(100,f.un+14);log(`${FD[id].n}에서 지원군 ${n}명이 내려왔습니다.`,'g');return{ok:`정예 ${UNIT[FD[id].u].n} ${n}명이 합류했습니다.`}}
function night2(){const r=regs('me').map(k=>REG[k].t);lordXp(6*r.filter(t=>t==='ruin').length);
 unrest();
 if(S.act!==2)return;const L=free();for(const f of L){if(f.al&&f.al!=='me'&&(foe(f.al).st!=='free'||R()<.025)){const p=foe(f.al);p.al=null;f.al=null}}
 if(L.length>2&&R()<.05){const c=L.filter(f=>!f.al&&f.id!=='gol');if(c.length>1){const a=pick(c),b=pick(c.filter(x=>x!==a));a.al=b.id;b.al=a.id;log(`${j(FD[a.id].n,'과/와')} ${j(FD[b.id].n,'이/가')} 동맹을 맺었습니다.`,'r')}}
 if(L.length&&R()<.3){const a=pick(L),t=regs(a.id).flatMap(k=>REG[k].a).filter(k=>{const o=S.reg[k];return o!==a.id&&o!=='me'&&REG[k].t!=='cap'&&(!o||(foe(o).st==='free'&&foe(o).al!==a.id&&foe(o).num<a.num*1.2))});if(t.length){const k=pick(t),o=S.reg[k];S.reg[k]=a.id;if(o)foe(o).num*=.97;log(`${j(FD[a.id].n,'이/가')} ${o?FD[o].n+'의 ':''}${j(REG[k].n,'을/를')} 차지했습니다.`)}}
 const d=S.day-S.d2;if(d>=3&&!S.flag.ish&&foe('pal').st==='free'){S.flag.ish=1;S.ev.push({t:'ish',a:'pal'})}if(d>=16&&!S.flag.trace){S.flag.trace=1;S.ev.push({t:'trace'})}}
function descend(){if(S.act===2||!S.won)return E('아직 내려갈 수 없습니다.');const M=might();S.f1=S.foe.map(f=>({...f,trade:0,trib:0,pact:0,pol:1,un:15,aid:0}));homeEnv();
 S.foe=FOE2.map(f=>{const n=(Math.max(260,M)*f.k*2.05-20)/UNIT[f.u].v;return{id:f.id,num:n,n0:n,rel:f.id==='pal'?-20:f.id==='min'?5:-5,fear:0,st:'free',pact:0,trade:0,trib:0,spy:0,over:0,al:null}});
 S.reg=Object.fromEntries(Object.values(REG).map(r=>[r.id,r.o]));S.wild=Math.round(cl(M/38,8,30));S.act=2;S.ph=0;S.best=6;S.raid=null;S.pend=null;S.d2=S.day;S.ero=0;S.mem=[];S.fame=Math.round(S.fame*.5);S.ev=S.ev.filter(e=>e.t==='bond'||e.t==='sec');log('가라앉은 도시로 내려왔습니다.','g');return{ok:1}}
// 비서의 추천
// ---------- 3막: 회의와 표결, 약점과 빚, 결투, 혼담 ----------
const MOT=[{id:'path',n:'흑린궁의 의석',d:'회의에 자리를 얻습니다. 우리 표 +2',need:8},{id:'path',n:'변경의 통수권',d:'심연의 군대를 지휘합니다. 병력 한도 +8',need:36},{id:'path',n:'즉위',d:'백 년간 비어 있던 왕좌에 앉습니다',need:62}];
const SIDE={tax:{n:'공물 감면',d:'다음 회의까지 마정석 생산 +30%',need:14},truce:{n:'심연의 평화령',d:'다음 회의까지 침입과 반란이 일어나지 않고, 모든 봉신의 불만 -20',need:14}};
const agenda=k=>k==='path'?MOT[Math.min(2,S.ct.m)]:SIDE[k];
const house=id=>FD[id].w-(S.ct.shame[id]>S.day?1:0)-(id==='bel'&&S.ct.expo&&!S.fr.includes('bel')?3:0);
const score=id=>{const f=foe(id);return Math.round(f.rel+fearOf(f)*.3+envoys().filter(s=>s.at===id).length*8+(id==='gra'?S.ct.wins*8:0)+(S.ct.deb&&S.ct.deb.b[id]||0))};
const needOf=(id,k)=>agenda(k).need+FD[id].need;
const vote=(id,k)=>S.ct.use[id]||S.fr.includes(id)?1:id==='nok'&&(S.ct.wed===1||S.ct.wed===2)?1:score(id)>=needOf(id,k)?1:0;
const tally=k=>{let y=S.ct.m>0?2:0,n=0;for(const f of S.foe)vote(f.id,k)?y+=house(f.id):n+=house(f.id);return{y,n,ok:y>n}};
const councilDue=()=>S.act===3&&S.ct&&!S.ct.crown&&S.day>=S.ct.next;
function lever(id,k){const c=S.ct,f=foe(id);if(c.use[id]===k){delete c.use[id];return{}}if(!f[k])return E('쓸 수 있는 것이 없습니다.');c.use[id]=k;return{}}
function council(k){const c=S.ct,A=agenda(k),t=tally(k),r={ok:t.ok,y:t.y,n:t.n,A,k,m:c.m,votes:S.foe.map(f=>[f.id,vote(f.id,k),house(f.id)])};
 for(const id in c.use){const f=foe(id);f[c.use[id]]--;if(c.use[id]==='sec')f.rel=cl(f.rel-18,-100,100)}c.use={};c.n++;c.next=S.day+7;c.last=S.day;c.deb=null;c.hint={};moods();
 if(c.wed===1&&c.cmd&&c.cmd!==k){r.defy=1;add('fame',-15);loyAll(-3);c.charm=cl(c.charm+12,0,100);const L=S.men.filter(m=>m.t<2).slice(0,2);for(const m of L)S.men.splice(S.men.indexOf(m),1);r.left=L.map(m=>m.n)}
 if(t.ok){add('fame',6);if(k==='tax')c.tax=c.next;if(k==='truce'){c.peace=c.next;for(const f of vassals())f.un=Math.max(0,f.un-20);if(S.raid&&!S.raid.rev)S.raid=null}if(k==='path'){c.m++;if(c.m===2)S.ev.push({t:'leak'});if(c.m===3)c.crown=1}log(`회의: “${A.n}” 통과 (${t.y} 대 ${t.n})`,'g')}
 else{add('fame',-4);log(`회의: “${A.n}” 부결 (${t.y} 대 ${t.n})`,'r')}
 r.fr=S.foe.filter(f=>S.fr.includes(f.id)).map(f=>f.id);if(c.wed===1)c.cmd=c.m<2&&R()<.5?'path':pick(['tax','truce']);
 if(c.n===1&&!c.wed)S.ev.push({t:'prop',a:'nok'});secXp(8);check();return r}
// ---------- 밤의 궁정: 하루에 한 곳. 만난 주인의 마음을 읽어 두면 회의에서 쓸 수 있습니다 ----------
const STY=['rule','power','deal','heart'],TASTE={bel:'rule',gra:'power',iol:'deal',nok:'heart'},PLACES=['garden','library','gallery','cellar','shop'],PHOME={bel:'library',gra:'cellar',iol:'shop',nok:'garden'};
const moods=()=>{S.ct.mood={};for(const f of S.foe)S.ct.mood[f.id]=R()<.4?TASTE[f.id]:pick(STY)};
function courtInit(){Object.assign(S.ct,{sp:{},sl:{},hint:{},last:S.day,nt:-1,bl:0,deb:null,op:-1});moods()}
// 그날 누가 어디에 있는지. 같은 날에는 다시 열어도 같습니다
const hsh=(a,b)=>{let x=(a*7919+b*104729+S.d3*31)|0;x^=x>>>13;x=Math.imul(x,1274126177);return((x^x>>>16)>>>0)/4294967296};
// 미르네와 정원을 걷는 밤: 아직 걷지 않았다면 사흘마다 정원이 비어 있습니다
const walkDay=()=>!S.ct.wk&&S.day>S.d3+1&&(S.day-S.d3)%3===0;
function courtMap(){const M={},ids=S.foe.map(f=>f.id).sort((a,b)=>hsh(S.day,a.charCodeAt(0))-hsh(S.day,b.charCodeAt(0)));const wk=walkDay();ids.forEach((id,i)=>{let p=PHOME[id];if(M[p]||wk&&p==='garden'||hsh(S.day,50+i)>.62){const F=PLACES.filter(q=>!M[q]&&!(wk&&q==='garden'));p=F[Math.floor(hsh(S.day,90+i)*F.length)]}M[p]=id});return M}
const nightOk=()=>S.act===3&&S.ct&&!S.won3&&S.ct.nt!==S.day;
// 주인의 이야기: 1장은 언제든, 2장은 첫 회의 뒤, 3장은 두 안건을 통과한 뒤
function storyNeed(id){const c=S.ct,n=c.sp[id]||0;if(n>=3)return'끝까지 들었습니다';if(id==='nok'&&n>0&&c.wed===1)return'부부인 동안에는 속마음을 말하지 않습니다';if(n===1&&!c.n)return'첫 회의 뒤에 이어집니다';if(n===1&&id==='nok'&&!(c.q||c.wed===2))return'녹티아가 가면을 벗은 뒤에 이어집니다';if(n===2&&c.m<2)return'통수권을 얻은 뒤에 이어집니다';if(n===2&&id==='bel'&&(c.ev<2||S.ev.some(e=>e.t==='traitor')))return'배신의 증거를 찾은 뒤에 이어집니다';if(S.day<(c.sl[id]??-9)+2)return'이틀 뒤에 이어집니다';return''}
const storyOk=id=>!storyNeed(id);
function courtGo(p){if(!nightOk())return E('오늘 밤은 이미 궁정을 거닐었습니다.');const c=S.ct,id=courtMap()[p];c.nt=S.day;secXp(3);if(!c.mood)moods();if(!id&&p==='garden'&&!c.wk){c.wk=1;bondAdd(6);S.ero=Math.max(0,S.ero-10);return{k:'empty',g:'rest',walk:1}}if(!id){const F=S.foe.filter(f=>!c.hint[f.id]&&!S.fr.includes(f.id)),r=R();if(F.length&&r<.55){const f=pick(F);c.hint[f.id]=c.mood[f.id];return{k:'empty',g:'hint',id:f.id,st:c.mood[f.id]}}if(r<.8){const f=pick(S.foe.filter(f=>f.sec<2));if(f){f.sec++;return{k:'empty',g:'sec',id:f.id}}}bondAdd(3);S.ero=Math.max(0,S.ero-6);return{k:'empty',g:'rest'}}
 const f=foe(id);if(storyOk(id))return{k:'story',id,n:(c.sp[id]||0)+1};f.rel=cl(f.rel+6,-100,100);c.hint[id]=c.mood[id];return{k:'meet',id,st:c.mood[id]}}
function storyDone(id,v=0){const c=S.ct,f=foe(id);c.sp[id]=(c.sp[id]||0)+1;c.sl[id]=S.day;f.rel=cl(f.rel+12+v,-100,100);c.hint[id]=c.mood[id];if(c.sp[id]===3&&!S.fr.includes(id)){S.fr.push(id);log(`${j(FD[id].l,'이/가')} 흑린궁의 벗이 되었습니다. 회의에서 언제나 우리 편에 섭니다.`,'g');return 1}return 0}
// ---------- 회의의 발언: 세 번까지. 상대가 듣고 싶어 하는 말을 골라야 합니다 ----------
const debTurns=3;
function debStart(k){S.ct.deb??={k,r:0,b:{},c:{}};S.ct.deb.k=k;return S.ct.deb}
const debOk=id=>{const d=S.ct.deb;return(!d||d.r<debTurns&&(d.c[id]||0)<2)&&!S.fr.includes(id)&&!S.ct.use[id]&&house(id)>0};
function debSay(id,st){const c=S.ct,d=c.deb,f=foe(id),m=c.mood[id];if(!d||!debOk(id))return E('더 발언할 수 없습니다.');let v,q;if(st==='sec'){if(!f.sec)return E('쥐고 있는 약점이 없습니다.');f.sec--;f.rel=cl(f.rel-10,-100,100);v=28;q=3}else if(st===m){v=15;q=2}else if(st===TASTE[id]){v=5;q=1}else{v=-6;q=0}
 d.b[id]=(d.b[id]||0)+v;d.r++;d.c[id]=(d.c[id]||0)+1;const o=[];if(st!=='sec')for(const g of S.foe)if(g.id!==id&&TASTE[g.id]===st&&q>0){d.b[g.id]=(d.b[g.id]||0)+4;o.push(g.id)}c.mood[id]=pick(STY.filter(x=>x!==m));delete c.hint[id];return{v,q,o}}
// 회의를 앞당깁니다
const conveneIn=()=>Math.max(0,S.ct.last+5-S.day),canConvene=()=>S.act===3&&S.ct&&!S.ct.crown&&S.day<S.ct.next&&!conveneIn();
function convene(){const e=need(1);if(e)return e;if(!canConvene())return E(`${conveneIn()}일 뒤부터 소집할 수 있습니다.`);const c=S.ct;S.ap--;c.next=S.day;if(c.tax>S.day)c.tax=S.day;if(c.peace>S.day)c.peace=S.day;log('카엔이 회의를 앞당겨 소집했습니다.');return{ok:1}}
// 하루의 궁정 활동
const CT={
 visit:{n:'알현한다',d:f=>`관계 +10`,c:f=>['gem',70],ok:f=>1,p:f=>100},
 favor:{n:'부탁을 들어준다',d:f=>`${FD[f.id].fav[0]}. 빚 +1`,c:f=>[FD[f.id].fav[1],FD[f.id].fav[2]],ok:f=>f.debt<2,p:f=>100},
 dig:{n:'약점을 찾는다',d:f=>f.id==='bel'&&S.ct.m>1&&!S.ct.expo?'약점 +1, 배신의 증거를 찾음':'약점 +1. 들키면 관계 -8',c:f=>['gem',50],ok:f=>f.sec<2||(f.id==='bel'&&S.ct.m>1&&!S.ct.expo),p:f=>Math.round(cl(42+sb()+Math.min(20,cnt('shadow')*5)-(f.id==='bel'?8:0),10,95))}};
function court(id,k){const f=foe(id),A=CT[k],e=need(1);if(e)return e;if(!A.ok(f))return E('지금은 할 수 없습니다.');const[r,n]=A.c(f);if(S[r]<n)return E(`${RES[r]}이 부족합니다.`.replace('마력이','마력이').replace('식량이','식량이'));S[r]-=n;S.ap--;secXp(3);const N=FD[id].l;
 if(k==='visit'){f.rel=cl(f.rel+10,-100,100);const m=`${j(N,'을/를')} 알현했습니다. 관계 +10`;log(m);return{ok:m}}
 if(k==='favor'){f.debt++;f.rel=cl(f.rel+4,-100,100);const m=`${j(N,'이/가')} 흑린궁에 빚을 졌습니다.`;log(m,'g');return{ok:m}}
 if(R()*100<A.p(f)){f.sec=Math.min(2,f.sec+1);let m=`${N}의 약점을 하나 잡았습니다.`;if(id==='bel'&&S.ct.m>1&&!S.ct.expo){S.ct.ev++;m+=` 배신의 증거 ${S.ct.ev}/2`;if(S.ct.ev>=2)S.ev.push({t:'traitor',a:'bel'})}log(m,'g');return{ok:m}}
 f.rel=cl(f.rel-8,-100,100);const m=`염탐이 들켰습니다. ${N} 관계 -8`;log(m,'r');return{no:m}}
// 결투: 이름 있는 병사 한 명의 싸움
// 결투: 상대를 세 명 중에서 고릅니다. 실력은 처음 결투장을 연 날의 우리 병사들을 기준으로 정해지고, 이길 때마다 그 상대가 조금 강해집니다
const DUEL=[{n:'견습 기사',d:'위명 +4, 관계 +3',hurt:2,fame:4,lose:-2},{n:'가문의 기사',d:'위명 +10, 두려움 +10, 8일 동안 표 -1',hurt:4,fame:10,lose:-6},{n:'가문의 최강자',d:'위명 +20, 두려움 +15, 14일 동안 표 -1, 약점 +1',hurt:6,fame:20,lose:-10}];
const dPow=m=>{const x=manU(m);return x.atk*x.hit*x.max},duelL=()=>S.men.filter(m=>!m.hurt&&(LAMIA.includes(m.k)||m.t>0)).sort((a,b)=>dPow(b)-dPow(a)).slice(0,8);
function duelBase(){const c=S.ct;if(!c.db){const L=S.men.filter(m=>LAMIA.includes(m.k)||m.t>0).map(dPow).sort((a,b)=>b-a),g=S.men.filter(m=>m.t>=3&&m.t<4).map(dPow).sort((a,b)=>b-a),top=L[0]||1e5,mid=g.length?g[(g.length-1)>>1]:top*.45,lo=g.length>1?g[g.length-1]:mid*.6;c.db=[Math.min(lo,mid*.75)*1.02,mid*1.28,Math.max(top*1.3,mid*1.7)]}return c.db}
const dWait=m=>Math.max(0,(m.dr||0)-S.day);
function duelB(id,mid,t=1){const m=man(mid),me=manU(m),u=FD[id].u,n=S.ct.duels[id+t]||0,q=({bel:.92,gra:1.1,iol:.85,nok:1})[id]*(1+n*.12)*duelBase()[t],r=()=>.66+R()*.68,hp=Math.sqrt(q*7);me.atk*=r();return B0([me],[mk(u,{n:FD[id].l+'의 '+DUEL[t].n.replace('가문의 ',''),boss:id,atk:q/hp*r(),hit:1,hp:Math.round(hp)})],{tm:'hold',te:'hold',kind:'duel',duel:1,id,t})}
function duel(id,mid,t=1){const m=man(mid);if(dWait(m))return E(`${dWait(m)}일 더 쉬어야 합니다.`);const e=need(1);if(e)return e;S.ap--;return{b:duelB(id,mid,t)}}
function afterDuel(b,mid){const id=b.id,t=b.t??1,D=DUEL[t],m=man(mid),f=foe(id),c=S.ct,w=b.end>0;m.war++;m.dr=S.day+4;if(w){c.duels[id+t]=(c.duels[id+t]||0)+1;c.wins++;add('fame',D.fame);if(t){c.shame[id]=Math.max(c.shame[id]||0,S.day+(t>1?14:8));f.fear=cl(f.fear+(t>1?15:10),0,60)}if(t>1)f.sec=(f.sec||0)+1;f.rel=cl(f.rel+(id==='gra'?[6,14,24][t]:[3,-6,-8][t]),-100,100);loyAdd(m,[5,8,12][t]);if(m.t>1&&m.lv<10)m.lv++;m.xp+=[10,20,35][t];log(`${j(m.n,'이/가')} ${FD[id].l}의 ${j(D.n.replace('가문의 ',''),'을/를')} 꺾었습니다.`,'g')}else{m.hurt=D.hurt;add('fame',D.lose);if(id==='gra')f.rel=cl(f.rel+4,-100,100);log(`${j(m.n,'이/가')} 결투에서 졌습니다.`,'r')}secXp(5);check();return{win:w,m,t}}
function sellMem(){const c=[];for(let i=2;i<=S.bond.st;i++)if(!S.mem.includes(i))c.push(i);if(!c.length)return E('팔 수 있는 기억이 없습니다.');const id=pick(c),f=foe('iol');S.mem.push(id);S.sold.push(id);S.memN=(S.memN||0)+1;S.memDay=S.day;f.debt=(f.debt||0)+2;f.rel=cl(f.rel+25,-100,100);S.gem+=400;S.ev.push({t:'mem',a:id});log('카엔이 기억 하나를 이올레에게 팔았습니다.','r');return{ok:'마정석 400과 이올레의 빚 2개를 얻었습니다.'}}
// 기억이 돌아오면 이올레의 병에서도 지웁니다
const unmem=id=>{S.mem=S.mem.filter(x=>x!==id);S.sold=S.sold.filter(x=>x!==id)};
function buyMem(){if(!S.mem.length)return E('되찾을 기억이 없습니다.');if(S.lord.lv<3)return E('카엔의 레벨이 3 이상이어야 합니다.');S.lord.lv--;S.lord.xp=0;const id=S.sold.find(x=>S.mem.includes(x))||S.mem[0];unmem(id);vow('mem');S.ev.push({t:'back',a:id});log('카엔이 싸움의 기억을 내어 주고 잃었던 기억을 되찾았습니다.','g');return{ok:'잃었던 기억을 되찾았습니다. 카엔 레벨 -1'}}
// 혼담
function wed(){const c=S.ct;c.wed=1;c.charm=65;c.cmd=c.m<2?'path':'tax';foe('nok').rel=60;foe('nok').num*=1.6;log('흑린궁이 녹티아 대공가의 봉신이 되었습니다.','r')}
function refuse(){const c=S.ct;c.wed=0;c.no=S.day;vow('door');S.ero=Math.max(0,S.ero-30);bondAdd(15);foe('nok').rel=cl(foe('nok').rel-15,-100,100);add('fame',8);log('카엔이 녹티아의 혼담을 끝까지 거절했습니다.','g')}
const freeB=(ids,tac)=>warB('nok',ids,tac);
const canFree=()=>S.ct&&S.ct.wed===1&&S.ct.charm<=40;
function freedom(ids,tac){const e=need(2);if(e)return e;if(!canFree())return E('매혹이 40 이하일 때만 맞설 수 있습니다.');S.ap-=2;return{b:freeB(ids,tac)}}
function afterFree(b){const r=settle(b),f=foe('nok'),c=S.ct;if(r.win){c.wed=2;vow('door');c.charm=0;c.cmd=null;f.rel=20;f.fear=60;add('fame',25);bondAdd(12);S.ev.push({t:'freed',a:'nok'});log('흑린궁이 독립했습니다!','g')}else{f.num=Math.max(8,f.num-b.en.filter(u=>u.hp<=0&&!u.boss).length*.7);c.charm=cl(c.charm+20,0,100);log('독립 전쟁에서 졌습니다. 매혹이 깊어집니다.','r')}check();return r}
// 대관식: 이름을 바치지 않는 왕에게 왕좌가 맞섭니다
// 벗이 된 주인마다 왕좌의 그림자를 달래고(-9%) 자기 병사를 보냅니다
const throneCut=()=>S.fr.length*.09;
function throneB(ids,tac){const n=Math.round(cl(S.ct.pow*(1-throneCut())/UNIT.shade.v,14,60)),hp=Math.round(4200*(1-throneCut()));return B0(S.men.filter(m=>!m.hurt&&ids.includes(m.id)).map(m=>manU(m)).concat(S.fr.flatMap(id=>[mk(FD[id].u)])),[...Array.from({length:n},()=>mk('shade')),mk('shade',{n:'빈 왕좌',boss:'throne',atk:110,hit:4,hp,w:1.5})],{tm:tac,te:pick(Object.keys(TAC)),kind:'throne',id:'throne'})}
function throne(ids,tac){const e=need(1);if(e)return e;S.ap=0;return{b:throneB(ids,tac)}}
function afterThrone(b){const r=settle(b);if(r.win){S.won3=1;log('카엔이 이름을 가진 채 왕좌에 앉았습니다.','g')}else{S.ct.pow*=.88;log('왕좌의 그림자를 넘지 못했습니다. 그림자도 옅어졌습니다.','r')}return r}
function night3(){const c=S.ct,d=S.day-S.d3;if(c.wed===1){c.charm=Math.min(100,c.charm+6);S.ero=Math.min(95,S.ero+c.charm/30)}
 for(const f of S.foe){if(f.rel>50)f.rel-=.5}
 if(c.no&&!c.q&&S.day>=c.no+2){c.q=1;S.ev.push({t:'queen',a:'nok'})}if(d===1)S.ev.push({t:'store',a:'iol'});if(!c.crown&&c.n&&c.n<3&&c.bl!==c.n&&S.day+1>=c.last+2){c.bl=c.n;S.ev.push({t:'ball'})}}
function ascend(){if(S.act!==2||!S.won2)return E('아직 갈 수 없습니다.');const M=might();S.f1=[...S.f1,...S.foe.map(f=>({...f,al:null,trade:0,trib:0,pact:0,pol:1,un:15,aid:0}))];homeEnv();
 S.foe=FOE3.map(f=>{const n=(Math.max(900,M)*f.k*1.25-20)/UNIT[f.u].v;return{id:f.id,num:n,n0:n,rel:{bel:-15,gra:0,iol:8,nok:5}[f.id],fear:0,st:'free',pact:0,trade:0,trib:0,spy:0,over:1,al:null,sec:0,debt:0}});
 S.act=3;S.ph=0;S.best=1;S.raid=null;S.pend=null;S.d3=S.day;S.fame=Math.round(S.fame*.5);S.ct={next:S.day+6,m:0,n:0,use:{},shame:{},duels:{},wins:0,ev:0,expo:0,wed:0,charm:0,cmd:null,tax:0,peace:0,crown:0,pow:M*1.7};S.fr=[];courtInit();S.ev=S.ev.filter(e=>['bond','sec','mem'].includes(e.t));log('심연의 궁정에 들어섰습니다.','g');return{ok:1}}
const FCT=k=>S.ct&&S.ct[k];
// ---------- 4막: 지상 ----------
const T4={home:'심연의 문',vil:'마을',fort:'요새',camp:'본영',abbey:'수도원',town:'고향',wall:'성벽',gate:'성문',keep:'내성'};
const R4={home:['심연의 문',480,490,'home',0,'v1 v2 f1'],v1:['보리 마을',255,440,'vil',.26,'home h f1'],v2:['포도 마을',705,440,'vil',.28,'home s1 f1'],f1:['강가 요새',480,385,'fort',.42,'home v1 v2 f2 c1'],h:['느릅나무 마을',150,325,'town',.24,'v1 f2'],s1:['흰 수도원',815,325,'abbey',.34,'v2 c1'],f2:['붉은 다리',345,275,'fort',.52,'f1 h w'],c1:['기사단 본영',615,275,'camp',.66,'f1 s1 w'],w:['왕도의 성벽',480,190,'wall',.78,'f2 c1 g'],g:['왕도의 성문',480,125,'gate',.84,'w k'],k:['왕궁 내성',480,58,'keep',1,'g']};
for(const k in R4){const[n,x,y,t,s,a]=R4[k];R4[k]={id:k,n,x,y,t,s,a:a.split(' ')}}
const own4=k=>S.wr&&S.wr.own[k],near4=k=>!own4(k)&&R4[k].a.some(own4);
const CORPS={kob:{n:'피크의 정찰대',d:'적 공격력 -12%'},und:{n:'모르웬의 묘지기',d:'쓰러진 병사의 귀환 +20%'},dwa:{n:'브롬의 공성대',d:'요새와 성에서 적 체력 -20%'},orc:{n:'가르쉬의 선봉',d:'아군 공격력 +14%'},har:{n:'셀리아의 하늘길',d:'적의 10%를 미리 흩어 놓음'},pal:{n:'이슈벨의 백린창',d:'백린 창병 8명이 함께 싸움'},min:{n:'오르둔의 방벽',d:'적 공격력 -15%'},spi:{n:'네브라의 거미줄',d:'적의 작전을 완전히 읽음'},vam:{n:'라드반의 야습',d:'적의 12%를 밤사이 없앰'},gol:{n:'종탑의 울림',d:'적 공격력 -10%, 아군 공격력 +8%'},gra:{n:'그라흐의 용아병',d:'용아병 4명이 함께 싸움'},iol:{n:'이올레의 망각',d:'적 공격력 -10%'},nok:{n:'녹티아의 붉은 달',d:'아군 공격력 +12%, 적 공격력 -8%'}};
const corpsAll=()=>[...S.f1.filter(f=>f.st==='vassal'&&CORPS[f.id]).map(f=>f.id),...S.hs.filter(h=>h.ally).map(h=>h.id)];
const corpsOk=()=>corpsAll().map(id=>({id,wait:Math.max(0,(S.wr.cd[id]||0)-S.day)}));
function withCorps(b,id,t){if(!id)return b;const cut=p=>{let n=Math.floor(b.en.filter(u=>!u.boss).length*p);while(n-->0)b.en.splice(b.en.findIndex(u=>!u.boss),1)},add=(k,n)=>{for(let i=0;i<n;i++)b.me.push(mk(k))};
 if(id==='kob')b.ae*=.88;if(id==='und')b.grave=1;if(id==='dwa'&&['fort','wall','gate','keep','camp'].includes(t))for(const u of b.en)u.hp=u.max=Math.round(u.max*.8);if(id==='orc')b.am*=1.14;if(id==='har')cut(.1);if(id==='pal')add('pale',8);if(id==='min')b.ae*=.85;if(id==='spi')b.te=TAC[b.tm].b;if(id==='vam')cut(.12);if(id==='gol'){b.ae*=.9;b.am*=1.08}if(id==='gra')add('drake',4);if(id==='iol')b.ae*=.9;if(id==='nok'){b.am*=1.12;b.ae*=.92}return b}
const g4=k=>{const w=S.wr,t=R4[k].t;let p=w.pow*R4[k].s;if(['wall','gate','keep'].includes(t)){if(w.terror>=50)p*=.85;if(w.luc&&w.mercy>=40)p*=.82}return Math.round(p)};
function g4B(k,ids,tac,co){const t=R4[k].t,mix={vil:['inf','arch'],town:['inf'],fort:['inf','arch','knight','inf'],camp:['knight','inf','inf','arch'],abbey:['priest','inf','priest'],wall:['arch','inf','arch','knight'],gate:['knight','inf','priest'],keep:['knight','priest','inf']}[t],en=[];let p=g4(k),i=0;while(p>0&&en.length<70){const u=mix[i++%mix.length];en.push(mk(u));p-=UNIT[u].v}
 if(k==='c1')en.push(mk('knight',{n:'에드릭',boss:'edr',atk:120,hit:3,hp:3000,w:1.5}));if(k==='k')en.push(mk('priest',{n:'국왕 알데릭',boss:'ald',atk:130,hit:3,hp:3600,w:1}));
 const te=pick(Object.keys(TAC));return withCorps(B0(S.men.filter(m=>!m.hurt&&ids.includes(m.id)).map(m=>manU(m)),en,{tm:tac,te,kind:'g4',id:k}),co,t)}
function attack4(k,ids,tac,co){const c=['wall','gate','keep','camp'].includes(R4[k].t)?2:1,e=need(c);if(e)return e;if(!near4(k))return E('이어진 길이 없습니다.');S.ap-=c;if(co)S.wr.cd[co]=S.day+4;return{b:g4B(k,ids,tac,co)}}
function after4(b){const k=b.id,r=settle(b),w=S.wr;if(b.grave&&r.dead.length)r.dead=r.dead.filter(d=>{if(R()>.2)return true;r.back++;return false});if(r.win){w.own[k]=1;add('fame',6);log(`${j(R4[k].n,'을/를')} 점령했습니다.`,'g');const t=R4[k].t,e={vil:'vil4',town:'home4',abbey:'abbey',camp:'edric',keep:'register'}[t];if(e)S.ev.push({t:e,a:k});if(k==='f1'&&!S.flag.moon4)S.flag.moon4=1}else{w.pow*=.985;log(`${R4[k].n} 공격에 실패했습니다.`,'r')}check();return r}
// 셀리아: 누가 문을 지키는가
const celiaVar=()=>{const f=foe('har'),st=f?f.st:'gone';if(st==='vassal')return{k:'har',n:'셀리아',u:'harpy',v:'army'};if(st==='absorb'||st==='rebel')return{k:'har',n:'셀리아',u:'harpy',v:'alone'};const p=foe('kob');if(p&&p.st!=='gone'&&p.st!=='rebel')return{k:'kob',n:'피크',u:'kobold',v:'feather'};return{k:'wk',n:(S.ws[0]||{n:'네리'}).n,u:'worker',v:'feather'}};
UNIT.worker={n:'일꾼',atk:10,hp:60,hit:1,w:1,v:1};
function celiaB(){const c=celiaVar(),me=[mk(c.u,{n:c.n,boss:c.k,atk:150,hit:3,hp:2600,w:3})];if(c.v==='army')for(let i=0;i<7;i++)me.push(mk('harpy',{hp:140,atk:30}));return B0(me,Array.from({length:42},(_,i)=>mk(['inf','inf','arch','knight'][i%4])),{tm:'hold',te:'rush',kind:'celia',last:1,def:1})}
const strikeAll=(b,d)=>quake(b,live(b.me)[0],d);
function finish(b){const h=[];b.lord=1;b.skill=0;const u=mk('spear',{...lordU(),hp:5000});b.me.unshift(u);h.push(...quake(b,u,99999));return h}
function ascend4(){if(S.act!==3||!S.won3)return E('아직 갈 수 없습니다.');const M=might();S.hs=S.foe.map(f=>({id:f.id,ally:f.id==='nok'?1:f.id==='gra'?1:f.id==='iol'&&(f.rel>=10||S.fr.includes('iol'))?1:0}));S.foe=[];homeEnv();S.act=4;S.raid=null;S.pend=null;S.d4=S.day;S.ap=apMax();S.wr={ph:0,own:{home:1},pow:M*1.75,mercy:0,terror:0,ed:null,luc:0,cd:{},king:null,end:0};for(const m of S.men)m.hurt=0;S.lord.fat=0;S.lord.out=0;S.ev=S.ev.filter(e=>['bond','sec'].includes(e.t));log('지상의 군대가 심연으로 쳐들어왔습니다.','r');return{ok:1}}
function retakeB(ids,tac,co){const en=[];let p=S.wr.pow*.45,i=0;while(p>0){const u=['inf','arch','inf','knight'][i++%4];en.push(mk(u));p-=UNIT[u].v}return withCorps(B0(S.men.filter(m=>!m.hurt&&ids.includes(m.id)).map(m=>manU(m)).concat(Array.from({length:6},()=>mk('valet'))),en,{tm:tac,te:'rush',kind:'retake',id:'home'}),co,'home')}
function afterRetake(b){const r=settle(b);if(r.win){S.wr.ph=2;log('잿빛 회랑을 되찾았습니다.','g')}else S.wr.pow*=.95;return r}
// ---------- 5막: 심연의 바닥 ----------
const party=()=>S.dp.men.map(man).filter(Boolean),upP=()=>S.dp.men.filter(id=>!S.dp.down.includes(id));
const sendoff=()=>{const vs=S.f1.filter(f=>f.st==='vassal').map(f=>f.id),come=!vs.length?[]:[...vs,...S.hs.filter(h=>h.ally).map(h=>h.id)],lost=S.f1.filter(f=>f.st==='gone'||f.st==='absorb'||f.st==='rebel').map(f=>f.id),ab=S.f1.filter(f=>f.st==='absorb').length;return{come,lost,ab,kind:!vs.length?'none':vs.length>=8||!lost.length?'many':'some'}};
function dive(ids){if(!S.wr||!S.wr.end)return E('아직 내려갈 수 없습니다.');if(ids.length!==6&&ids.length<Math.min(6,fit().length))return E('여섯 명을 골라 주세요.');const so=sendoff();S.act=5;S.raid=null;S.ev=[];S.d5=S.day;S.dp={door:1,men:ids.slice(0,6),down:[],paid:[],gift:so.come.length,ab:so.ab,kind:so.kind,named:[],step:0,phase:0};S.lord.fat=0;S.lord.out=0;log('심연의 바닥으로 내려갑니다.','g');return{ok:1}}
const PRICE={pow:{n:'권능 하나',d:'가장 높은 갈래의 마지막 권능을 내려놓습니다',ok:()=>Object.values(S.lord.sk).some(x=>x>0),f:()=>{const k=Object.keys(S.lord.sk).sort((a,b)=>S.lord.sk[b]-S.lord.sk[a])[0],s=SK[k].s[--S.lord.sk[k]];return`권능 “${s[0]}”이 손에서 빠져나갔습니다.`}},
 man:{n:'병사 한 명의 길',d:'한 명이 여기서 돌아갑니다. 원정대가 줄어듭니다',ok:()=>party().length>2,f:()=>{const m=party().sort((a,b)=>manV(a)-manV(b))[0];S.dp.men=S.dp.men.filter(i=>i!==m.id);S.dp.down=S.dp.down.filter(i=>i!==m.id);S.dp.back=[...(S.dp.back||[]),m.n];return`${j(m.n,'이/가')} 문 앞에 남았습니다. “돌아오실 때까지, 여기 있겠습니다.”`}},
 mem:{n:'기억 하나',d:'미르네와의 기억 하나가 흐려집니다',ok:()=>[1,2,3,4,5].some(i=>i<=S.bond.st&&!S.mem.includes(i)),f:()=>{const c=[1,2,3,4,5].filter(i=>i<=S.bond.st&&!S.mem.includes(i)),i=pick(c);S.mem.push(i);S.memN=(S.memN||0)+1;return`기억 하나가 문 안으로 빨려 들어갔습니다. 무엇이었는지, 카엔은 이미 모릅니다.`}}};
function payDoor(k){const P=PRICE[k];if(!P.ok())return E('내어 줄 수 없습니다.');const m=P.f();S.dp.paid.push(k);log(`문의 값: ${P.n}`);return{ok:m}}
// 상대의 힘을 원정대에 맞춥니다: 이길 확률이 목표에 가장 가까운 수를 고릅니다
function tune(mkB,want,lo=3,hi=46){let a=lo,z=hi;while(a<z){const m=Math.ceil((a+z)/2),q=odds(()=>mkB(m),0,18).p;if(q>=want)a=m;else z=m-1}return a}
const dpMe=()=>{const p=S.dp,L=upP().map(man).filter(Boolean).map(m=>manU(m,1.25));return L};
const lordIn=b=>{const u=mk('spear',lordU());u.atk*=1+.05*S.dp.ab;u.hp=u.max=Math.round(u.max*1.8);b.lord=1;b.skill=skillN();b.me.unshift(u);b.am*=1+.02*S.dp.gift;return b};
function doorB(n,num){const mkB=k=>lordIn(B0(dpMe(),Array.from({length:k},()=>mk('lost')),{tm:'rush',te:pick(Object.keys(TAC)),kind:'door',last:1}));if(!num)num=tune(mkB,{1:96,3:90,5:84,6:82,8:78,9:76}[n]||85);return mkB(num)}
function afterDoor(b){const p=S.dp,r={win:b.end>0,dead:[],back:0,hurt:[],hero:null,saved:0};for(const u of b.me)if(u.id){const m=man(u.id);if(!m)continue;if(u.hp<=0&&!p.down.includes(m.id)){p.down.push(m.id);r.hurt.push(m.n)}else{m.war++;if(m.lv<10&&m.t>1)m.lv++}}lordXp(12);return r}
function mirB(ph,hp){const mkB=h=>lordIn(B0(dpMe(),[...(ph===1?Array.from({length:6},()=>mk('lost')):[]),mk('mirror',{n:ph===1?'얼굴을 빌린 아이':ph===2?'카엔':'이름 없는 아이',boss:'mir',hp:h*400,atk:70+ph*14})],{tm:'rush',te:pick(Object.keys(TAC)),kind:'mirror',last:1,ph}));if(!hp)hp=tune(mkB,{1:82,2:74,3:96}[ph],1,40);const b=mkB(hp);b.hpk=hp;return b}
const trueOk=()=>{const w=S.wr,v=S.vow.length,L=[['잃은 기억을 모두 되찾음',!S.mem.length],['에드릭이 살아 있거나, 그의 이름을 불러 줌',w.ed!=='dead'||S.dp.named.includes('에드릭')],[`미르네와 함께 겪은 일 ${v}/5`,v>=5]];return{L,ok:L.every(x=>x[1])}};
const recalled=()=>S.memN||0;
function regain(k){if(k==='pow'){for(const b in S.lord.sk)S.lord.sk[b]=0;S.mem=[];return'권능이 모두 빠져나갔습니다. 대신, 잃었던 것들이 한꺼번에 돌아왔습니다.'}if(k==='man'){const m=party()[0];if(!m)return'';S.dp.men=S.dp.men.filter(i=>i!==m.id);S.dp.gave=m.n;S.mem=[];return`${j(m.n,'이/가')} 앞으로 나섰습니다. “제 기억을 쓰십시오. 주인님을 모셨던 날들은, 잊어도 몸이 기억할 겁니다.”`}return''}
// 비서의 추천
function advise(){const a=[],i=income(),P=(t,w,tab,at)=>a.push({t,w,tab,at});
 if(S.act===5)return[{t:S.dp.done?'“다녀오셨습니까.”':'“다음 문입니다. 곁에 있겠습니다.”',w:'세력·외교 탭에서 이어집니다',tab:'foes',at:'top'}];
 if(S.act===4&&S.wr){const w=S.wr;if(w.end)P('바닥이 울리고 있습니다, 주인님','준비가 되면 심연의 바닥으로 내려갑니다','foes','btn.d5');else if(w.ph<2)P('잿빛 회랑을 되찾아야 합니다','토벌군이 1층을 점령하고 있습니다','foes','btn.re4');else{const ids=fit().map(m=>m.id),k=Object.keys(R4).filter(near4).sort((x,y)=>g4(x)-g4(y))[0];if(k&&S.ap&&ids.length){const q=odds(()=>g4B(k,ids,'rush'),0,14);P(`${j(R4[k].n,'으로/로')} 나아갈 수 있어요`,`병력만으로 승률 약 ${q.p}%. 군단을 부르면 더 오릅니다`,'foes','node.'+k)}}if(S.ero>=50)P('오늘 밤은 곁에 있어 주세요, 주인님',`침식 ${Math.round(S.ero)}. 저와 이야기하시면 가라앉습니다`,'army','night')}
 if(S.act>=2){const v=vassals().filter(f=>f.un>=40&&!envAt(f.id)&&unDay(f)>0).sort((x,y)=>y.un-x.un)[0],e=envoys().find(s=>!s.at);if(v&&e)P(`${FD[v.id].n}에 사절을 보내세요`,`불만 ${Math.round(v.un)}. ${j(e.n,'이/가')} 가면 하루 3씩 가라앉습니다`,'foes','fief.'+v.id)}
 if(S.act>=3&&!(S.raid&&S.raid.rev)){const v=vassals().filter(f=>f.un>=65&&(envAt(f.id)||!envoys().some(e=>!e.at))).sort((x,y)=>y.un-x.un)[0];if(v)P(`${j(FD[v.id].n,'이/가')} 술렁입니다`,`불만 ${Math.round(v.un)}. 100이 되면 반란을 일으킵니다`,'foes','fief.'+v.id)}
 if(S.act===3){const c=S.ct;if(c.crown)P('왕좌가 기다립니다, 주인님','대관식에 나설 준비가 되면 말씀해 주세요','foes','btn.crown');else{const n=c.next-S.day,A=agenda('path'),t=tally('path');P(n<1?'오늘 회의가 열립니다':`회의까지 ${n}일`,`“${A.n}” 지금 표결하면 찬성 ${t.y}, 반대 ${t.n}`,'foes','top')}if(nightOk()){const M=courtMap(),s=Object.values(M).find(id=>storyOk(id));P('오늘 밤, 궁정에 나가 보시겠어요?',s?`${j(FD[s].l,'이/가')} 하고 싶은 이야기가 있는 것 같습니다`:'듣는 귀가 많을수록 회의가 쉬워집니다','foes','cnight')}if(!c.crown&&canConvene()&&tally('path').ok)P('기다리지 않으셔도 됩니다, 주인님','지금 회의를 소집하면 통과합니다','foes','btn.conv');if(c.wed===1)P(c.charm<=40?'지금이라면 녹티아에게 맞설 수 있습니다':'매혹이 깊습니다, 주인님',`매혹 ${Math.round(c.charm)}. 40 이하일 때 독립 전쟁을 할 수 있습니다`,'foes','btn.free');if(S.ero>=50)P('오늘 밤은 곁에 있어 주세요, 주인님',`침식 ${Math.round(S.ero)}. 저와 이야기하시면 가라앉습니다`,'army','night')}
 if(S.act===2){const v=!(S.raid&&S.raid.rev)&&S.f1.filter(f=>f.st==='vassal'&&f.un>=65&&(envAt(f.id)||!envoys().some(e=>!e.at))).sort((x,y)=>y.un-x.un)[0];if(v)P(`1층 ${j(FD[v.id].n,'이/가')} 술렁입니다`,`불만 ${Math.round(v.un)}. 100이 되면 반란을 일으킵니다`,'foes','fief.'+v.id);if(S.ero>=50)P('오늘 밤은 곁에 있어 주세요, 주인님',`침식 ${Math.round(S.ero)}. 저와 이야기하시면 가라앉습니다`,'army','night');
  if(S.ap&&!S.ev.length){const ids=fit().map(m=>m.id),c=Object.keys(REG).filter(k=>!mineR(k)&&REG[k].t!=='cap'&&near(k)&&!(S.reg[k]&&(foe(S.reg[k]).pact>=S.day||foe(S.reg[k]).al==='me'||foe(S.reg[k]).trade))).sort((x,y)=>garr(x)*(S.reg[x]?2:1)-garr(y)*(S.reg[y]?2:1))[0];if(c&&ids.length){const q=odds(()=>regB(c,ids,S.reg[c]?counter(FD[S.reg[c]].tac):'rush'),0,16);if(q.p>=60)P(`${j(REG[c].n,'을/를')} 점령할 수 있어요`,`승률 약 ${q.p}%. ${RT[REG[c].t].d}`,'foes','reg.'+c)}}}
 const up=S.men.filter(ready);if(up.length)P(`${j(up[0].n,'이/가')} 승급할 때가 됐어요`,`${title(up[0])} → ${promo(up[0]).n}${up.length>1?`, 그 밖에 ${up.length-1}명`:''}`,'army',up.length>1?'men':'man.'+up[0].id);
 const ch=S.ws.find(w=>w.r===1&&promoW(w).ok),el=eliteReady().length;if(ch)P(`${j(ch.n,'을/를')} 작업반장으로 세우세요`,'맡은 시설의 생산이 15% 오릅니다','home','wk.'+ch.id);else if(el&&S.gem>=WR[1].c)P('정예일꾼으로 올릴 일꾼이 있어요',`${el}명, 한 명에 마정석 ${WR[1].c}. 두 명 몫을 합니다`,'home','wks');
 if(S.rm.store<maxl()&&S.gem+i.gem>cap())P('창고를 올리세요',`한도 ${cap()}. 내일 마정석 ${Math.min(i.gem,S.gem+i.gem-cap())}이 넘쳐 버려집니다`,'home','room.store');
 // 창고가 더 커질 수 없는데 넘치면, 쓸 곳을 알려 줍니다
 if(S.rm.store>=maxl()&&S.gem+i.gem>cap()){const k=['mine','haul','smelt','train','well','farm','dorm','nest'].filter(k=>S.rm[k]<maxl()&&S.gem>=roomCost(k)[0]&&S.mana>=roomCost(k)[1])[0];if(k&&S.ap)P(`${j(ROOM[k].n||ROOM[k],'을/를')} 올리세요`,`내일 마정석 ${Math.min(i.gem,S.gem+i.gem-cap())}이 넘쳐 버려집니다. 지금 쓰시는 편이 이득입니다`,'home','room.'+k)}
 if(S.sec.pt&&Object.values(S.sec.sk).some(n=>n<5))P('새로 배우고 싶은 것이 있습니다, 주인님',`배움 점수 ${S.sec.pt}점이 남아 있습니다`,'army','teach');
 if(S.lord.pt&&Object.values(S.lord.sk).some(n=>n<4))P('새 권능을 고르세요',`권능 점수 ${S.lord.pt}점이 남아 있습니다`,'army','learn');
 if(i.net<0){const full=S.job.farm>=jobMax('farm');if(!full||S.rm.farm<maxl())P(full?'버섯밭을 올리세요':'버섯밭에 일꾼이 더 필요해요',`식량이 하루 ${-i.net}씩 줄고 있습니다${full?'. 일꾼 자리가 다 찼습니다':''}`,'home',full?'room.farm':'job.farm')}
 if(idle()>0&&['mine','well','farm'].some(k=>S.job[k]<jobMax(k)))P('쉬는 일꾼을 배치하세요',`${idle()}명이 놀고 있습니다`,'home','job.'+['mine','well','farm'].find(k=>S.job[k]<jobMax(k)));
 if(wkAll()<wkMax()&&S.gem>=wkCost())P('일꾼을 고용하세요',`마정석 ${wkCost()}, 며칠이면 본전을 뽑습니다`,'home','btn.hire');
 if(armyN()<armyMax()&&S.gem>=20&&S.mana>=8&&i.net>0)P('병력을 소환하세요',`${armyMax()-armyN()}자리 비어 있습니다`,'army','top');
 if(armyN()>=armyMax()&&S.rm.nest<maxl())P('산란장을 올리세요',`병력이 가득 찼습니다. 마정석 ${roomCost('nest')[0]}, 마력 ${roomCost('nest')[1]}`,'home','room.nest');
 if(!S.guid&&S.act<5){const G=S.men.filter(m=>m.t>=3&&!m.hurt).sort((a,b)=>(a.tg||0)-(b.tg||0)),g=G.find(m=>pupils(m).length)||G.find(m=>pupC(m).length)||(recruits({}).length?G[0]:0);if(g){const d=pupils(g)[0];P(`${j(g.n,'이/가')} 지도할 준비가 됐어요`,d?`제자 ${d.n}, 각성 확률 +${Math.round(dgP(d)*100)}%`:'하루 한 번, 신병이나 제자를 가르칩니다','army','man.'+g.id)}}
 const sad=S.men.filter(m=>m.loy<30).sort((x,y)=>x.loy-y.loy)[0];if(sad)P(`${j(sad.n,'이/가')} 풀이 죽었어요`,`충성도 ${Math.round(sad.loy)}. 말을 걸어 주세요`,'army','man.'+sad.id);
 if(S.ap>=2&&armyN()>7)for(const f of free().filter(canReach).sort((x,y)=>fm(x)-fm(y)).slice(0,2))if(known(f)){const w=warPlan(f.id,fit().map(m=>m.id)),q=w.l||w.o;if(q.p>=65){P(`${FD[f.id].n} 원정이 가능해요`,`${TAC[w.t].n} 작전으로 승률 약 ${q.p}%${w.l?' (주인님 참전)':''}`,'foes','foe.'+f.id);break}}
 const f=free().find(f=>f.id==='dwa'&&!f.trade);if(f&&S.gem>=10&&chance(f,'trade')>=50)P('무쇠 화로와 교역하세요',`성공률 ${chance(f,'trade')}%, 매일 마정석 +7`,'foes','foe.dwa');
 if(S.act>=3)return a.slice(0,3);const s=free().filter(f=>!known(f)).sort((x,y)=>fm(x)-fm(y))[0];if(s&&armyN()>8)P(`${FD[s.id].n}에 첩보를 보내세요`,'병력과 작전을 알면 승률이 보입니다','foes','foe.'+s.id);
 return a.slice(0,3)}
const setS=v=>{S=v;if(v){v.act??=1;v.f1??=[];v.reg??={};v.ero??=0;v.mem??=[];v.memDay??=0;v.d2??=0;v.d3??=0;v.ct??=null;v.dia??=[];v.tk??={};v.rv??=0;v.vn??=0;v.guid??=0;v.fr??=[];if(v.ct){const c=v.ct;c.sp??={};c.sl??={};c.hint??={};c.last??=c.next-7;c.nt??=-1;c.mood??=null;c.bl??=c.n;c.deb??=null}v.must??=0;v.sold??=[];v.wr??=null;v.dp??=null;v.hs??=[];if(!v.vow){v.vow=[];if(v.flag.trace)v.vow.push('trace');if(v.won2)v.vow.push('bell')}if(v.bond.st>=5&&!v.vow.includes('stair'))v.vow.push('stair');const u=v.sec;u.sk??={home:0,plan:0,heart:0};u.pt??=0;u.got??=0;u.l??=1;secUp(1)}if(v)for(const m of v.men||[]){if(!m.g)m.g=sexOf(m.k,m.n);lock(m)}if(v){
 // 이름 없던 옛 일꾼들에게 이름을 줍니다. 일한 날만큼 숙련도를 인정합니다.
 if(!v.ws){v.ws=[];const J=[];for(const k in JOB)for(let i=0;i<(v.job[k]||0);i++)J.push(k);for(let i=0;i<v.wk;i++)v.ws.push(mkW(J[i]||null,{sk:Math.min(45,Math.round(v.day*ri(10,25)/10)),loy:ri(45,62)}))}
 v.wtalk??=0;while(v.ws.length<v.wk)v.ws.push(mkW());for(const m of[...v.ws,...v.spec])lock(m);sync()}};
return{get S(){return S},set S(v){setS(v)},fresh,RES,ROOM,UNIT,LAMIA,TRAP,TAC,TIER,TR,NOSEX,job,guide,pupils,pupMax,pupC,recruits,dgP,FD,SEC,POL,BOND,SK,PER,SPOIL,DIP,R4,T4,CORPS,corpsOk,near4,g4,g4B,attack4,after4,celiaB,celiaVar,finish,ascend4,retakeB,afterRetake,own4,dive,party,manV,pow1,upList,vassals,vasN,crowd,envAt,envDays,envCut,revolt,unrest,pleaCost,quell,rebB,attackReb,afterReb,tribute,unDay,promoteAll,PRICE,payDoor,doorB,afterDoor,mirB,trueOk,regain,quake,mk,live,strikeAll,odds,tune,sendoff,recalled,note,VOW,vow,MOT,SIDE,CT,agenda,house,score,needOf,vote,tally,councilDue,lever,council,court,walkDay,STY,TASTE,PLACES,courtMap,nightOk,storyNeed,storyOk,courtGo,storyDone,debStart,debOk,debSay,debTurns,conveneIn,canConvene,convene,duelL,duelB,DUEL,dWait,blur,unmem,duel,afterDuel,sellMem,buyMem,wed,refuse,freeB,canFree,freedom,afterFree,throneB,throne,afterThrone,ascend,MSK:MS,ms,apMax,secNext,teach,calmN,get MAXL(){return maxl()},REG,RT,raidWhere,regs,near,outer,canReach,garr,regB,attackReg,afterReg,descend,calm,recall,oddsReg,fief,aid,FOE2,j,cl,ri,pick,counter,foe,free,cap,wkMax,wkAll,wkCost,armyN,armyMax,cnt,jobMax,idle,income,might,fm,ranks,myRank,fearOf,roomCost,trapCost,build,trap,hire,setJob,assign,special,specMax,smiths,envoys,gear,gearMax,gearCost,forge,dispatch,avail,unitLim,summon,dismiss,man,title,promo,ready,promote,talk,feast,live,addLord,step,skill,run,danger,rescue,fit,canLord,lordWait,rest,lordNeed,learn,sk,odds,known,warB,raidB,raidTac,raidName,attack,afterWar,spoil,afterRaid,plans,usePlan,stepName,warPlan,chance,dip,call,explore,event,choose,raidDue,next,advise,check,log,add,loyAll,lordXp,secXp,bondAdd,loseW,assignIf:()=>{if(S.sec.lv>1&&S.auto.job)assign()},mkMan,WR,JOB,wkr,wTitle,promoW,upW,upAll,eliteReady,moveW,addW,mkVassal,loyal}})();
if(typeof module!=='undefined')module.exports=Core;
