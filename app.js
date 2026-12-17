Workspaces.boot(function (workspace) {
  "use strict";
  var STORAGE_KEY = "tournament-studio-v1";
  var DB_NAME = "tournament-studio-shared-save";
  var DB_STORE = "handles";
  var core = window.TournamentCore;
  var sports = ["Badminton","Table tennis","Tennis","Pickleball","Squash","Basketball","Football","Handball","Volleyball","Athletics","Custom"];
  var sportArtworkFiles = {"Badminton":"badminton","Table tennis":"table-tennis","Tennis":"tennis",
    "Pickleball":"pickleball","Squash":"squash","Basketball":"basketball","Football":"football",
    "Handball":"handball","Volleyball":"volleyball","Athletics":"athletics","Custom":"equipment"};
  var sportArtworkVersion = "2.0.2";
  var preloadedSportArtwork = [];
  function sportArtworkUrl(sport) {
    return "assets/web/"+(sportArtworkFiles[sport]||"equipment")+".jpg?v="+sportArtworkVersion;
  }
  function preloadSportArtwork() {
    Object.keys(sportArtworkFiles).forEach(function (sport) {
      var image = new Image();
      image.decoding = "async";
      image.src = sportArtworkUrl(sport);
      preloadedSportArtwork.push(image);
    });
  }
  preloadSportArtwork();
  var sportZh = {"Badminton":"羽毛球","Table tennis":"乒乓球","Tennis":"网球","Pickleball":"匹克球","Squash":"壁球","Basketball":"篮球","Football":"足球","Handball":"手球","Volleyball":"排球","Athletics":"田径","Custom":"自定义"};
  var teamSports = ["Basketball","Football","Handball","Volleyball"];
  var formats = [
    {id:"round",en:"Round robin",zh:"循环赛",de:"Everyone plays everyone once.",dz:"每位选手与所有对手各赛一场。"},
    {id:"knockout",en:"Knockout",zh:"淘汰赛",de:"Win to advance through the bracket.",dz:"获胜后晋级下一轮。"},
    {id:"ladder",en:"Dynamic Challenge Ladder",zh:"动态挑战排位赛",de:"Challenge a player ranked at your level or above.",dz:"挑战同级或排名高于自己的选手。"},
    {id:"king",en:"King of the court",zh:"擂主赛",de:"Winners stay on court for the next round.",dz:"获胜者留在场上参加下一轮。"},
    {id:"swiss",en:"Swiss system",zh:"瑞士制",de:"Pair players with similar results.",dz:"为成绩相近的选手配对。"},
    {id:"skills",en:"Skills circuit",zh:"技能挑战",de:"Head-to-head skill challenges.",dz:"进行个人技能对抗挑战。"},
    {id:"teams",en:"Team tournament",zh:"团队赛事",de:"Round robin fixtures between teams.",dz:"各队之间进行循环赛。"}
  ];
  var words = {
    printView:["Print / Save PDF","打印 / 保存 PDF"],printResults:["Tournament report · PDF","赛事报告 · PDF"],
    skip:["Skip intro →","跳过 →"],
    disconnect:["Disconnect","断开连接"],
    changedFile:["Shared file changed. Saving paused. Download a backup before reopening the file.","共享文件已更改，保存已暂停。请先下载备份，再重新打开文件。"],
    winSwing:["Point transfer on a win","获胜时转移的积分"],
    workspace:["WORKSPACE","工作区"],activeClass:["Active class / team","当前班级 / 团队"],class:["Class","班级"],team:["Team","团队"],teamPlural:["teams","个团队"],
    overview:["Overview","总览"],challenges:["Challenges","发起挑战"],matches:["Matches","比赛"],people:["Classes & teams","班级与团队"],
    sessions:["Sessions","赛事记录"],standings:["Standings","排行榜"],progress:["Progress & reports","进度与报告"],
    play:["PLAY","比赛"],manage:["MANAGE","管理"],review:["REVIEW","回顾"],saved:["SAVED ON THIS DEVICE","已保存到此设备"],
    setup:["Set up a tournament","设置赛事"],newTournament:["New tournament","新建赛事"],sport:["Sport","运动项目"],
    event:["Competition type","比赛类型"],format:["Tournament format","赛事赛制"],target:["Points to win","获胜分数"],
    winBy:["Win by","领先分差"],minutes:["Match duration (minutes)","比赛时长（分钟）"],scoringMode:["Scoring mode","计分方式"],
    pointsMode:["Points","积分赛"],timedMode:["Timed match","限时赛"],courts:["Courts / stations","球场 / 场地"],
    refereeAllocation:["Referee allocation","裁判安排"],rotateRef:["Rotate resting players","由轮休选手轮流担任"],
    teacherRef:["Teacher assigned","教师担任裁判"],noRef:["No referee","不设裁判"],teacherPlayer:["Include teacher as a player","教师作为参赛选手"],
    teacherName:["Teacher name","教师姓名"],favoritePoints:["Points for a favourite win","强者获胜得分"],
    upsetPoints:["Points for an underdog win","弱者获胜得分"],maxRankGap:["Rank gap for maximum points","获得最高积分的排名差距"],
    refereePointsOn:["Award points for refereeing","为裁判提供积分"],refereePoints:["Points per match refereed","每场裁判积分"],
    start:["Start tournament","开始赛事"],cancel:["Cancel","取消"],save:["Save","保存"],close:["Close","关闭"],
    addClass:["Add a class","添加班级"],addTeam:["Add a team","添加团队"],addStudent:["Add student","添加学生"],
    className:["Class name","班级名称"],teamName:["Team name","团队名称"],studentName:["Student name","学生姓名"],
    importRoster:["Import CSV","导入 CSV"],exportReport:["Export report","导出报告"],attendance:["Attendance","出勤"],
    present:["Present","出席"],absent:["Absent","缺席"],members:["Members","成员"],editMembers:["Edit members","编辑成员"],
    noClass:["Create your first class","创建第一个班级"],noClassBody:["Add a class and students to start a tournament.","添加班级和学生以开始比赛。"],
    createClass:["Create class","创建班级"],all:["All matches","全部比赛"],live:["Live","进行中"],upcoming:["Upcoming","即将开始"],
    completed:["Completed","已完成"],score:["Score match","记录比分"],court:["Court","球场"],round:["Round","轮次"],
    nextRound:["Next round","下一轮"],printCards:["Print match cards","打印比赛卡"],noFixtures:["No fixtures yet.","暂无赛程。"],
    confirmResult:["Confirm result","确认结果"],referee:["Referee","裁判"],noReferee:["No referee","无裁判"],
    startTimer:["Start timer","开始计时"],pauseTimer:["Pause timer","暂停计时"],resetTimer:["Reset timer","重置计时"],
    challenge:["Challenge a player","挑战选手"],challenger:["Challenger","挑战者"],opponent:["Opponent","对手"],
    challengeTheme:["Learning challenge","教学挑战主题"],launchChallenge:["Schedule challenge","安排挑战"],
    autoAccepted:["A legal challenge is scheduled automatically; the opponent must play.","符合规则的挑战将自动安排；被挑战者必须参赛。"],
    noEligible:["No eligible opponent is available in this round.","本轮没有符合条件的对手。"],
    alreadyPlayed:["These participants have already played each other this round.","这两位选手本轮已经交手。"],
    sameOrAbove:["You may challenge a participant at your level or above. The lower-ranked player may challenge any higher-ranked player.","你可以挑战同级或排名高于自己的选手。排名较低的选手可以挑战任何排名更高的选手。"],
    currentRound:["Current round","当前轮次"],rank:["Rank","排名"],player:["Player","选手"],points:["Ladder points","排位积分"],
    wins:["Wins","胜场"],played:["Played","已赛"],difference:["Point difference","分差"],refCount:["Refereed","执裁"],teacherTag:["TEACHER","教师"],
    tablePoints:["Table points","积分"],leagueWinPoints:["Points for a win","胜场积分"],leagueDrawPoints:["Points for a draw","平局积分"],
    leagueLossPoints:["Points for a loss","负场积分"],leagueRuleNote:["League formats use win/draw/loss table points. Challenge ladders use rank-gap points.","联赛赛制按胜/平/负积分排名；挑战排位赛按排名差距计算积分。"],
    timedTeamHint:["Team sports start with timed scoring. You can change the match rules below.","集体项目默认采用限时计分。你可以在下方调整比赛规则。"],
    teacherTeamExcluded:["The teacher is not listed as an individual player in a team event.","团队赛事中，教师不会作为单独选手参赛。"],
    teacherChallenge:["Teacher learning challenge","教师教学挑战"],teacherFixed:["Teacher challenges award +1 to the winner and −1 to the other participant.","教师挑战获胜者加 1 分，另一位选手减 1 分。"],
    saveSession:["Save this session","保存本次赛事"],resume:["Resume","继续"],savedSessions:["Saved sessions","已保存赛事"],
    sessionName:["Session name","赛事名称"],noSessions:["No saved sessions yet.","还没有保存的赛事。"],sessionSaved:["Session saved for next time.","赛事已保存，可下次继续。"],
    sharedSave:["Shared OneDrive","共享 OneDrive"],connectShared:["Choose shared OneDrive file","选择共享 OneDrive 文件"],
    openShared:["Open shared session file","打开共享赛事文件"],downloadBackup:["Download a backup","下载备份"],
    sharedHelp:["Choose a JSON file inside a OneDrive folder synced to this device. The app will save future changes to that file. Department colleagues can use the same shared file.","选择此设备 OneDrive 同步文件夹中的 JSON 文件。之后的修改会保存到该文件，体育组同事可共同使用同一共享文件。"],
    sharedFallback:["If this browser cannot keep a file connection, download the backup and place it in the shared OneDrive folder. Use Open shared session file to resume it.","如果浏览器无法保持文件连接，请下载备份并放入共享 OneDrive 文件夹。然后使用“打开共享赛事文件”继续。"],
    sharedConnected:["Shared file connected","共享文件已连接"],sharedSaved:["SAVED TO SHARED FILE","已保存到共享文件"],
    permissionNeeded:["Shared file needs permission. Select Shared OneDrive to reconnect.","共享文件需要授权。请点击“共享 OneDrive”重新连接。"],
    replaceData:["Replace this device's tournament data with the selected shared file?","是否用所选共享文件替换此设备上的赛事数据？"],
    backupRestore:["Backup and restore","备份与恢复"],restore:["Restore from JSON","从 JSON 恢复"],notes:["Teacher reflection","教师反思"],
    saveNotes:["Save notes","保存笔记"],noteLabel:["Sportsmanship, officiating and next steps","体育精神、执裁和下一步计划"],
    savedAt:["Saved","保存时间"],recordScore:["Record score","记录比分"],switchSport:["Sport changed","运动项目已更改"],changeSport:["Change sport","更换运动项目"],fullscreen:["Fullscreen","全屏"],
    status:["Status","状态"],noMatches:["No matches in this group.","此分类下没有比赛。"],startForLadder:["Start the first challenge from the Challenges page.","请在“发起挑战”页面安排第一场比赛。"],
    finishRound:["Finish all matches in this round before starting the next round.","请先完成本轮所有比赛，再开始下一轮。"],
    tournamentComplete:["This tournament format has no further rounds.","该赛制没有更多轮次。"],
    createTeamsFirst:["Create at least two teams in Classes & teams before starting a team tournament.","请先在“班级与团队”中创建至少两个团队。"],
    addPlayersFirst:["Add at least two participants before starting a tournament.","开始赛事前请至少添加两位参赛者。"],
    pointsRule:["A points match needs a winner to reach the target and lead by the win-by margin.","积分赛需要选手达到目标分数并至少领先设定分差。"],
    knockoutTie:["A knockout match needs a winner. Continue scoring to break the tie.","淘汰赛必须分出胜负，请继续计分。"],
    activeCourts:["ACTIVE COURTS","进行中球场"],matchesPlayed:["MATCHES PLAYED","已完成比赛"],participants:["PARTICIPANTS","参赛人数"],
    courtSchedule:["Court schedule","球场赛程"],seeAll:["View all","查看全部"],fullTable:["Full table","完整排名"],
    attendanceText:["Attendance and participation are tracked here.","在此记录出勤和参赛情况。"],classReport:["Export class report","导出班级报告"],
    playerProgress:["Individual progress","个人进度"],progressText:["Participation, results and teacher observations.","参与度、比赛结果与教师观察。"],
    sessionComplete:["SESSION COMPLETE","赛事进度"],recorded:["PLAYERS RECORDED","已参赛人数"],topScore:["TOP LADDER SCORE","最高排位积分"],
    noResults:["No results yet","暂无结果"],ready:["READY TO PLAY","准备就绪"],theme:["Learning theme","教学主题"],
    themeTechnique:["Technique & control","技术与控制"],themeAccuracy:["Accuracy","准确性"],themeSpeed:["Speed & reaction","速度与反应"],
    themeTactics:["Tactical choice","战术选择"],themeConsistency:["Consistency","稳定性"],
    selectSport:["Choose your sport","选择运动项目"],enterStudio:["Enter studio","进入赛事工作台"],
    language:["Language","语言"],firstStep:["01 / SET THE RULES","01 / 设置规则"],secondStep:["02 / RUN THE GAMES","02 / 进行比赛"],
    thirdStep:["03 / SEE THE STORY","03 / 查看结果"],stepOne:["Choose a class, format, scoring rules and courts.","选择班级、赛制、计分规则和场地。"],
    stepTwo:["Schedule matches, record scores and update rankings live.","安排比赛、记录比分并实时更新排名。"],
    stepThree:["Save sessions, follow participation and export a report.","保存赛事、查看参与情况并导出报告。"],
    titleEn:["Make today match day.","今天，开赛。"],intro:["A practical tournament desk for PE lessons. Choose a sport, then set up a class, format and courts.","为体育课打造的赛事管理工具。选择运动项目，然后设置班级、赛制和场地。"],
    classCreated:["Class created.","班级已创建。"],scoreSaved:["Score saved. Standings updated.","比分已保存，排名已更新。"],
    rosterImported:["Roster imported.","名单已导入。"],pointsRange:["Use a target from 3 to 15 points and a duration from 2 to 5 minutes.","目标分数须为 3 至 15 分，比赛时长须为 2 至 5 分钟。"],
    noOpponents:["No eligible opponents. Start another round or change the ladder settings.","没有符合条件的对手。请开始新一轮或调整排位设置。"],
    modeSingles:["Singles","单打"],modeDoubles:["Doubles","双打"],modeTeams:["Teams","团队"],modeSkills:["Skills challenge","技能挑战"],
    chooseMode:["Competition type","比赛类型"],classPlural:["students","名学生"],roundStatus:["Round status","轮次状态"],
    rankedByWins:["Ranked by wins, then point difference.","先按胜场排名，再按分差排名。"],topTablePoints:["TOP TABLE POINTS","最高积分"],
    leaguePoints:["League points","联赛积分"]
  };
  var languageMode = "en";
  var app;
  var tournament;
  var page = "overview";
  var selectedFormat = "round";
  var scoreEditing = null;
  var scoreValues = [0,0];
  var timerInterval = null;
  var timerLeft = 0;
  var timerRunning = false;
  var sharedHandle = null;
  var sharedWriteTimer = null;
  var matchFilter = "all";
  var $ = function (selector) { return document.querySelector(selector); };
  var byId = function (id) { return document.getElementById(id); };
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function tr(key) {
    var pair = words[key] || [key,key];
    return languageMode === "zh" ? pair[1] : languageMode === "both" ? pair[0] + " / " + pair[1] : pair[0];
  }
  function sportLabel(name) {
    var zh = sportZh[name] || name;
    return languageMode === "zh" ? zh : languageMode === "both" ? name + " / " + zh : name;
  }
  function formatById(id) { return formats.find(function (item) { return item.id === id; }) || formats[0]; }
  function formatLabel(id) {
    var f = formatById(id);
    return languageMode === "zh" ? f.zh : languageMode === "both" ? f.en + " / " + f.zh : f.en;
  }
  function formatDesc(id) {
    var f = formatById(id);
    return languageMode === "zh" ? f.dz : languageMode === "both" ? f.de + " / " + f.dz : f.de;
  }
  function isTeamSport(sport) { return teamSports.indexOf(sport) >= 0; }
  function defaultModeForSport(sport) {
    return isTeamSport(sport) ? "Teams" : sport === "Athletics" ? "Skills challenge" : "Singles";
  }
  function defaultScoringForSport(sport) { return isTeamSport(sport) || sport === "Athletics" ? "timed" : "points"; }
  function usesLeagueTable(t) {
    if (!t || t.format === "ladder") return false;
    return t.format === "teams" || ((t.format === "round" || t.format === "swiss") &&
      (isTeamSport(t.sport) || t.mode === "Teams"));
  }
  function seedTournament() {
    return {sport:"Badminton",format:"round",mode:"Singles",target:11,winBy:2,scoringMode:"points",
      durationMinutes:3,courts:2,round:1,matches:[],notes:"",history:[],bracketAdvancers:[],
      refMode:"rotate",teacherEnabled:true,teacherChallengePoints:1,favoriteWinPoints:1,
      underdogWinPoints:5,maxRankGap:9,refereePointsEnabled:false,refereePoints:0.5,
      leagueWinPoints:3,leagueDrawPoints:1,leagueLossPoints:0,
      currentSessionId:null,startedAt:null};
  }
  function seedClass(name) {
    return {id:"class-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),name:name||"",
      students:[],attendance:{},teams:[],sessions:[],teacherName:"Teacher",tournament:seedTournament()};
  }
  function normalizeTournament(source) {
    var clean = Object.assign(seedTournament(),source && typeof source === "object" ? source : {});
    clean.sport = sports.indexOf(clean.sport) >= 0 ? clean.sport : "Badminton";
    clean.format = formats.some(function (f) { return f.id === clean.format; }) ? clean.format : "round";
    clean.round = Math.max(1,Number(clean.round)||1);
    clean.target = Math.max(3,Math.min(15,Number(clean.target)||11));
    clean.winBy = Math.max(1,Number(clean.winBy)||2);
    clean.durationMinutes = Math.max(2,Math.min(5,Number(clean.durationMinutes)||3));
    clean.courts = Math.max(1,Number(clean.courts)||1);
    clean.leagueWinPoints = Math.max(0,Math.min(20,Number.isFinite(Number(clean.leagueWinPoints))?Number(clean.leagueWinPoints):3));
    clean.leagueDrawPoints = Math.max(0,Math.min(20,Number.isFinite(Number(clean.leagueDrawPoints))?Number(clean.leagueDrawPoints):1));
    clean.leagueLossPoints = Math.max(0,Math.min(20,Number.isFinite(Number(clean.leagueLossPoints))?Number(clean.leagueLossPoints):0));
    clean.matches = Array.isArray(clean.matches) ? clean.matches : [];
    clean.bracketAdvancers = Array.isArray(clean.bracketAdvancers) ? clean.bracketAdvancers : [];
    clean.history = Array.isArray(clean.history) ? clean.history : [];
    return clean;
  }
  function loadApp() {
    var parsed = null;
    try { parsed = JSON.parse(localStorage.getItem(STORAGE_KEY)||localStorage.getItem("tournament-studio-v2")||"null"); }
    catch (error) { try { localStorage.setItem(STORAGE_KEY+"-recovery",localStorage.getItem(STORAGE_KEY)||""); } catch (_) {} }
    if (!parsed || !Array.isArray(parsed.classes)) return {version:2,classIndex:0,languageMode:"en",classes:[]};
    var classes = parsed.classes.map(function (item) {
      var c = Object.assign(seedClass(item && item.name),item||{});
      c.students = Array.isArray(c.students) ? c.students : [];
      c.teams = Array.isArray(c.teams) ? c.teams : [];
      c.sessions = Array.isArray(c.sessions) ? c.sessions : [];
      c.attendance = c.attendance && typeof c.attendance === "object" ? c.attendance : {};
      c.teacherName = c.teacherName || "Teacher";
      c.tournament = item && item.tournament ? normalizeTournament(item.tournament) : seedTournament();
      return c;
    });
    var index = Math.max(0,Math.min(classes.length-1,Number(parsed.classIndex)||0));
    if (!parsed.version || parsed.version < 2) {
      if (classes[index]) classes[index].tournament = normalizeTournament(parsed);
    }
    return {version:2,classIndex:index,languageMode:["en","zh","both"].indexOf(parsed.languageMode)>=0?parsed.languageMode:"en",classes:classes};
  }
  app = workspace || loadApp();
  languageMode = app.languageMode || "en";
  function currentClass() { return app.classes[app.classIndex] || null; }
  tournament = currentClass() ? normalizeTournament(currentClass().tournament) : seedTournament();
  function activeTournament() { return tournament || seedTournament(); }
  function setSaveStatus(message) {
    var status = byId("saveStatus");
    if (status) status.textContent = "● " + message;
  }
  function persist() {
    if (currentClass()) currentClass().tournament = clone(activeTournament());
    app.version = 2;
    app.classIndex = Math.max(0,app.classIndex);
    app.languageMode = languageMode;
    if (workspace) {
      app.classes.forEach(function(c){
        c.studentIds=c.studentIds||[];
        while(c.studentIds.length<c.students.length) c.studentIds.push(crypto.randomUUID());
      });
      Workspaces.save(app);
      return;
    }
    try { localStorage.setItem(STORAGE_KEY,JSON.stringify(app)); setSaveStatus(tr("saved")); }
    catch (error) { setSaveStatus(tr("saveError")); }
    if (sharedHandle) {
      clearTimeout(sharedWriteTimer);
      sharedWriteTimer = setTimeout(function () { writeSharedFile(); },700);
    }
  }
  function setLanguage(mode) {
    languageMode = ["en","zh","both"].indexOf(mode)>=0 ? mode : "en";
    app.languageMode = languageMode;
    persist();
    updateSplash();
    render();
  }
  function cycleLanguage() { setLanguage(languageMode==="en" ? "zh" : languageMode==="zh" ? "both" : "en"); }
  function roster() { return currentClass() ? currentClass().students : []; }
  function participants(t,c) {
    t = t || activeTournament();
    c = c || currentClass();
    if (!c) return [];
    var list = [];
    if (t.format==="teams" || t.mode==="Teams") {
      list = c.teams.map(function (team,index) { return {index:index,name:team.name,type:"team",members:team.members||[]}; });
    } else if (t.mode==="Doubles") {
      for (var i=0;i+1<c.students.length;i+=2) list.push({index:list.length,name:c.students[i]+" / "+c.students[i+1],type:"doubles"});
      if (c.students.length%2) list.push({index:list.length,name:c.students[c.students.length-1],type:"doubles"});
    } else {
      list = c.students.map(function (name,index) { return {index:index,name:name,type:"student"}; });
    }
    if (t.teacherEnabled && t.mode !== "Teams" && t.format !== "teams") {
      list.push({index:list.length,name:c.teacherName||"Teacher",type:"teacher",teacher:true});
    }
    if(workspace&&t.lineup){
      return t.lineup.map(function(name,index){
        return {name:name,index:index,teacher:t.teacherEnabled&&t.mode!=="Teams"&&index===t.lineup.length-1,
          type:t.mode==="Teams"?"team":"student"};
      });
    }
    return list;
  }
  function participant(index) { return participants()[Number(index)]||null; }
  function isTeacher(index) { return !!(participant(index)||{}).teacher; }
  function matchPairAllowed(a,b,round) {
    return Number(a)!==Number(b) && !core.hasPair(activeTournament().matches,Number(a),Number(b),round);
  }
  function standings() {
    var t=activeTournament();
    var rows=participants().map(function (p,index) {
      return {index:index,name:p.name,type:p.type,teacher:!!p.teacher,played:0,wins:0,losses:0,draws:0,
        scoreFor:0,scoreAgainst:0,ladderPoints:0,tablePoints:0,refereePoints:0,refereed:0};
    });
    var leagueTable=usesLeagueTable(t);
    t.matches.filter(function (m) { return m.status==="done"; }).forEach(function (m) {
      var a=rows[Number(m.a)],b=rows[Number(m.b)];
      if (!a||!b||a.index===b.index) return;
      var sa=Number(m.sa)||0,sb=Number(m.sb)||0;
      a.played++;b.played++;a.scoreFor+=sa;a.scoreAgainst+=sb;b.scoreFor+=sb;b.scoreAgainst+=sa;
      var winner=sa>sb?a:sb>sa?b:null,loser=winner===a?b:winner===b?a:null;
      if (winner) {winner.wins++;loser.losses++;} else {a.draws++;b.draws++;}
      if (m.ref!=null&&rows[Number(m.ref)]) {
        rows[Number(m.ref)].refereed++;
        if (t.refereePointsEnabled) rows[Number(m.ref)].refereePoints+=Number(t.refereePoints)||0;
      }
      if (winner&&loser&&m.kind==="teacher") {
        winner.ladderPoints+=Number(t.teacherChallengePoints)||1;
        loser.ladderPoints-=Number(t.teacherChallengePoints)||1;
      } else if (winner&&loser&&t.format==="ladder") {
        var winnerRank=winner.index===Number(m.a)?Number(m.rankA):Number(m.rankB);
        var loserRank=loser.index===Number(m.a)?Number(m.rankA):Number(m.rankB);
        var settings=m.pointSettings||t;
        var swing=winnerRank>loserRank
          ? core.challengeSwing(Math.abs(winnerRank-loserRank),settings)
          : Math.max(1,Number(settings.favoriteWinPoints)||1);
        winner.ladderPoints+=swing;loser.ladderPoints-=swing;
      } else if (leagueTable) {
        var award=core.leagueAward(sa,sb,{winPoints:t.leagueWinPoints,drawPoints:t.leagueDrawPoints,lossPoints:t.leagueLossPoints});
        a.tablePoints+=award.a;b.tablePoints+=award.b;
      } else if (t.format!=="ladder"&&winner) winner.ladderPoints+=1;
    });
    rows.sort(function (a,b) {
      if (t.format==="ladder") return b.ladderPoints-a.ladderPoints||b.wins-a.wins||(b.scoreFor-b.scoreAgainst)-(a.scoreFor-a.scoreAgainst)||a.index-b.index;
      if (leagueTable) return b.tablePoints-a.tablePoints||(b.scoreFor-b.scoreAgainst)-(a.scoreFor-a.scoreAgainst)||b.scoreFor-a.scoreFor||a.index-b.index;
      return b.wins-a.wins||(b.scoreFor-b.scoreAgainst)-(a.scoreFor-a.scoreAgainst)||b.scoreFor-a.scoreFor||a.index-b.index;
    });
    var previous=null,rank=0;
    rows.forEach(function (r,i) {
      var value=t.format==="ladder"?String(r.ladderPoints):leagueTable
        ?r.tablePoints+":"+(r.scoreFor-r.scoreAgainst):r.wins+":"+(r.scoreFor-r.scoreAgainst);
      if (value!==previous) rank=i+1;
      r.rank=rank;previous=value;
    });
    return rows;
  }
  function assignRoundReferees(round,target,classRecord) {
    var t=target||activeTournament(),c=classRecord||currentClass(),ps=participants(t,c);
    var matches=t.matches.filter(function (m) {return Number(m.round)===Number(round)&&m.status!=="locked";});
    var teacherIndex=t.refMode==="teacher"?ps.findIndex(function (p) {return p.teacher;}):null;
    var refs=t.refMode==="none"?matches.map(function () {return null;})
      :core.roundReferees(matches,ps.map(function (p) {return p.index;}),t.courts,teacherIndex);
    var changed=false;
    matches.forEach(function (m,index) {
      if (m.status==="done") return;
      if (m.ref!==refs[index]) {m.ref=refs[index];changed=true;}
    });
    return changed;
  }
  function repairTournamentReferees(t,c) {
    if (!t||!Array.isArray(t.matches)) return false;
    var rounds=Array.from(new Set(t.matches.filter(function (m) {
      return m.status!=="done"&&m.status!=="locked";
    }).map(function (m) {return Number(m.round);} )));
    var changed=false;
    rounds.forEach(function (round) {if(assignRoundReferees(round,t,c))changed=true;});
    return changed;
  }
  function repairClassReferees(c) {
    if (!c) return false;
    var changed=repairTournamentReferees(c.tournament,c);
    (c.sessions||[]).forEach(function (session) {
      if (session.state&&repairTournamentReferees(session.state,c)) changed=true;
    });
    return changed;
  }
  function nextMatchId() {
    return activeTournament().matches.reduce(function (m,x) { return Math.max(m,Number(x.id)||0); },0)+1;
  }
  function addFixtureMatches(pairs,round,kind) {
    var t=activeTournament(),count=Math.max(1,Number(t.courts)||1);
    pairs.forEach(function (pair,index) {
      if (!matchPairAllowed(pair.a,pair.b,round)) return;
      var live=t.matches.filter(function (m) { return m.round===round&&m.status==="live"; });
      var court=1;
      while (court<=count&&live.some(function(m){return m.court===court;})) court++;
      t.matches.push({id:nextMatchId(),a:Number(pair.a),b:Number(pair.b),round:Number(round),sa:0,sb:0,
        status:court<=count?"live":"ready",court:court<=count?court:index%count+1,ref:null,
        kind:kind||(t.format==="skills"?"skill":"standard"),startedAt:null,elapsedSeconds:0});
    });
    assignRoundReferees(round,t);
  }
  function notify(message) {
    var toast=byId("toast");if(!toast)return;
    toast.textContent=message;toast.classList.add("show");clearTimeout(notify.timer);
    notify.timer=setTimeout(function () { toast.classList.remove("show"); },2600);
  }
  var navGroups=[
    {title:"play",items:[["overview","⌂"],["challenges","⚡"],["matches","◷"]]},
    {title:"manage",items:[["people","♙"],["sessions","▤"]]},
    {title:"review",items:[["standings","↕"],["progress","▥"]]}
  ];
  function renderNav() {
    byId("nav").innerHTML=navGroups.map(function (group) {
      return '<section class="nav-group"><div class="nav-group-title">'+tr(group.title)+'</div>'+
        group.items.map(function (item) {
          return '<button type="button" data-page="'+item[0]+'" class="'+(page===item[0]?"active":"")+
            '" aria-current="'+(page===item[0]?"page":"false")+'"><span class="ico">'+item[1]+
            '</span><span class="label">'+tr(item[0])+'</span></button>';
        }).join("")+"</section>";
    }).join("");
    byId("nav").querySelectorAll("[data-page]").forEach(function (button) {
      button.onclick=function () {page=button.dataset.page;render();};
    });
  }
  function renderHeader() {
    byId("classSelect").innerHTML=app.classes.map(function (c,i) {
      return '<option value="'+i+'"'+(i===app.classIndex?" selected":"")+'>'+escapeHTML(c.name)+"</option>";
    }).join("");
    byId("classMeta").textContent=currentClass()
      ? currentClass().students.length+" "+tr("classPlural")+" · "+currentClass().teams.length+" "+tr("teamPlural")
      : "—";
    byId("activeSportSelect").innerHTML=sports.map(function (sport) {
      return '<option value="'+escapeHTML(sport)+'"'+(sport===activeTournament().sport?" selected":"")+
        ">"+escapeHTML(sportLabel(sport))+"</option>";
    }).join("");
    byId("langBtn").textContent=languageMode==="en"?"EN":languageMode==="zh"?"中文":"EN + 中文";
    byId("langBtn").title=tr("language");
    byId("activeSportSelect").setAttribute("aria-label",tr("changeSport"));
    $(".sport-control .sr-only").textContent=tr("changeSport");
    byId("oneDriveBtn").title=workspace?"My classes":tr("sharedSave");
    byId("backupBtn").title=tr("backupRestore");
    byId("fullBtn").title=tr("fullscreen");
    byId("crumb").textContent="TOURNAMENT STUDIO / "+tr(page).toUpperCase();
    var brand=$(".brand b"),small=$(".brand small"),classLabel=$(".classbox small");
    if (brand) brand.textContent=languageMode==="zh"?"赛事工作室":languageMode==="both"?"TOURNAMENT STUDIO / 赛事工作室":"TOURNAMENT STUDIO";
    if (small) small.textContent=languageMode==="zh"?"体育赛事管理":languageMode==="both"?"PE DEPARTMENT / 体育组":"PE department";
    if (classLabel) classLabel.textContent=tr("activeClass");
    byId("addClass").textContent="＋ "+tr("class");
    byId("addTeam").textContent="＋ "+tr("team");
  }
  function updateSportArt(sport) {
    if (sports.indexOf(sport)<0) sport="Badminton";
    var themes={
      "Badminton":["#103b35","#21665a","#9edac5","#eef7f3"],
      "Table tennis":["#182b50","#344c78","#f1a6a1","#f4f2f7"],
      "Tennis":["#23463b","#23658b","#d9ed38","#f0f5ef"],
      "Pickleball":["#253c31","#46644e","#d8ed66","#f2f5e8"],
      "Squash":["#4a282a","#853c42","#efb6a5","#f7f0eb"],
      "Basketball":["#43271e","#884724","#f3bb78","#faf0e4"],
      "Football":["#203b21","#396b35","#c6e59a","#eff5e9"],
      "Volleyball":["#19264a","#344778","#f2cd36","#f5f2e9"],
      "Handball":["#104554","#17677a","#f4d34e","#eaf6f8"],
      "Athletics":["#512a28","#8b4439","#efb59c","#f8eee9"],
      "Custom":["#293b4b","#48647a","#b6d8e8","#eef3f6"]
    };
    var colors=themes[sport]||themes.Custom;
    document.body.dataset.sport=sport;
    [["menu-dark",colors[0]],["menu-color",colors[1]],["green",colors[1]],["accent",colors[1]],
      ["lime",colors[2]],["paper",colors[3]],["ink",colors[0]],["card","#fffdfb"],
      ["line",colors[1]+"38"],["soft",colors[2]+"45"],["muted","#59636a"]].forEach(function (p) {
        document.body.style.setProperty("--"+p[0],p[1]);
      });
    var photo=sportArtworkUrl(sport);
    ["sportCardPhoto","sitePhoto"].forEach(function (id) { if(byId(id)) byId(id).src=photo; });
    byId("splash").style.setProperty("--welcome-art",'url("'+photo+'")');
    if (byId("splashMain")) byId("splashMain").style.setProperty("--sport-photo",'url("'+photo+'")');
    if (byId("sportIllustrationCaption")) byId("sportIllustrationCaption").textContent=sportLabel(sport).toUpperCase();
  }
  function render() {
    if (byId("splash").classList.contains("hidden")) $(".shell").removeAttribute("inert");
    else $(".shell").setAttribute("inert","");
    document.documentElement.lang=languageMode==="zh"?"zh":"en";
    var splashOpen=!byId("splash").classList.contains("hidden");
    var artSport=splashOpen&&byId("firstSport")&&byId("firstSport").value
      ?byId("firstSport").value:activeTournament().sport;
    renderNav();renderHeader();updateSportArt(artSport);
    if (!currentClass()) {
      byId("content").innerHTML='<div class="hero"><div><div class="eyebrow">TOURNAMENT STUDIO</div><h1>'+
        tr("noClass")+'</h1><p>'+tr("noClassBody")+'</p><button class="btn primary" id="firstClass">＋ '+
        tr("createClass")+"</button></div></div>";
      byId("firstClass").onclick=addClass;return;
    }
    var views={overview:overviewPage,challenges:challengesPage,matches:matchesPage,
      people:peoplePage,sessions:sessionsPage,standings:standingsPage,progress:progressPage};
    (views[page]||overviewPage)(byId("content"));
  }
  function hero(eyebrow,title,subtitle,buttons) {
    return '<div class="hero"><div><div class="eyebrow">'+escapeHTML(eyebrow)+'</div><h1>'+
      escapeHTML(title)+'</h1><p>'+escapeHTML(subtitle)+'</p></div><div class="hero-actions">'+(buttons||"")+"</div></div>";
  }
  function stat(label,value,note) {
    return '<div class="card stat"><small>'+escapeHTML(label)+'</small><strong>'+escapeHTML(value)+
      '</strong><span>'+escapeHTML(note||"")+"</span></div>";
  }
  function rankRow(record) {
    var t=activeTournament();
    var metric=t.format==="ladder"?record.ladderPoints+" "+tr("points"):
      usesLeagueTable(t)?record.tablePoints+" "+tr("tablePoints"):record.wins+" "+tr("wins");
    return '<div class="ranking" style="grid-template-columns:34px 1fr 90px 70px"><span class="rankno">#'+
      record.rank+'</span><span class="avatar"><i>'+escapeHTML(record.name.slice(0,2).toUpperCase())+
      '</i>'+escapeHTML(record.name)+(record.teacher?' <em class="tag">'+tr("teacherTag")+'</em>':"")+ 
      '</span><span class="points">'+metric+'</span><span class="points">'+record.played+" "+tr("played")+"</span></div>";
  }
  function matchRow(match) {
    var ps=participants(),a=ps[Number(match.a)],b=ps[Number(match.b)];
    var status=match.status==="done"?tr("completed"):match.status==="live"?tr("live"):tr("upcoming");
    var ref=match.ref!=null&&ps[Number(match.ref)]?ps[Number(match.ref)].name:tr("noReferee");
    var kind=match.kind==="teacher"?tr("teacherChallenge"):match.kind==="skill"?tr("modeSkills"):"";
    return '<div class="match"><div class="court">C'+escapeHTML(match.court||"—")+'</div><div class="pair"><span>'+
      escapeHTML(a?a.name:"—")+" <em>vs</em> "+escapeHTML(b?b.name:"—")+'</span><em>'+tr("round")+" "+match.round+
      (kind?" · "+escapeHTML(kind):"")+'</em><em>'+tr("referee")+": "+escapeHTML(ref)+'</em></div><div class="score">'+
      (match.status==="done"?Number(match.sa)+" : "+Number(match.sb):"— : —")+
      '</div><div class="match-right"><span class="tag '+(match.status==="live"?"live":match.status==="done"?"done":"")+
      '">'+status+'</span><button class="btn smallbtn" data-score="'+match.id+'">'+tr("score")+"</button></div></div>";
  }
  function bindScores(container) {
    (container||document).querySelectorAll("[data-score]").forEach(function (button) {
      button.onclick=function () {openScore(Number(button.dataset.score));};
    });
  }
  function overviewPage(container) {
    var t=activeTournament(),completed=t.matches.filter(function (m) {return m.status==="done";}).length;
    var live=t.matches.filter(function (m) {return m.status==="live";}).length,top=standings().slice(0,5);
    container.innerHTML=hero(currentClass().name+" / "+sportLabel(t.sport),tr("overview"),tr("progressText"),
      '<button class="btn" id="report">'+tr("exportReport")+'</button><button class="btn primary" id="newTournament">＋ '+tr("newTournament")+"</button>")+
      '<div class="stats">'+stat(tr("activeCourts"),live+" / "+t.courts,t.courts+" "+tr("court"))+
      stat(tr("matchesPlayed"),completed+" / "+t.matches.length,tr("completed"))+
      stat(tr("participants"),String(participants().length),tr("people"))+"</div>"+
      '<div class="grid"><section class="card"><div class="card-head"><h2>'+tr("courtSchedule")+
      '</h2><small>'+tr("round")+" "+t.round+'</small><button class="btn smallbtn" id="toMatches">'+tr("seeAll")+
      '</button></div><div class="card-body">'+(t.matches.length
        ?t.matches.filter(function (m) {return m.round===t.round;}).slice(0,8).map(matchRow).join("")
        :'<p class="notice">'+tr(t.format==="ladder"?"startForLadder":"noFixtures")+"</p>")+
      '</div></section><section class="card"><div class="card-head"><h2>'+tr("standings")+
      '</h2><button class="btn smallbtn" id="toRanks">'+tr("fullTable")+'</button></div><div class="card-body">'+
      (top.length?top.map(rankRow).join(""):'<p class="notice">'+tr("noResults")+"</p>")+
      '</div></section></div><section class="card" style="margin-top:14px"><div class="card-head"><h2>'+
      tr("attendance")+'</h2><small>'+currentClass().students.filter(function (n) {return currentClass().attendance[n]!==false;}).length+
      " / "+currentClass().students.length+'</small></div><div class="card-body"><p class="notice">'+tr("attendanceText")+"</p></div></section>";
    byId("newTournament").onclick=openSetup;byId("report").onclick=exportReport;
    byId("toMatches").onclick=function () {page="matches";render();};
    byId("toRanks").onclick=function () {page="standings";render();};bindScores(container);
  }
  function matchesPage(container) {
    var t=activeTournament();
    var filters=[["all","all"],["live","live"],["ready","upcoming"],["done","completed"]];
    container.innerHTML=hero(sportLabel(t.sport)+" / "+currentClass().name,tr("matches"),
      formatLabel(t.format)+" · "+tr("round")+" "+t.round,
      '<button class="btn" id="printMatches">'+tr("printCards")+'</button><button class="btn primary" id="nextRound">'+tr("nextRound")+" →</button>")+
      '<div class="card"><div class="tabs">'+filters.map(function (f) {
        return '<button type="button" data-filter="'+f[0]+'" class="'+(matchFilter===f[0]?"active":"")+'">'+tr(f[1])+"</button>";
      }).join("")+'</div><div class="card-body" id="matchList"></div></div>';
    function list() {
      var matches=t.matches.slice().sort(function (a,b) {return a.round-b.round||a.court-b.court||a.id-b.id;});
      if (matchFilter!=="all") matches=matches.filter(function (m) {return m.status===matchFilter;});
      byId("matchList").innerHTML=matches.length?matches.map(matchRow).join("")
        :'<p class="notice">'+tr(t.matches.length?"noMatches":t.format==="ladder"?"startForLadder":"noFixtures")+"</p>";
      bindScores(byId("matchList"));
    }
    list();
    container.querySelectorAll("[data-filter]").forEach(function (button) {
      button.onclick=function () {matchFilter=button.dataset.filter;list();};
    });
    byId("nextRound").onclick=advanceRound;
    byId("printMatches").onclick=function () {window.print();};
  }
  function standingTable(rows) {
    var t=activeTournament(),metric=t.format==="ladder"?tr("points"):usesLeagueTable(t)?tr("tablePoints"):tr("wins");
    return '<div class="table-wrap"><table class="data-table"><thead><tr><th>'+tr("rank")+"</th><th>"+
      tr("player")+"</th><th>"+metric+"</th><th>"+
      tr("played")+"</th><th>"+tr("difference")+"</th><th>"+tr("refCount")+
      "</th></tr></thead><tbody>"+rows.map(function (r) {
        return "<tr><td><strong>#"+r.rank+"</strong></td><td>"+escapeHTML(r.name)+
          (r.teacher?' <span class="tag">'+tr("teacherTag")+'</span>':"")+"</td><td>"+
          (t.format==="ladder"?r.ladderPoints:usesLeagueTable(t)?r.tablePoints:r.wins)+"</td><td>"+r.played+"</td><td>"+
          (r.scoreFor-r.scoreAgainst)+"</td><td>"+r.refereed+
          (activeTournament().refereePointsEnabled?" · +"+r.refereePoints:"")+"</td></tr>";
      }).join("")+"</tbody></table></div>";
  }
  function standingsPage(container) {
    container.innerHTML=hero(sportLabel(activeTournament().sport)+" / "+currentClass().name,tr("standings"),
      activeTournament().format==="ladder"?tr("sameOrAbove"):usesLeagueTable(activeTournament())?tr("leagueRuleNote"):tr("rankedByWins"),
      '<button class="btn" id="exportStandings">'+tr("exportReport")+"</button>")+
      '<div class="card"><div class="card-head"><small>'+tr("player")+" · "+tr("wins")+" · "+
      tr("difference")+" · "+tr("refCount")+'</small></div><div class="card-body">'+standingTable(standings())+"</div></div>";
    byId("exportStandings").onclick=exportReport;
  }
  function challengesPage(container) {
    var t=activeTournament(),rows=standings(),ps=participants(),roundMatches=t.matches.filter(function (m) {return m.round===t.round;});
    var active=t.format==="ladder";
    var ranks=rows.map(function () {return 0;});
    rows.forEach(function (row) {ranks[row.index]=row.rank;});
    function rankOf(index) {return ranks[index];}
    container.innerHTML=hero(sportLabel(t.sport)+" / "+currentClass().name,tr("challenges"),
      tr("sameOrAbove")+" · "+tr("round")+" "+t.round,
      '<button class="btn" id="challengeSetup">'+tr("setup")+"</button>")+
      (!active?'<div class="notice warning">'+tr("startForLadder")+"</div>":"")+
      '<div class="card challenge-card"><div class="card-head"><h2>'+tr("challenge")+
      '</h2><small>'+tr("autoAccepted")+'</small></div><div class="card-body"><div class="two">'+
      '<div class="field"><label>'+tr("challenger")+'</label><select id="challengerSelect">'+
      ps.map(function (p) {return '<option value="'+p.index+'">'+escapeHTML(p.name)+" · #"+rankOf(p.index)+"</option>";}).join("")+
      '</select></div><div class="field"><label>'+tr("opponent")+'</label><select id="opponentSelect"></select></div></div>'+
      '<div class="field" id="themeField" hidden><label>'+tr("challengeTheme")+
      '</label><select id="themeSelect"><option value="technique">'+tr("themeTechnique")+
      '</option><option value="accuracy">'+tr("themeAccuracy")+'</option><option value="speed">'+tr("themeSpeed")+
      '</option><option value="tactics">'+tr("themeTactics")+'</option><option value="consistency">'+tr("themeConsistency")+
      '</option></select></div><p id="transfer" aria-live="polite"></p><p class="notice">'+tr("autoAccepted")+" "+tr("teacherFixed")+
      '</p><button class="btn primary" id="scheduleChallenge"'+(active&&ps.length>1?"":" disabled")+
      '>⚡ '+tr("launchChallenge")+"</button></div></div>"+
      '<div class="grid" style="margin-top:14px"><section class="card"><div class="card-head"><h2>'+tr("standings")+
      '</h2><small>'+tr("currentRound")+" "+t.round+'</small></div><div class="card-body">'+standingTable(rows)+
      '</div></section><section class="card"><div class="card-head"><h2>'+tr("roundStatus")+
      '</h2></div><div class="card-body"><p>'+roundMatches.filter(function (m) {return m.status==="done";}).length+
      " / "+roundMatches.length+" "+tr("completed")+'</p><button class="btn" id="ladderNextRound">'+
      tr("nextRound")+'</button><p class="notice">'+tr("alreadyPlayed")+"</p></div></section></div>";
    if (active && roundMatches.length) {
      byId("scheduleChallenge").closest(".card").insertAdjacentHTML("afterend",
        '<section class="card" style="margin-top:14px"><div class="card-head"><h2>'+tr("currentRound")+" · "+t.round+
        '</h2></div><div class="card-body">'+roundMatches.map(matchRow).join("")+"</div></section>");
      bindScores(container);
    }
    byId("ladderNextRound").disabled=!active||!roundMatches.length||roundMatches.some(function(m){return m.status!=="done";});
    byId("challengeSetup").onclick=openSetup;
    byId("challengerSelect").onchange=opponents;
    byId("opponentSelect").onchange=updateThemeVisibility;
    byId("scheduleChallenge").onclick=schedule;
    byId("ladderNextRound").onclick=advanceRound;
    opponents();
    function opponents() {
      var from=Number(byId("challengerSelect").value),fromRank=rankOf(from);
      var eligible=rows.filter(function (r) {
        return r.index!==from&&core.challengeAllowed(fromRank,r.rank)&&matchPairAllowed(from,r.index,t.round);
      });
      byId("opponentSelect").innerHTML=eligible.map(function (r) {
        return '<option value="'+r.index+'">'+escapeHTML(r.name)+" · #"+r.rank+"</option>";
      }).join("")||'<option value="">'+tr("noEligible")+"</option>";
      updateThemeVisibility();
      byId("scheduleChallenge").disabled=!active||!eligible.length;
    }
    function updateThemeVisibility() {
      var from=Number(byId("challengerSelect").value),to=Number(byId("opponentSelect").value);
      var valid=active&&byId("opponentSelect").value!=="";
      var teacher=isTeacher(from)||isTeacher(to);
      byId("themeField").hidden=!valid||!teacher;
      var fixed=Number(t.teacherChallengePoints)||1;
      var favorite=Math.max(1,Number(t.favoriteWinPoints)||1);
      var gain=rankOf(from)>rankOf(to)?core.challengeSwing(rankOf(from)-rankOf(to),t):favorite;
      byId("transfer").textContent=valid?tr("winSwing")+" · "+ps[from].name+" +"+(teacher?fixed:gain)+
        " / "+ps[to].name+" +"+(teacher?fixed:favorite):"";
    }
    function schedule() {
      if (!active) {notify(tr("startForLadder"));return;}
      var a=Number(byId("challengerSelect").value),b=Number(byId("opponentSelect").value);
      if (!Number.isFinite(b)||!matchPairAllowed(a,b,t.round)) {notify(tr("alreadyPlayed"));return;}
      var rankA=rankOf(a),rankB=rankOf(b);
      if (!core.challengeAllowed(rankA,rankB)) {notify(tr("noEligible"));return;}
      addFixtureMatches([{a:a,b:b}],t.round,isTeacher(a)||isTeacher(b)?"teacher":"ladder");
      var match=t.matches[t.matches.length-1];
      match.rankA=rankA;match.rankB=rankB;match.rankGap=Math.abs(rankA-rankB);
      match.theme=match.kind==="teacher"?byId("themeSelect").value:"";
      match.pointSettings={favoriteWinPoints:t.favoriteWinPoints,underdogWinPoints:t.underdogWinPoints,maxRankGap:t.maxRankGap};
      persist();render();notify(tr("autoAccepted"));
    }
  }
  function peoplePage(container) {
    var c=currentClass();
    var attendance=c.students.map(function (name) {
      var count=activeTournament().matches.filter(function (m) {
        return m.status==="done"&&(m.a===c.students.indexOf(name)||m.b===c.students.indexOf(name));
      }).length;
      return '<div class="ranking" style="grid-template-columns:1fr 95px 100px"><span class="avatar"><i>'+
        escapeHTML(name.slice(0,2).toUpperCase())+'</i>'+escapeHTML(name)+'</span><span class="tag">'+count+
        " "+tr("played")+'</span><button class="btn smallbtn" data-attendance="'+escapeHTML(name)+'">'+
        tr(c.attendance[name]===false?"absent":"present")+"</button></div>";
    }).join("");
    var teams=c.teams.map(function (team,index) {
      return '<div class="ranking" style="grid-template-columns:1fr 90px 110px"><span class="avatar"><i>TM</i>'+
        escapeHTML(team.name)+'</span><span class="tag">'+(team.members||[]).length+" "+tr("members")+
        '</span><button class="btn smallbtn" data-edit-team="'+index+'">'+tr("editMembers")+"</button></div>";
    }).join("");
    container.innerHTML=hero(c.name+" / "+tr("people"),tr("people"),tr("attendanceText"),
      '<button class="btn" id="importRoster">'+tr("importRoster")+'</button><input id="csvRoster" hidden type="file" accept=".csv,text/csv"><button class="btn" id="newTeam">＋ '+
      tr("team")+'</button><button class="btn primary" id="newStudent">＋ '+tr("addStudent")+"</button>")+
      '<div class="grid"><section class="card"><div class="card-head"><h2>'+tr("attendance")+
      '</h2><small>'+c.students.length+" "+tr("classPlural")+'</small></div><div class="card-body">'+
      (attendance||'<p class="notice">'+tr("noResults")+"</p>")+
      '</div></section><section class="card"><div class="card-head"><h2>'+tr("team")+
      '</h2><small>'+c.teams.length+" "+tr("team")+'</small></div><div class="card-body">'+
      (teams||'<p class="notice">'+tr("noResults")+"</p>")+"</div></section></div>";
    byId("newStudent").onclick=openStudentModal;
    byId("newTeam").onclick=function () {openTeamModal(null);};
    byId("importRoster").onclick=function () {byId("csvRoster").click();};
    byId("csvRoster").onchange=importCSV;
    container.querySelectorAll("[data-attendance]").forEach(function (button) {
      button.onclick=function () {var n=button.dataset.attendance;c.attendance[n]=c.attendance[n]===false;persist();render();};
    });
    container.querySelectorAll("[data-edit-team]").forEach(function (button) {
      button.onclick=function () {openTeamModal(Number(button.dataset.editTeam));};
    });
  }
  function formatDate(value) {
    try { return new Intl.DateTimeFormat(languageMode==="zh"?"zh-CN":"en",{dateStyle:"medium",timeStyle:"short"}).format(new Date(value)); }
    catch (_) {return String(value||"");}
  }
  function sessionsPage(container) {
    var sessions=currentClass().sessions.slice().sort(function (a,b) {return String(b.savedAt).localeCompare(String(a.savedAt));});
    container.innerHTML=hero(currentClass().name+" / "+tr("manage"),tr("sessions"),tr("sessionSaved"),
      '<button class="btn" id="sharedFromSessions">☁ '+tr("sharedSave")+'</button><button class="btn primary" id="saveSession">＋ '+
      tr("saveSession")+"</button>")+
      '<div class="card"><div class="card-head"><h2>'+tr("savedSessions")+'</h2><small>'+sessions.length+
      '</small></div><div class="card-body">'+(sessions.length?sessions.map(function (session) {
        var state=session.state||{};
        return '<div class="session-row"><div><strong>'+escapeHTML(session.name)+'</strong><p>'+
          escapeHTML(sportLabel(state.sport||"Badminton"))+" · "+escapeHTML(formatLabel(state.format||"round"))+
          " · "+escapeHTML(tr("savedAt"))+" "+escapeHTML(formatDate(session.savedAt))+
          '</p></div><button class="btn primary" data-resume-session="'+escapeHTML(session.id)+'">'+tr("resume")+"</button></div>";
      }).join(""):'<p class="notice">'+tr("noSessions")+"</p>")+"</div></div>";
    byId("saveSession").onclick=openSaveSession;
    byId("sharedFromSessions").onclick=workspace?account:openSharedModal;
    if(workspace) byId("sharedFromSessions").textContent="My classes";
    container.querySelectorAll("[data-resume-session]").forEach(function (button) {
      button.onclick=function () {resumeSession(button.dataset.resumeSession);};
    });
  }
  function progressPage(container) {
    var t=activeTournament(),done=t.matches.filter(function (m) {return m.status==="done";}).length;
    var used=new Set(t.matches.filter(function (m) {return m.status==="done";}).flatMap(function (m) {return [m.a,m.b];})).size;
    var rows=standings();
    container.innerHTML=hero(currentClass().name+" / "+tr("review"),tr("progress"),tr("progressText"),
      '<button class="btn" id="saveSessionProgress">'+tr("saveSession")+'</button><button class="btn primary" id="exportProgress">'+tr("classReport")+"</button>")+
      '<div class="stats">'+stat(tr("sessionComplete"),t.matches.length?Math.round(done/t.matches.length*100)+"%":"0%",done+" / "+t.matches.length)+
      stat(tr("recorded"),String(used),tr("participants"))+
      stat(usesLeagueTable(t)?tr("topTablePoints"):tr("topScore"),String(Math.max(0,...rows.map(function (r) {return usesLeagueTable(t)?r.tablePoints:r.ladderPoints;}))),rows[0]?rows[0].name:tr("noResults"))+
      '</div><div class="grid"><section class="card"><div class="card-head"><h2>'+tr("playerProgress")+
      '</h2></div><div class="card-body">'+rows.slice(0,12).map(rankRow).join("")+
      '</div></section><section class="card"><div class="card-head"><h2>'+tr("notes")+
      '</h2></div><div class="card-body"><div class="field"><label>'+tr("noteLabel")+
      '</label><textarea id="teacherNotes" rows="5" placeholder="'+tr("noteLabel")+'">'+escapeHTML(t.notes||"")+
      '</textarea></div><button class="btn primary" id="saveNotes">'+tr("saveNotes")+"</button></div></section></div>";
    byId("saveSessionProgress").onclick=openSaveSession;
    byId("exportProgress").onclick=exportReport;
    byId("saveNotes").onclick=function () {t.notes=byId("teacherNotes").value;persist();notify(tr("saveNotes"));};
  }
  function showModal() {byId("back").classList.add("show");}
  function hideModal() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval=null;timerRunning=false;
    byId("back").classList.remove("show");
  }
  function switchClass(index) {
    persist();
    app.classIndex=Math.max(0,Math.min(app.classes.length-1,Number(index)||0));
    tournament=currentClass()?normalizeTournament(currentClass().tournament):seedTournament();
    page="overview";persist();render();
  }
  function addClass() {
    byId("modal").innerHTML='<h2>'+tr("addClass")+'</h2><p>'+tr("noClassBody")+
      '</p><form id="classForm"><div class="field"><label>'+tr("className")+
      '</label><input id="classNameInput" required maxlength="60" autocomplete="off"></div>'+
      '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" id="cancelClass" type="button">'+
      tr("cancel")+'</button><button class="btn primary" type="submit">'+tr("save")+"</button></div></form>";
    showModal();byId("classNameInput").focus();byId("cancelClass").onclick=hideModal;
    byId("classForm").onsubmit=function (event) {
      event.preventDefault();var name=byId("classNameInput").value.trim();if(!name)return;
      persist();app.classes.push(seedClass(name));app.classIndex=app.classes.length-1;
      tournament=normalizeTournament(currentClass().tournament);page="overview";
      persist();hideModal();render();notify(tr("classCreated"));
    };
  }
  function openStudentModal() {
    byId("modal").innerHTML='<h2>'+tr("addStudent")+'</h2><form id="studentForm"><div class="field"><label>'+
      tr("studentName")+'</label><input id="studentNameInput" required maxlength="80" autocomplete="off"></div>'+
      '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" id="cancelStudent" type="button">'+
      tr("cancel")+'</button><button class="btn primary" type="submit">'+tr("save")+"</button></div></form>";
    showModal();byId("studentNameInput").focus();byId("cancelStudent").onclick=hideModal;
    byId("studentForm").onsubmit=function (event) {
      event.preventDefault();var name=byId("studentNameInput").value.trim();
      if(name){roster().push(uniqueLabel(name));persist();hideModal();render();}
    };
  }
  function openTeamModal(index) {
    var c=currentClass(),team=index==null?null:c.teams[index];
    byId("modal").innerHTML='<h2>'+tr(team? "editMembers":"addTeam")+'</h2><form id="teamForm"><div class="field"><label>'+
      tr("teamName")+'</label><input id="teamNameInput" required maxlength="60" value="'+escapeHTML(team?team.name:"")+
      '"></div><div class="field"><label>'+tr("members")+'</label><div class="member-checks">'+
      c.students.map(function (name,i) {
        var checked=team&&(team.members||[]).indexOf(name)>=0;
        return '<label><input type="checkbox" data-member="'+i+'"'+(checked?" checked":"")+'> '+escapeHTML(name)+"</label>";
      }).join("")+'</div></div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" id="cancelTeam" type="button">'+
      tr("cancel")+'</button><button class="btn primary" type="submit">'+tr("save")+"</button></div></form>";
    showModal();byId("teamNameInput").focus();byId("cancelTeam").onclick=hideModal;
    byId("teamForm").onsubmit=function (event) {
      event.preventDefault();var name=byId("teamNameInput").value.trim();if(!name)return;
      var members=Array.from(byId("teamForm").querySelectorAll("[data-member]:checked")).map(function (box) {return c.students[Number(box.dataset.member)];});
      if(team){team.name=name;team.members=members;}else c.teams.push({name:name,members:members});
      persist();hideModal();render();
    };
  }
  function importCSV(event) {
    var file=event.target.files&&event.target.files[0];if(!file)return;
    var reader=new FileReader();
    reader.onload=function () {
      var rows=String(reader.result||"").split(/\r?\n/).map(function (line) {
        return line.split(",")[0].trim().replace(/^"|"$/g,"");
      }).filter(Boolean);
      if (/^(student|name)$/i.test(rows[0]||"")) rows.shift();
      rows.forEach(function(name){roster().push(uniqueLabel(name));});
      persist();render();notify(tr("rosterImported"));
      event.target.value="";
    };
    reader.readAsText(file);
  }
  function openSetup() {
    selectedFormat=activeTournament().format||"round";
    var t=activeTournament(),c=currentClass();
    if (!t.matches.length) {
      t.mode=defaultModeForSport(t.sport);
      t.scoringMode=defaultScoringForSport(t.sport);
    }
    var language=languageMode;
    var options=sports.map(function (s) {
      return '<option value="'+escapeHTML(s)+'"'+(t.sport===s?" selected":"")+">"+escapeHTML(sportLabel(s))+"</option>";
    }).join("");
    var modes=[["Singles","modeSingles"],["Doubles","modeDoubles"],["Teams","modeTeams"],["Skills challenge","modeSkills"]];
    byId("modal").innerHTML='<h2>'+tr("setup")+'</h2><p>'+tr("pointsRange")+'</p>'+
      '<div class="two"><div class="field"><label>'+tr("sport")+'</label><select id="setupSport">'+options+
      '</select></div><div class="field"><label>'+tr("event")+'</label><select id="setupMode">'+modes.map(function (m) {
        return '<option value="'+m[0]+'"'+(t.mode===m[0]?" selected":"")+">"+tr(m[1])+"</option>";
      }).join("")+'</select></div></div><div class="field"><label>'+tr("format")+
      '</label><div class="formats">'+formats.map(function (f) {
        return '<button type="button" class="format '+(f.id===selectedFormat?"on":"")+'" data-format="'+f.id+
          '"><strong>'+escapeHTML(language==="zh"?f.zh:language==="both"?f.en+" / "+f.zh:f.en)+
          '</strong><span>'+escapeHTML(formatDesc(f.id))+"</span></button>";
      }).join("")+'</div></div><div class="field"><label>'+tr("scoringMode")+
      '</label><div class="formats"><button type="button" class="format '+(t.scoringMode==="points"?"on":"")+
      '" data-scoring="points"><strong>'+tr("pointsMode")+'</strong><span>3–15</span></button><button type="button" class="format '+
      (t.scoringMode==="timed"?"on":"")+'" data-scoring="timed"><strong>'+tr("timedMode")+
      '</strong><span>2–5 min</span></button></div></div><p id="sportRuleHint" class="notice" hidden>'+tr("timedTeamHint")+
      '</p><div class="two" id="pointsSettings"><div class="field"><label>'+
      tr("target")+' (3–15)</label><input id="setupTarget" type="number" min="3" max="15" value="'+t.target+
      '"></div><div class="field"><label>'+tr("winBy")+'</label><input id="setupWinBy" type="number" min="1" max="10" value="'+t.winBy+
      '"></div></div><div class="two"><div class="field" id="durationField"><label>'+tr("minutes")+' (2–5)</label><input id="setupMinutes" type="number" min="2" max="5" value="'+
      t.durationMinutes+'"></div><div class="field"><label>'+tr("courts")+'</label><input id="setupCourts" type="number" min="1" max="30" value="'+
      t.courts+'"></div></div><div class="two"><div class="field"><label>'+tr("refereeAllocation")+
      '</label><select id="setupRef"><option value="rotate">'+tr("rotateRef")+'</option><option value="teacher">'+tr("teacherRef")+
      '</option><option value="none">'+tr("noRef")+'</option></select></div><div class="field"><label>'+tr("teacherName")+
      '</label><input id="teacherNameInput" maxlength="60" value="'+escapeHTML(c.teacherName||"Teacher")+'"></div></div>'+
      '<label class="check-row"><input id="teacherEnabled" type="checkbox"'+(t.teacherEnabled?" checked":"")+'> '+tr("teacherPlayer")+
      '</label><p id="teamModeNotice" class="notice" hidden>'+tr("teacherTeamExcluded")+'</p>'+
      '<div class="card setup-scoring" id="leaguePointsField" hidden><div class="card-head"><h2>'+tr("leaguePoints")+'</h2></div><div class="card-body"><p>'+tr("leagueRuleNote")+
      '</p><div class="two"><div class="field"><label>'+tr("leagueWinPoints")+'</label><input id="leagueWinPointsInput" type="number" min="0" max="20" value="'+t.leagueWinPoints+
      '"></div><div class="field"><label>'+tr("leagueDrawPoints")+'</label><input id="leagueDrawPointsInput" type="number" min="0" max="20" value="'+t.leagueDrawPoints+
      '"></div></div><div class="field"><label>'+tr("leagueLossPoints")+'</label><input id="leagueLossPointsInput" type="number" min="0" max="20" value="'+t.leagueLossPoints+
      '"></div></div></div><div class="card setup-scoring"><div class="card-head"><h2>'+tr("points")+'</h2></div><div class="card-body">'+
      '<div class="two"><div class="field"><label>'+tr("favoritePoints")+'</label><input id="favPoints" type="number" min="1" max="15" value="'+t.favoriteWinPoints+
      '"></div><div class="field"><label>'+tr("upsetPoints")+'</label><input id="upsetPoints" type="number" min="1" max="15" value="'+t.underdogWinPoints+
      '"></div></div><div class="field"><label>'+tr("maxRankGap")+'</label><input id="maxRankGap" type="number" min="1" max="30" value="'+t.maxRankGap+
      '"></div><label class="check-row"><input id="refPointsEnabled" type="checkbox"'+(t.refereePointsEnabled?" checked":"")+'> '+tr("refereePointsOn")+
      '</label><div class="field"><label>'+tr("refereePoints")+'</label><input id="refPoints" type="number" min="0" max="5" step="0.5" value="'+t.refereePoints+
      '"></div></div></div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:13px"><button class="btn" id="cancelSetup">'+
      tr("cancel")+'</button><button class="btn primary" id="beginTournament">'+tr("start")+" →</button></div>";
    showModal();
    byId("setupRef").value=t.refMode||"rotate";
    var refereeChoice=byId("setupRef").value;
    byId("setupMode").value=t.mode||"Singles";
    var openingFormat=selectedFormat;
    var teacherChoice=byId("teacherEnabled").checked;
    function selectScoring(mode) {
      t.scoringMode=mode;
      byId("modal").querySelectorAll("[data-scoring]").forEach(function (other) {
        other.classList.toggle("on",other.dataset.scoring===mode);
      });
    }
    function syncSetupRules() {
      var sport=byId("setupSport").value,mode=byId("setupMode").value;
      var teamEvent=selectedFormat==="teams"||mode==="Teams";
      byId("teacherEnabled").disabled=teamEvent;
      byId("teacherEnabled").checked=teamEvent?false:teacherChoice;
      byId("teamModeNotice").hidden=!teamEvent;
      byId("setupRef").disabled=teamEvent;
      byId("setupRef").value=teamEvent?"none":refereeChoice;
      var isLeague=selectedFormat!=="ladder"&&(selectedFormat==="teams"||
        ((selectedFormat==="round"||selectedFormat==="swiss")&&(isTeamSport(sport)||mode==="Teams")));
      byId("leaguePointsField").hidden=!isLeague;
      byId("pointsSettings").hidden=t.scoringMode!=="points";
      byId("durationField").hidden=t.scoringMode!=="timed";
      byId("sportRuleHint").hidden=!isTeamSport(sport);
    }
    if (selectedFormat==="teams") byId("setupMode").value="Teams";
    byId("teacherEnabled").onchange=function () {teacherChoice=byId("teacherEnabled").checked;};
    byId("setupRef").onchange=function () {refereeChoice=byId("setupRef").value;};
    byId("modal").querySelectorAll("[data-format]").forEach(function (button) {
      button.onclick=function () {
        var previousFormat=selectedFormat;
        selectedFormat=button.dataset.format;
        byId("modal").querySelectorAll("[data-format]").forEach(function (other) {other.classList.toggle("on",other===button);});
        if (selectedFormat==="teams") byId("setupMode").value="Teams";
        else if (previousFormat==="teams"&&byId("setupMode").value==="Teams") {
          byId("setupMode").value=defaultModeForSport(byId("setupSport").value);
        }
        syncSetupRules();
      };
    });
    byId("modal").querySelectorAll("[data-scoring]").forEach(function (button) {
      button.onclick=function () {
        selectScoring(button.dataset.scoring);
        syncSetupRules();
      };
    });
    byId("setupSport").onchange=function () {
      var sport=byId("setupSport").value;
      updateSportArt(sport);
      byId("setupMode").value=defaultModeForSport(sport);
      selectScoring(defaultScoringForSport(sport));
      syncSetupRules();
    };
    byId("setupMode").onchange=function () {
      if (selectedFormat==="teams") byId("setupMode").value="Teams";
      syncSetupRules();
    };
    if (openingFormat==="teams"&&selectedFormat!=="teams"&&!isTeamSport(byId("setupSport").value)) {
      byId("setupMode").value=defaultModeForSport(byId("setupSport").value);
    }
    syncSetupRules();
    byId("cancelSetup").onclick=hideModal;
    byId("beginTournament").onclick=function () {
      var mode=byId("setupMode").value;
      if (selectedFormat==="teams") mode="Teams";
      var isTeams=selectedFormat==="teams"||mode==="Teams";
      var count=isTeams?c.teams.length:mode==="Doubles"?Math.floor(c.students.length/2):c.students.length;
      var includeTeacher=byId("teacherEnabled").checked&&!isTeams;
      if (isTeams&&count<2) {notify(tr("createTeamsFirst"));return;}
      if (count+(includeTeacher?1:0)<2) {notify(tr("addPlayersFirst"));return;}
      if (t.matches.length&&t.matches.some(function (m) {return m.status==="done";})) autoSaveSession();
      tournament=seedTournament();
      tournament.sport=byId("setupSport").value;
      tournament.format=selectedFormat;
      tournament.mode=mode;
      tournament.target=Math.max(3,Math.min(15,Number(byId("setupTarget").value)||11));
      tournament.winBy=Math.max(1,Number(byId("setupWinBy").value)||2);
      tournament.durationMinutes=Math.max(2,Math.min(5,Number(byId("setupMinutes").value)||3));
      tournament.scoringMode=byId("modal").querySelector("[data-scoring].on").dataset.scoring;
      tournament.courts=Math.max(1,Number(byId("setupCourts").value)||1);
      tournament.refMode=byId("setupRef").value;
      tournament.teacherEnabled=includeTeacher;
      tournament.favoriteWinPoints=Math.max(1,Number(byId("favPoints").value)||1);
      tournament.underdogWinPoints=Math.max(tournament.favoriteWinPoints,Number(byId("upsetPoints").value)||5);
      tournament.maxRankGap=Math.max(1,Number(byId("maxRankGap").value)||9);
      tournament.refereePointsEnabled=byId("refPointsEnabled").checked;
      tournament.refereePoints=Math.max(0,Number(byId("refPoints").value)||0);
      tournament.leagueWinPoints=Math.max(0,Math.min(20,Number(byId("leagueWinPointsInput").value)||0));
      tournament.leagueDrawPoints=Math.max(0,Math.min(20,Number(byId("leagueDrawPointsInput").value)||0));
      tournament.leagueLossPoints=Math.max(0,Math.min(20,Number(byId("leagueLossPointsInput").value)||0));
      c.teacherName=byId("teacherNameInput").value.trim()||"Teacher";
      if(workspace){
        tournament.lineup=participants().map(function(p){return p.name;});
        tournament.studentIds=(c.studentIds||[]).slice();
      }
      tournament.startedAt=new Date().toISOString();
      tournament.round=1;
      if (selectedFormat!=="ladder") {
        var first=core.initialPairs(selectedFormat,participants(tournament).map(function (p) {return p.index;}));
        tournament.bracketAdvancers=selectedFormat==="knockout"?first.byes:[];
        addFixtureMatches(first.pairs,1);
      }
      page=selectedFormat==="ladder"?"challenges":"overview";
      persist();hideModal();render();notify(tr("ready"));
    };
  }
  function advanceRound() {
    var t=activeTournament();
    var current=t.matches.filter(function (m) {return m.round===t.round;});
    if (!current.length) {notify(tr(t.format==="ladder"?"noOpponents":"noFixtures"));return;}
    if (current.some(function (m) {return m.status!=="done";})) {notify(tr("finishRound"));return;}
    var recordMap={};
    standings().forEach(function (r) {recordMap[r.index]={wins:r.wins,points:usesLeagueTable(t)?r.tablePoints:r.ladderPoints};});
    var result=core.nextPairs(t.format,participants().map(function (p) {return p.index;}),{
      round:t.round,matches:t.matches,records:recordMap,bracketAdvancers:t.bracketAdvancers
    });
    if (t.format==="ladder") {
      t.round++;persist();render();notify(tr("currentRound")+" "+t.round);return;
    }
    if (result.done||!result.pairs.length) {notify(tr("tournamentComplete"));return;}
    t.round=result.round;
    if (t.format==="knockout") t.bracketAdvancers=result.byes||[];
    addFixtureMatches(result.pairs,t.round);
    persist();render();
  }
  function autoSaveSession() {
    if (!currentClass()||!tournament.matches.length) return;
    var saved=currentClass().sessions.find(function (s) {return s.id===tournament.currentSessionId;});
    var id=tournament.currentSessionId||("session-"+Date.now());
    var title=saved?saved.name:(currentClass().name+" · "+formatLabel(tournament.format)+" · "+new Date().toLocaleDateString());
    var entry={id:id,name:title,savedAt:new Date().toISOString(),state:clone(tournament)};
    var index=currentClass().sessions.findIndex(function (s) {return s.id===id;});
    if (index>=0) currentClass().sessions[index]=entry;else currentClass().sessions.unshift(entry);
    tournament.currentSessionId=id;
  }
  function openSaveSession() {
    var defaultName=currentClass().name+" · "+formatLabel(tournament.format)+" · "+new Date().toLocaleDateString();
    byId("modal").innerHTML='<h2>'+tr("saveSession")+'</h2><p>'+tr("sessionSaved")+
      '</p><div class="field"><label>'+tr("sessionName")+'</label><input id="sessionNameInput" maxlength="100" value="'+
      escapeHTML(defaultName)+'"></div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" id="cancelSession">'+
      tr("cancel")+'</button><button class="btn primary" id="confirmSession">'+tr("save")+"</button></div>";
    showModal();byId("sessionNameInput").focus();byId("cancelSession").onclick=hideModal;
    byId("confirmSession").onclick=function () {
      saveSession(byId("sessionNameInput").value.trim()||defaultName);
      hideModal();page="sessions";render();notify(tr("sessionSaved"));
    };
  }
  function saveSession(name) {
    if (!currentClass()) return;
    var id=tournament.currentSessionId||("session-"+Date.now());
    var record={id:id,name:name,savedAt:new Date().toISOString(),state:clone(tournament)};
    var at=currentClass().sessions.findIndex(function (s) {return s.id===id;});
    if (at>=0) currentClass().sessions[at]=record;else currentClass().sessions.unshift(record);
    tournament.currentSessionId=id;persist();
  }
  function resumeSession(id) {
    var record=currentClass().sessions.find(function (s) {return s.id===id;});
    if (!record||!record.state) {notify(tr("sessionsUnavailable"));return;}
    if(workspace&&tournament.matches.length&&tournament.currentSessionId!==id)autoSaveSession();
    tournament=normalizeTournament(clone(record.state));
    tournament.currentSessionId=record.id;
    repairTournamentReferees(tournament,currentClass());
    persist();page=tournament.format==="ladder"?"challenges":"overview";render();notify(tr("resume"));
  }
  function openScore(id) {
    scoreEditing=activeTournament().matches.find(function (m) {return Number(m.id)===Number(id);});
    if (!scoreEditing) return;
    assignRoundReferees(scoreEditing.round,activeTournament());
    scoreValues=[Number(scoreEditing.sa)||0,Number(scoreEditing.sb)||0];
    timerLeft=Math.max(0,activeTournament().durationMinutes*60-(Number(scoreEditing.elapsedSeconds)||0));
    timerRunning=false;renderScoreModal();showModal();
  }
  function renderScoreModal() {
    var m=scoreEditing,t=activeTournament(),ps=participants();
    var a=ps[Number(m.a)],b=ps[Number(m.b)];
    var blockedReferees=new Set();
    t.matches.forEach(function (other) {
      if (other.id===m.id||Number(other.round)!==Number(m.round)||other.status!=="live") return;
      blockedReferees.add(Number(other.a));blockedReferees.add(Number(other.b));
      if (other.ref!=null) blockedReferees.add(Number(other.ref));
    });
    var refOptions='<option value="">'+tr("noReferee")+"</option>"+ps.filter(function (p) {
      return p.index!==Number(m.a)&&p.index!==Number(m.b)&&!blockedReferees.has(p.index);
    }).map(function (p) {
      return '<option value="'+p.index+'"'+(m.ref!=null&&Number(m.ref)===p.index?" selected":"")+'>'+escapeHTML(p.name)+"</option>";
    }).join("");
    var timerMarkup=t.scoringMode==="timed"
      ?'<div class="timer-box"><strong id="timerReadout">'+formatTime(timerLeft)+'</strong><button type="button" class="btn" id="timerToggle">'+
        tr(timerRunning?"pauseTimer":"startTimer")+'</button><button type="button" class="btn" id="timerReset">'+tr("resetTimer")+"</button></div>":"";
    byId("modal").innerHTML='<h2>'+tr("recordScore")+' · '+tr("court")+" "+escapeHTML(m.court||"—")+
      '</h2><p>'+escapeHTML(sportLabel(t.sport))+" · "+tr("round")+" "+m.round+" · "+
      (t.scoringMode==="points"?tr("target")+" "+t.target+" · "+tr("winBy")+" "+t.winBy:tr("minutes")+" "+t.durationMinutes)+
      (m.kind==="teacher"?" · "+tr("teacherChallenge")+" · "+escapeHTML(tr("theme")+" "+themeLabel(m.theme)):"")+
      '</p><div class="scoreboard">'+[0,1].map(function (side) {
        var name=side?b:a;
        return '<div class="scoreteam"><b>'+escapeHTML(name?name.name:"—")+'</b><div class="bigscore">'+scoreValues[side]+
          '</div><div class="scorecontrols"><button type="button" data-point="'+side+'" data-delta="-1" aria-label="Minus">−</button>'+
          '<button type="button" data-point="'+side+'" data-delta="1" aria-label="Plus">＋</button></div></div>';
      }).join("")+'</div>'+timerMarkup+'<div class="field"><label>'+tr("referee")+'</label><select id="scoreRef">'+refOptions+
      '</select></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:15px"><small>'+
      (m.kind==="teacher"?tr("teacherFixed"):tr("pointsRule"))+
      '</small><div style="display:flex;gap:7px"><button class="btn" id="scoreCancel">'+tr("cancel")+
      '</button><button class="btn primary" id="scoreSave">'+tr("confirmResult")+"</button></div></div>";
    byId("modal").querySelectorAll("[data-point]").forEach(function (button) {
      button.onclick=function () {
        var side=Number(button.dataset.point),delta=Number(button.dataset.delta);
        scoreValues[side]=Math.max(0,scoreValues[side]+delta);renderScoreModal();
      };
    });
    byId("scoreCancel").onclick=hideModal;
    byId("scoreSave").onclick=saveScore;
    if (byId("timerToggle")) byId("timerToggle").onclick=toggleTimer;
    if (byId("timerReset")) byId("timerReset").onclick=function () {
      timerRunning=false;if(timerInterval)clearInterval(timerInterval);timerInterval=null;
      timerLeft=t.durationMinutes*60;scoreEditing.elapsedSeconds=0;renderScoreModal();
    };
  }
  function themeLabel(theme) {
    var key={technique:"themeTechnique",accuracy:"themeAccuracy",speed:"themeSpeed",tactics:"themeTactics",consistency:"themeConsistency"}[theme];
    return key?tr(key):theme||"";
  }
  function formatTime(seconds) {
    var value=Math.max(0,Number(seconds)||0);
    return Math.floor(value/60)+":"+String(value%60).padStart(2,"0");
  }
  function toggleTimer() {
    if (timerRunning) {
      clearInterval(timerInterval);timerInterval=null;timerRunning=false;renderScoreModal();return;
    }
    if (timerLeft<=0) timerLeft=activeTournament().durationMinutes*60;
    timerRunning=true;renderScoreModal();
    timerInterval=setInterval(function () {
      timerLeft=Math.max(0,timerLeft-1);
      scoreEditing.elapsedSeconds=activeTournament().durationMinutes*60-timerLeft;
      var readout=byId("timerReadout");
      if (readout) readout.textContent=formatTime(timerLeft);
      if (timerLeft<=0) {
        clearInterval(timerInterval);timerInterval=null;timerRunning=false;
        var toggle=byId("timerToggle");if(toggle)toggle.textContent=tr("startTimer");
        notify(tr("timedMode"));
      }
    },1000);
  }
  function saveScore() {
    var t=activeTournament(),sa=scoreValues[0],sb=scoreValues[1];
    if (t.scoringMode==="points"&&(Math.max(sa,sb)<t.target||Math.abs(sa-sb)<t.winBy)) {
      notify(tr("pointsRule"));return;
    }
    if (t.format==="knockout"&&sa===sb) {notify(tr("knockoutTie"));return;}
    if (scoreEditing.kind==="teacher"&&sa===sb) {notify(tr("knockoutTie"));return;}
    var old={id:scoreEditing.id,sa:scoreEditing.sa,sb:scoreEditing.sb,status:scoreEditing.status};
    t.history.push(old);
    scoreEditing.sa=sa;scoreEditing.sb=sb;scoreEditing.status="done";
    scoreEditing.finishedAt=new Date().toISOString();
    scoreEditing.elapsedSeconds=t.scoringMode==="timed"?Math.max(0,t.durationMinutes*60-timerLeft):0;
    var selectedRef=byId("scoreRef").value;
    scoreEditing.ref=selectedRef===""?null:Number(selectedRef);
    if (timerInterval) clearInterval(timerInterval);
    timerInterval=null;timerRunning=false;
    var next=t.matches.find(function (m) {return m.round===t.round&&m.status==="ready";});
    if (next&&old.status==="live"&&scoreEditing.round===t.round) {
      next.court=scoreEditing.court;
      next.status="live";
    }
    assignRoundReferees(t.round,t);
    persist();hideModal();render();notify(tr("scoreSaved"));
  }
  function exportReport() {
    var rows=[["Rank","Player","Type","Ladder points","Table points","Wins","Played","Points for","Points against","Refereed","Referee points"]];
    standings().forEach(function (r) {
      rows.push([r.rank,r.name,r.type,r.ladderPoints,r.tablePoints,r.wins,r.played,r.scoreFor,r.scoreAgainst,r.refereed,r.refereePoints]);
    });
    var csv=rows.map(function (row) {
      return row.map(function (value) {return '"'+String(value==null?"":value).replace(/"/g,'""')+'"';}).join(",");
    }).join("\n");
    download("tournament-studio-report.csv","\ufeff"+csv,"text/csv;charset=utf-8");
  }
  function download(name,content,type) {
    var link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([content],{type:type}));
    link.download=name;link.click();setTimeout(function () {URL.revokeObjectURL(link.href);},1200);
  }
  function backup() {persist();download("tournament-studio-backup.json",JSON.stringify(app,null,2),"application/json");}
  function restoreFile(file,handle) {
    var reader=new FileReader();
    reader.onload=function () {
      try {
        var parsed=JSON.parse(reader.result);
        if (!parsed||!Array.isArray(parsed.classes)||parsed.classes.some(function(c){return !c||typeof c.name!=="string";})) throw new Error("Invalid backup");
        var incoming=loadAppFromObject(parsed);
        if (incoming.classes.some(function(c){return c.tournament.matches.some(function(m){return !m||typeof m!=="object";});})) throw new Error("Invalid match");
        var repaired=false;
        incoming.classes.forEach(function (c) {if(repairClassReferees(c))repaired=true;});
        selectShared(handle||null,reader.result);
        app=incoming;
        app.classIndex=Math.max(0,Math.min(app.classes.length-1,Number(app.classIndex)||0));
        languageMode=app.languageMode||"en";
        tournament=currentClass()?normalizeTournament(currentClass().tournament):seedTournament();
        persist();hideModal();page="overview";render();notify(tr("resume"));
      } catch (error) {notify("This JSON backup could not be opened.");}
    };
    reader.readAsText(file);
  }
  function loadAppFromObject(parsed) {
    var classes=(parsed.classes||[]).map(function (item) {
      var c=Object.assign(seedClass(item.name),item);
      c.students=Array.isArray(c.students)?c.students:[];
      c.teams=Array.isArray(c.teams)?c.teams:[];
      c.sessions=Array.isArray(c.sessions)?c.sessions:[];
      c.tournament=item.tournament?normalizeTournament(item.tournament):seedTournament();
      return c;
    });
    var index=Math.max(0,Math.min(classes.length-1,Number(parsed.classIndex)||0));
    if (classes[index]&&(!parsed.version||parsed.version<2)&&!parsed.classes[index].tournament) classes[index].tournament=normalizeTournament(parsed);
    return {version:2,languageMode:parsed.languageMode||"en",classIndex:index,classes:classes};
  }
  function openBackupModal() {
    byId("modal").innerHTML='<h2>'+tr("backupRestore")+'</h2><p>'+tr("saved")+'</p>'+
      '<div style="display:flex;gap:8px;justify-content:flex-end"><input id="restoreInput" type="file" accept=".json,application/json" hidden>'+
      '<button class="btn" id="restoreButton">'+tr("restore")+'</button><button class="btn primary" id="downloadBackup">'+
      tr("downloadBackup")+'</button><button class="btn" id="closeBackup">'+tr("close")+"</button></div>";
    showModal();
    byId("closeBackup").onclick=hideModal;
    byId("downloadBackup").onclick=function () {backup();hideModal();};
    byId("restoreButton").onclick=function () {byId("restoreInput").click();};
    byId("restoreInput").onchange=function (event) {
      var file=event.target.files&&event.target.files[0];if(file)restoreFile(file);
    };
  }
  function openSharedModal() {
    byId("modal").innerHTML='<h2>☁ '+tr("sharedSave")+'</h2><p>'+tr("sharedHelp")+
      '</p><p class="notice">'+tr("sharedFallback")+'</p><div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">'+
      '<input id="sharedFileInput" type="file" accept=".json,application/json" hidden><button class="btn" id="sharedOpen">'+
      tr("openShared")+'</button><button class="btn" id="sharedDownload">'+tr("downloadBackup")+
      '</button><button class="btn primary" id="sharedConnect">'+tr("connectShared")+
      '</button><button class="btn" id="sharedClose">'+tr("close")+"</button></div>";
    showModal();
    if (sharedHandle) {
      var disconnect=document.createElement("button");
      disconnect.className="btn";
      disconnect.textContent=tr("disconnect")+" · "+sharedHandle.name;
      disconnect.onclick=function () {selectShared(null);persist();hideModal();};
      byId("sharedClose").before(disconnect);
    }
    byId("sharedClose").onclick=hideModal;
    byId("sharedDownload").onclick=function () {backup();};
    byId("sharedConnect").onclick=connectSharedFile;
    byId("sharedOpen").onclick=openExistingSharedFile;
    byId("sharedFileInput").onchange=function (event) {
      var file=event.target.files&&event.target.files[0];
      if(file&&confirm(tr("replaceData")))restoreFile(file);
    };
  }
  function openDatabase() {
    return new Promise(function (resolve,reject) {
      if (!window.indexedDB) {reject(new Error("IndexedDB unavailable"));return;}
      var request=indexedDB.open(DB_NAME,1);
      request.onupgradeneeded=function () {request.result.createObjectStore(DB_STORE);};
      request.onsuccess=function () {resolve(request.result);};
      request.onerror=function () {reject(request.error);};
    });
  }
  function dbGet(key) {
    return openDatabase().then(function (db) {
      return new Promise(function (resolve,reject) {
        var request=db.transaction(DB_STORE,"readonly").objectStore(DB_STORE).get(key);
        request.onsuccess=function () {resolve(request.result||null);};
        request.onerror=function () {reject(request.error);};
      });
    });
  }
  function dbSet(key,value) {
    return openDatabase().then(function (db) {
      return new Promise(function (resolve,reject) {
        var request=db.transaction(DB_STORE,"readwrite").objectStore(DB_STORE).put(value,key);
        request.onsuccess=function () {resolve();};
        request.onerror=function () {reject(request.error);};
      });
    });
  }
  var sharedText=null,connection=0,writeQueue=Promise.resolve();
  function rememberShared() {
    var record=sharedHandle?{handle:sharedHandle,text:sharedText}:null;
    return dbSet("sharedHandle",record).catch(function () {notify(tr("permissionNeeded"));});
  }
  function selectShared(handle,text) {
    clearTimeout(sharedWriteTimer);
    connection++;
    sharedHandle=handle;
    sharedText=handle?text:null;
    return rememberShared();
  }
  function writeSharedFile() {
    var handle=sharedHandle,id=connection,data=JSON.stringify(app,null,2);
    writeQueue=writeQueue.then(async function () {
      if (!handle||id!==connection) return;
      if (await handle.queryPermission({mode:"readwrite"})!=="granted") throw new Error("permission");
      var current=await (await handle.getFile()).text();
      if (id!==connection) return;
      if (current!==sharedText) {
        selectShared(null);
        setSaveStatus(tr("changedFile"));notify(tr("changedFile"));return;
      }
      if (data!==current) {
        var stream=await handle.createWritable();
        try {
          await stream.write(data);
          if (id!==connection) return stream.abort();
          await stream.close();
        } catch (error) {
          await stream.abort().catch(function () {});
          throw error;
        }
        if (id!==connection) return;
        sharedText=data;
        await rememberShared();
      }
      if (id===connection) setSaveStatus(tr("sharedSaved"));
    }).catch(function () {
      if (id===connection) {setSaveStatus(tr("permissionNeeded"));notify(tr("permissionNeeded"));}
    });
    return writeQueue;
  }
  function connectSharedFile() {
    if (!window.showSaveFilePicker) {
      backup();notify(tr("sharedFallback"));return;
    }
    window.showSaveFilePicker({
      suggestedName:"Tournament-Studio-Shared-Sessions.json",
      types:[{description:"Tournament Studio shared sessions",accept:{"application/json":[".json"]}}]
    }).then(function (handle) {
      return handle.getFile().then(async function (file) {
        var text=await file.text();
        await selectShared(handle,text);
        return writeSharedFile();
      });
    }).catch(function (error) {
      if (error&&error.name!=="AbortError") notify(tr("permissionNeeded"));
    });
  }
  function openExistingSharedFile() {
    if (!window.showOpenFilePicker) {byId("sharedFileInput").click();return;}
    window.showOpenFilePicker({
      multiple:false,
      types:[{description:"Tournament Studio session",accept:{"application/json":[".json"]}}]
    }).then(function (handles) {
      var handle=handles[0];if(!handle)return;
      return handle.requestPermission({mode:"readwrite"}).then(function (permission) {
        if (permission!=="granted") throw new Error("permission");
        return handle.getFile();
      }).then(function (file) {
        if (confirm(tr("replaceData"))) restoreFile(file,handle);
      });
    }).catch(function (error) {
      if (error&&error.name!=="AbortError") notify(tr("permissionNeeded"));
    });
  }
  function initializeSharedHandle() {
    dbGet("sharedHandle").then(function (record) {
      if (!record||connection) return;
      if (!record.handle) {setSaveStatus(tr("permissionNeeded"));return;}
      var handle=record.handle;
      sharedHandle=handle;
      sharedText=record.text;
      return handle.queryPermission({mode:"readwrite"}).then(function (permission) {
        setSaveStatus(permission==="granted"?tr("sharedConnected"):tr("permissionNeeded"));
      });
    }).catch(function () {});
  }
  function updateSplash() {
    byId("splashLang").textContent=languageMode==="en"?"EN":languageMode==="zh"?"中文":"EN + 中文";
    byId("splashEyebrow").textContent=languageMode==="zh"?"体育与体育教育 · 赛事管理":languageMode==="both"?
      "SPORTS & PE / 体育与体育教育 · TOURNAMENT STUDIO / 赛事管理":"SPORTS & PE · TOURNAMENT STUDIO";
    var title=languageMode==="zh"?"今天，<br>开赛。":"Make today<br>match day.";
    var intro=words.intro[languageMode==="zh"?1:0];
    if (languageMode==="both") intro=words.intro[0]+" / "+words.intro[1];
    byId("splashTitle").innerHTML=title;
    byId("splashIntro").textContent=intro;
    var selectedSport=byId("firstSport").value||activeTournament().sport;
    byId("firstSport").innerHTML=sports.map(function (sport) {
      return '<option value="'+escapeHTML(sport)+'">'+escapeHTML(sportLabel(sport))+"</option>";
    }).join("");
    byId("firstSport").value=selectedSport;
    updateSportArt(selectedSport);
    byId("chooseSport").textContent="01 / "+tr("selectSport");
    byId("splashSportName").textContent=languageMode==="zh"?"球场由你主宰":languageMode==="both"?"COURT IS YOURS / 球场由你主宰":"COURT IS YOURS";
    if(byId("printView")) printLabels();
    byId("enterApp").textContent=tr("enterStudio")+" →";
    byId("stepOne").textContent=tr("stepOne");
    byId("stepTwo").textContent=tr("stepTwo");
    byId("stepThree").textContent=tr("stepThree");
    byId("localNote").textContent=tr("saved");
    var stepHeadings=document.querySelectorAll(".splash-aside .step b");
    ["firstStep","secondStep","thirdStep"].forEach(function (key,index) {
      if (stepHeadings[index]) stepHeadings[index].textContent=tr(key);
    });
  }
  function switchSport(sport) {
    if (sports.indexOf(sport)<0) return;
    if(workspace&&tournament.sport!==sport&&tournament.matches.length){
      if(!confirm("Save this tournament and switch sports?")){render();return;}
      autoSaveSession();tournament=seedTournament();
    }
    tournament.sport=sport;
    if (!tournament.matches.length) {
      tournament.mode=defaultModeForSport(sport);
      tournament.scoringMode=defaultScoringForSport(sport);
    }
    persist();updateSportArt(sport);render();
    notify(tr("switchSport")+": "+sportLabel(sport));
  }
  function uniqueLabel(name){
    if(!workspace)return name;
    var label=name,n=2;
    while(roster().includes(label))label=name+" ("+(n++)+")";
    return label;
  }
  function account(){
    Workspaces.menu(currentClass(),function(item){
      var c=seedClass(item.name);
      c.students=item.students;
      c.studentIds=item.ids;
      app.classes.push(c);
      switchClass(app.classes.length-1);
    });
  }
  function printLabels(){
    byId("printView").textContent=tr("printView");
    byId("printResults").textContent=tr("printResults");
  }
  function setupPrint(){
    byId("printView").onclick=function(){window.print();};
    byId("printResults").onclick=function(){
      if(!currentClass()){notify(tr("noClass"));return;}
      var t=activeTournament(),report=byId("paperReport");
      report.innerHTML="<h1>"+escapeHTML(currentClass().name)+" · "+escapeHTML(sportLabel(t.sport))+
        "</h1><p>"+escapeHTML([Workspaces.name,formatLabel(t.format),new Date().toLocaleDateString()].filter(Boolean).join(" · "))+
        "</p><h2>"+tr("standings")+"</h2>"+standingTable(standings())+"<h2>"+tr("matches")+"</h2>"+
        t.matches.map(matchRow).join("");
      document.body.classList.add("reportOnly");
      window.print();
    };
    window.addEventListener("afterprint",function(){
      document.body.classList.remove("reportOnly");
      byId("paperReport").replaceChildren();
    });
    printLabels();
  }
  function revealStudio() {
    byId("splash").classList.add("hidden");
    $(".shell").removeAttribute("inert");
  }
  function slideshow() {
    var splash=byId("splash"),intro=byId("sportIntro"),frame=byId("sportFade"),skip=byId("sportCycle");
    var choices=$(".splash-layout"),lang=byId("splashLang"),picker=byId("firstSport");
    var motion=matchMedia("(prefers-reduced-motion: reduce)"),i=0,timer,retire,finalTimer,loadTimer;
    var current=null,finished=false,leaving=false,ready=new Set();
    if(motion.matches){picker.focus({preventScroll:true});return;}
    skip.textContent=tr("skip");
    intro.hidden=false;
    splash.classList.add("sport-intro-running");
    choices.inert=lang.inert=true;
    function finish(){
      if(finished)return;
      finished=true;
      [timer,retire,finalTimer,loadTimer].forEach(clearTimeout);
      document.removeEventListener("keydown",onKey);
      motion.removeEventListener("change",onMotion);
      intro.hidden=true;
      intro.classList.remove("intro-leaving");
      splash.classList.remove("sport-intro-running");
      choices.inert=lang.inert=false;
      frame.replaceChildren();
      picker.focus({preventScroll:true});
    }
    function dissolveOut() {
      if(finished||leaving)return;
      leaving=true;
      // Show the sport selection behind the outgoing intro, not the studio.
      splash.classList.remove("sport-intro-running");
      intro.classList.add("intro-leaving");
      finalTimer=setTimeout(finish,470);
    }
    function onKey(event) {if(event.key==="Escape"){event.preventDefault();finish();}}
    function onMotion(event) {if(event.matches)finish();}
    skip.onclick=finish;
    document.addEventListener("keydown",onKey);
    motion.addEventListener("change",onMotion);
    skip.focus({preventScroll:true});
    function advance() {
      if(finished)return;
      while(i<preloadedSportArtwork.length &&
        !ready.has(preloadedSportArtwork[i]))i++;
      if(i===preloadedSportArtwork.length){dissolveOut();return;}
      var previous=current,slide=current=preloadedSportArtwork[i++];
      slide.alt="";
      frame.append(slide);
      // Keep the previous decoded photo visible underneath until the dissolve is complete.
      void slide.offsetWidth;
      slide.classList.add("ready");
      if(previous)retire=setTimeout(function(){previous.remove();},400);
      timer=setTimeout(advance,560);
    }
    // Wait briefly for the approved artwork; failed or slow assets cannot insert a blank frame.
    var decoded=preloadedSportArtwork.map(function(img){return img.decode().then(function(){ready.add(img);},function(){});});
    var deadline=new Promise(function(resolve){loadTimer=setTimeout(resolve,700);});
    Promise.race([Promise.all(decoded),deadline]).then(function(){
      clearTimeout(loadTimer);
      if(!ready.size){finish();return;}
      advance();
    });
  }
  function initialize() {
    var first=byId("firstSport");
    first.innerHTML=sports.map(function (sport) {
      return '<option value="'+escapeHTML(sport)+'">'+escapeHTML(sportLabel(sport))+"</option>";
    }).join("");
    first.value=activeTournament().sport;
    first.onchange=function () {updateSportArt(first.value);};
    byId("enterApp").onclick=function () {
      tournament.sport=first.value;
      if (!tournament.matches.length) {
        tournament.mode=defaultModeForSport(first.value);
        tournament.scoringMode=defaultScoringForSport(first.value);
      }
      revealStudio();
      persist();updateSportArt(tournament.sport);render();
    };
    byId("langBtn").onclick=cycleLanguage;
    byId("splashLang").onclick=cycleLanguage;
    byId("classSelect").onchange=function (event) {switchClass(event.target.value);};
    byId("activeSportSelect").onchange=function (event) {switchSport(event.target.value);};
    byId("addClass").onclick=addClass;
    byId("addTeam").onclick=function () {if(currentClass())openTeamModal(null);else addClass();};
    byId("backupBtn").onclick=openBackupModal;
    byId("oneDriveBtn").onclick=openSharedModal;
    byId("fullBtn").onclick=function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    };
    byId("back").onclick=function (event) {if(event.target.id==="back")hideModal();};
    document.addEventListener("keydown",function (event) {if(event.key==="Escape")hideModal();});
    updateSplash();
    updateSportArt(first.value);
    var repaired=false;
    app.classes.forEach(function (c) {if(repairClassReferees(c))repaired=true;});
    if(repaired&&currentClass())tournament=normalizeTournament(currentClass().tournament);
    if(repaired)persist();
    render();
    if (!workspace) initializeSharedHandle();
    else {
      byId("backupBtn").removeAttribute("title");
      byId("backupBtn").style.display="none";
      byId("oneDriveBtn").textContent=Workspaces.name+" ▾";
      byId("oneDriveBtn").onclick=account;
      revealStudio();
      render();
      setSaveStatus("Signed in · "+Workspaces.name);
    }
    setupPrint();
    if(!workspace) slideshow();

  }
  window.TournamentStudio={
    core:core,
    state:function () {return clone(app);},
    standings:function () {return clone(standings());},
    currentTournament:function () {return clone(activeTournament());},
    switchLanguage:setLanguage,
    switchSport:switchSport,
    advanceRound:advanceRound,
    exportReport:exportReport
  };
  initialize();
});
