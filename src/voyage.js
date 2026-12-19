const sceneTranslations = {
  "Returning Sails": "远浦归帆", "Village Sunset": "渔村夕照", "Temple Bells": "烟寺晚钟", "Night Rain": "潇湘夜雨",
  "Autumn Moon": "洞庭秋月", "Evening Snow": "江天暮雪", "Mountain Market": "山市晴岚", "Wild Geese": "平沙落雁",
  "Fishing Nets": "晒网汀", "Maple Bridge": "枫溪石梁", "Pine Falls": "松壑鸣泉", "Lotus Lights": "莲灯渡",
  "First Frost": "寒汀初霜", "Spring Thaw": "残雪听泉", "Tea Fields": "茶垄春风", "Island Sails": "长洲风帆",
  "Pavilion": "桥亭", "Sails": "归帆", "Village lane": "村巷", "Waterwheel": "水车", "Bell tower": "钟楼", "Temple path": "香径",
  "Veranda": "雨廊", "Tea table": "茶席", "Moonlight": "借月", "Boat": "泛舟", "Snow lodge": "雪庐", "Stone bridge": "石桥",
  "Market street": "山街", "Pagoda": "塔影", "Reeds": "芦汀", "Flock": "雁阵", "Along the river": "途中",
  "Nets": "晒网", "Skiff": "舢板", "Bridge": "枫桥", "Covered boat": "乌篷", "Waterfall": "飞瀑", "Rocks": "泉石",
  "Lanterns": "莲灯", "Lotus": "荷影", "Plum blossom": "寒梅", "Lone boat": "孤舟", "Spring": "雪泉", "First bloom": "初花",
  "Tea stall": "茶棚", "New leaves": "春树", "Waterbirds": "水鸟",
  "Late afternoon": "申末", "Sunset": "酉初", "Dusk": "酉正", "Evening": "戌时", "Midnight": "子夜",
  "Winter dusk": "冬暮", "Morning": "辰初", "Afternoon": "申时",
};

const stopNumerals = {
  zh: ["一", "二", "三", "四", "五", "六", "七", "八"],
  en: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"],
};

const uiTranslations = {
  zh: {
    title: "梦溪 · 潇湘八景", description: "滚动鼠标，沿江游览潇湘八景，听雨声、雁鸣和寺院晚钟。", loading: "潇湘八景", preparing: "正在准备画卷", light: "正在准备光影", language: "EN", switchLanguage: "Switch to English",
    canvas: "滚轮巡游，拖动环看。按 E 入景，滚轮推拉，Esc 返回。空格播放或暂停，数字键选景，R 归位。", filmStatus: "正在准备放映 · 点击画面或按 Esc 取消",
    main: "梦溪 · 潇湘八景", wordmark: "潇湘八景", wordmarkAria: "选景与设置", menuHeading: "八景目录", closeMenu: "关闭菜单", atmosphereHeading: "景致调节", audioHeading: "放映与声音",
    voyage: "巡游控制", places: "选择一景", enter: "入景", back: "返回巡游",
    previous: "上一景", next: "下一景", play: "自动巡游", pause: "暂停巡游", resume: "继续巡游", speedTitle: "切换巡游速度", speedAria: "巡游速度 {speed} 倍，点击切换",
    route: "江上行程", sound: "环境声", lamps: "灯火", dusk: "暮色", bell: "叩钟", reset: "归位", film: "放映", music: "配乐", ambience: "环境声", score: "配乐",
    filmTitle: "播放短片，按 Esc 退出。", errorWebgl: "当前浏览器未启用 WebGL 2 图形加速，请在设置中开启硬件加速后刷新。", errorLoad: "江景载入失败，请刷新页面。",
  },
  en: {
    title: "Eight Views of Xiaoxiang", description: "Travel through eight real-time landscapes as the seasons turn, with rain, geese, temple bells, and original music.", loading: "Eight Views of Xiaoxiang", preparing: "Preparing the river", light: "Setting the light", language: "中文", switchLanguage: "切换到中文",
    canvas: "Scroll to travel, drag to look around. Press E to explore, then scroll to zoom. Escape returns to the river. Space plays or pauses. Press 1 to 8 to select a scene, R to reset.", filmStatus: "Loading film · Tap or press Esc to cancel",
    main: "Eight Views of Xiaoxiang", wordmark: "Eight Views", wordmarkAria: "Scenes and settings", menuHeading: "Eight Views", closeMenu: "Close menu", atmosphereHeading: "Atmosphere", audioHeading: "Film & Sound",
    voyage: "River controls", places: "Choose a scene", enter: "Explore", back: "Back",
    previous: "Previous scene", next: "Next scene", play: "Play tour", pause: "Pause tour", resume: "Resume tour", speedTitle: "Change tour speed", speedAria: "Tour speed {speed}×. Click to change.",
    route: "River route", sound: "Ambient sound", lamps: "Lanterns", dusk: "Dusk", bell: "Ring bell", reset: "Reset", film: "Film", music: "Music", ambience: "Ambience", score: "Music",
    filmTitle: "Play the film. Press Esc to exit.", errorWebgl: "WebGL 2 hardware acceleration is unavailable. Enable it in browser settings and reload.", errorLoad: "The river could not load. Please refresh the page.",
  },
};

let currentLanguage = "zh";
const localize = value => currentLanguage === "zh" ? sceneTranslations[value] ?? value : value;

async function openRiver() {
  const byId = name => document.getElementById(name);
  const languageToggle = byId("language-toggle");
  const canvas = byId("landscape");
  const menu = byId("river-menu");
  const controls = byId("voyage");
  const slider = byId("route");
  const tourButton = byId("tour");
  const menuOpen = () => menu.matches(":popover-open");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const loadingStage = byId("loading-stage");
  let loadingIndex;
  function updateLoading() {
    const text = uiTranslations[currentLanguage];
    if (loadingIndex === undefined) loadingStage.textContent = text.preparing;
    else if (loadingIndex === stops.length) loadingStage.textContent = text.light;
    else loadingStage.textContent = `${loadingIndex + 1} / ${stops.length} · ${localize(stops[loadingIndex].name)}`;
  }
  function setLanguage(next) {
    currentLanguage = next;
    const text = uiTranslations[currentLanguage];
    document.documentElement.lang = currentLanguage === "zh" ? "zh-CN" : "en";
    document.title = text.title;
    document.querySelector('meta[name="description"]').content = text.description;
    document.querySelector('meta[property="og:title"]').content = text.title;
    document.querySelector('meta[property="og:description"]').content = text.description;
    byId("loading-title").textContent = text.loading;
    updateLoading();
    languageToggle.dataset.lang = next;
    languageToggle.lang = next === "zh" ? "en" : "zh-CN";
    languageToggle.setAttribute("aria-label", text.switchLanguage);
    languageToggle.title = text.switchLanguage;
    setCalligraphyLanguage(currentLanguage);
    const notice = byId("notice");
    if (notice.dataset.message) notice.textContent = text[notice.dataset.message];
    if (!document.body.dataset.ready) return;
    updateControls();
    dirty = true;
    showControls();
    requestDraw();
  }

  function updateControls() {
    const text = uiTranslations[currentLanguage];
    document.querySelector("main").setAttribute("aria-label", text.main);
    canvas.setAttribute("aria-label", text.canvas);
    byId("film-status").textContent = text.filmStatus;
    byId("wordmark-label").textContent = text.wordmark;
    byId("wordmark").setAttribute("aria-label", text.wordmarkAria);
    menu.setAttribute("aria-label", text.wordmarkAria);
    byId("menu-heading").textContent = text.menuHeading;
    byId("menu-close").setAttribute("aria-label", text.closeMenu);
    byId("menu-close").title = text.closeMenu;
    byId("atmosphere-heading").textContent = text.atmosphereHeading;
    byId("audio-heading").textContent = text.audioHeading;
    byId("voyage").setAttribute("aria-label", text.voyage);
    byId("places").setAttribute("aria-label", text.places);
    byId("previous").setAttribute("aria-label", text.previous);
    byId("previous").title = text.previous;
    byId("next").setAttribute("aria-label", text.next);
    byId("next").title = text.next;
    byId("speed").title = text.speedTitle;
    byId("speed").setAttribute("aria-label", text.speedAria.replace("{speed}", speed));
    byId("route").setAttribute("aria-label", text.route);
    byId("sound-toggle").setAttribute("aria-label", text.sound);
    byId("sound-toggle").title = text.sound;
    byId("lamps").querySelector("span").textContent = text.lamps;
    byId("dusk").querySelector("span").textContent = text.dusk;
    byId("bell").querySelector("span").textContent = text.bell;
    byId("recenter").querySelector("span").textContent = text.reset;
    byId("cinema-label").textContent = `${text.film} · ${floor(reelLength / 60)}:${String(reelLength % 60).padStart(2, "0")}`;
    byId("cinema").title = text.filmTitle;
    byId("music-label").textContent = text.music;
    byId("field-label").textContent = text.ambience;
    byId("score-label").textContent = text.score;
    sceneButtons.forEach((button, index) => {
      button.querySelector(".place-num").textContent = stopNumerals[currentLanguage][index];
      button.querySelector(".place-name").textContent = localize(stops[index].name);
      button.querySelector(".place-hour").textContent = localize(stops[index].hour);
    });
    landmark = undefined;
    updateCaption();
    updateTransport();
    updateMode();
  }
  languageToggle.addEventListener("click", () => setLanguage(currentLanguage === "zh" ? "en" : "zh"));
  document.querySelector("main").inert = true;
  const view = await createRiver(canvas);
  const journey = await loadJourney(view,index=>{
    if (index === loadingIndex) return;
    loadingIndex = index;
    updateLoading();
  });
  loadingIndex = stops.length;
  updateLoading();
  await view.ready;
  const { uniforms } = view;
  const home = { yaw:0, tilt:0, zoom:1, dive:0, detail:0 };
  const pose = { ...home };
  const target = { ...home };
  const pointers = new Map();
  const start = Number(location.hash.slice(1));
  let progress = Number.isInteger(start) && start>=1 && start<=8 ? start-1 : 0;
  let playing = false;
  const rates = [1,1.5,2,.5];
  let speed = 1;
  let glide;
  let destination;
  let pausedTrip;
  let scrubbing = false;
  let caption = -1;
  let landmark;
  let wait = 0;
  let time = 0;
  const sound = landscapeSound((now,lead)=>{journey.districts[2].rang=time+lead;});
  let lastFrame;
  let animation;
  let fade;
  let tap;
  let pendingTap;
  let wheelExit = -Infinity;
  let dark = 0;
  let light = 1;
  let dirty = true;
  let lastSound = -1;
  let drift = 0;
  let screening;
  let sceneFade=0;
  let musicChange=0;
  const scoreButton=byId("music");
  const filmButton=byId("cinema");
  const filmStatus=byId("film-status");
  const ambience=byId("sound-toggle");
  const fieldVolume=byId("field-volume");
  const scoreVolume=byId("score-volume");
  function mixSound(){
    sound.levels(fieldVolume.valueAsNumber/100,scoreVolume.valueAsNumber/100);
    for(const input of [fieldVolume,scoreVolume]){
      input.style.setProperty("--level",`${input.value}%`);
      input.nextElementSibling.value=`${input.value}%`;
    }
  }

  async function setScore(enabled,offset=0){
    const change=++musicChange;
    scoreButton.setAttribute("aria-pressed",String(enabled));
    if(!enabled)return sound.music(false);
    try{
      if(await sound.music(true,offset,screening?.soundReady))return;
    }catch(error){
      console.warn("Could not start the music",error);
    }
    if(change===musicChange)scoreButton.setAttribute("aria-pressed","false");
  }

  function endFilm(){
    if(!screening)return;
    const {playingSound,playingScore,previousTime,previousBell}=screening;
    time=previousTime;
    journey.districts[2].rang=previousBell;
    sound.clearCues();
    filmStatus.hidden=true;
    screening=null;
    document.body.classList.remove("showing");
    if((scoreButton.getAttribute("aria-pressed")==="true")!==playingScore)setScore(playingScore);
    if((ambience.getAttribute("aria-pressed")==="true")!==playingSound)ambience.click();
    uniforms.lanterns.value=light;
    lastSound=-1;
    lastFrame=undefined;
    dirty=true;
    showControls();
    requestDraw();
  }

  async function projectFilm(){
    if(screening)return endFilm();
    if(menuOpen())menu.hidePopover();
    cancelTap();
    pointers.clear();
    canvas.classList.remove("dragging");
    canvas.focus({preventScroll:true});
    sceneFade=0;
    const session={playingSound:ambience.getAttribute("aria-pressed")==="true",playingScore:scoreButton.getAttribute("aria-pressed")==="true",loading:true,previousTime:time,previousBell:journey.districts[2].rang};
    screening=session;
    journey.districts[2].rang=-100;
    sound.clearCues();
    document.body.classList.add("showing");
    filmStatus.hidden=false;
    if(!session.playingSound)ambience.click();
    session.soundReady=sound.ready();
    await Promise.all([session.soundReady,setScore(true)]);
    if(screening!==session)return;
    filmStatus.hidden=true;
    session.begin=sound.clock();
    session.lastCue=-1;
    session.loading=false;
    requestDraw();
  }

  filmButton.addEventListener("click",projectFilm);
  scoreButton.addEventListener("click",()=>setScore(scoreButton.getAttribute("aria-pressed")!=="true",screening?.elapsed??0));
  fieldVolume.addEventListener("input",mixSound);
  scoreVolume.addEventListener("input",mixSound);
  mixSound();

  function requestDraw() {
    if (!animation && !document.hidden) animation = requestAnimationFrame(frame);
  }

  function showControls() {
    if (screening) return;
    document.body.classList.remove("quiet");
    clearTimeout(fade);
    fade = setTimeout(()=>{
      if (!menuOpen() && !scrubbing && !controls.matches(":hover")) document.body.classList.add("quiet");
    },2600);
  }

  function travelling() {
    return playing || (destination && !destination.entering) || !!glide;
  }

  function updateTransport() {
    const active = travelling();
    const text = uiTranslations[currentLanguage];
    const label = active ? text.pause : pausedTrip ? text.resume : text.play;
    if (tourButton.title === label) return;
    tourButton.setAttribute("aria-label",label);
    tourButton.title = label;
    byId("play-shape").setAttribute("d",active ? "M6 5h2.8v10H6ZM11.2 5H14v10h-2.8Z" : "M6.5 4.8 15.2 10l-8.7 5.2Z");
  }

  function stop() {
    playing = false;
    pausedTrip = null;
    destination = null;
    glide = null;
    updateTransport();
  }

  function updateMode() {
    const inside = target.dive === 1;
    document.body.dataset.inside = inside ? "yes" : "no";
    byId("enter").textContent = inside ? uiTranslations[currentLanguage].back : uiTranslations[currentLanguage].enter;
    byId("enter").setAttribute("aria-pressed",String(inside));
    byId("angle").hidden = !inside;
    if (inside) {
      const views = riverStop(progress).views;
      const nextAngle = localize(views[1-target.detail][0]);
      byId("angle-label").textContent = nextAngle;
      byId("angle").title = `${currentLanguage === "zh" ? "切换到" : "Switch to "}${nextAngle}`;
    }
    byId("gesture").textContent = inside ? localize(riverStop(progress).views[target.detail][0]) : '';
  }

  function resetPose(dive = 0, detail = pose.dive>0 ? target.detail : 0) {
    const changed = target.dive!==dive || target.detail!==detail;
    Object.assign(target,home,{dive,detail});
    target.yaw = Math.round(pose.yaw/tau)*tau;
    if (changed) updateMode();
    requestDraw();
  }

  function explore(changeView = false) {
    if (screening) return;
    if (changeView && target.dive) resetPose(1,1-target.detail);
    else if (target.dive) {
      stop();
      resetPose();
    } else travel(riverStop(progress).location,false,true);
    showControls();
  }

  function coast(pixels) {
    if (!pixels) return;
    if (destination || playing || pausedTrip) stop();
    if (!glide) resetPose();
    const stride = clamp(pixels,-260,260)*speed/910;
    const prior = glide && (glide.goal-progress)*stride>0 ? glide.goal : progress;
    const goal = progress+clamp(prior+stride-progress,-1.14,1.14);
    if (motion.matches) {
      progress=goal;
      dirty=true;
    } else {
      glide = {goal, idle:0, direction:Math.sign(stride),start:glide?.start??progress};
    }
    updateTransport();
    showControls();
    requestDraw();
  }

  function travel(goal,automatic = false,entering=false) {
    const span = goal-progress;
    if (!automatic) stop();
    if (entering) resetPose(1,0);
    else resetPose();
    if (motion.matches || abs(span)<.0001) {
      progress = goal;
      destination = null;
      dirty = true;
      wait = 11;
    } else {
      const length = abs(span);
      const departing = automatic && progress===0;
      const duration = entering ? .54+length*3.11 : departing ? 6 : automatic ? 12.5*length**.72 : .48+2.72*length**.8;
      destination = { from:progress,goal,elapsed:0,duration,entering,departing };
    }
    updateTransport();
    requestDraw();
  }

  function step(direction, interval = 1) {
    const goal = !playing && destination && !destination.entering ? destination.goal : progress;
    const next = floor(direction*goal/interval+.001)+1;
    travel(direction*next*interval);
    showControls();
  }

  function tour() {
    if (travelling()) {
      const trip = {playing,destination,wait};
      stop();
      if (trip.playing || trip.destination) pausedTrip = trip;
    } else if (pausedTrip) {
      ({playing,destination,wait} = pausedTrip);
      pausedTrip = null;
    } else {
      stop();
      playing = true;
      wait = 0;
      resetPose();
    }
    updateTransport();
    showControls();
    requestDraw();
  }

  function jump(index) {
    const goal=progress+stopGap(index-progress);
    if(abs(goal-progress)<.01)travel(goal);
    else{
      stop();
      if(!motion.matches){
        const aim=journey.position(progress,pose,time,nightShift,drift);
        view.draw(aim,true,-1);
        sceneFade=.72;
      }
      progress=goal;
      Object.assign(target,home);
      Object.assign(pose,home);
      updateMode();
      dirty=true;
      requestDraw();
    }
    if (menuOpen()) menu.hidePopover();
    canvas.focus({preventScroll:true});
    showControls();
  }

  const sceneButtons = stops.map((stop,index)=>{
    const button = document.createElement("button");
    button.type = "button";
    const head = document.createElement("span");
    head.className = "place-head";
    const num = document.createElement("span");
    num.className = "place-num";
    num.textContent = stopNumerals[currentLanguage][index];
    const name = document.createElement("span");
    name.className = "place-name";
    name.textContent = localize(stop.name);
    head.append(num, name);
    const hour = document.createElement("small");
    hour.className = "place-hour";
    hour.textContent = localize(stop.hour);
    button.append(head, hour);
    button.addEventListener("click",()=>jump(index));
    byId("places").append(button);
    byId("markers").append(document.createElement("i"));
    byId("markers").append(document.createElement("i"));
    return button;
  });
  byId("markers").append(document.createElement("i"));

  function updateCaption() {
    const next = wrapStop(Math.round(progress));
    const view = riverStop(progress);
    if (view.name!==landmark) {
      landmark=view.name;
      byId("place").textContent=localize(landmark);
      byId("hour").textContent=localize(view.hour);
      slider.setAttribute("aria-valuetext",localize(landmark));
    }
    if (next !== caption) {
      caption = next;
      document.body.dataset.stop = String(next+1);
      byId("bell").hidden = next !== 2;
      sceneButtons.forEach((button,index)=>button.setAttribute("aria-current",String(index===next)));
    }
    let value = scrubbing ? slider.valueAsNumber : wrapStop(progress);
    if (value===0 && slider.valueAsNumber>stops.length-.5) value=stops.length;
    if (!scrubbing) slider.valueAsNumber = value;
    byId("traversal").style.setProperty("--passed",`${100*value/stops.length}%`);
  }

  function toggleLight() {
    light = 1-light;
    byId("lamps").setAttribute("aria-pressed",String(Boolean(light)));
    dirty = true;
    requestDraw();
  }

  function ring() {
    if (byId("sound-toggle").getAttribute("aria-pressed")==="false") byId("sound-toggle").click();
    sound.ring();
    requestDraw();
  }

  function visit(clientX,clientY) {
    const box = canvas.getBoundingClientRect();
    const hit = journey.visit(clientX-box.left,clientY-box.top,box.width,box.height);
    if (hit === "light") toggleLight();
    if (hit === "bell") ring();
    if (hit === "water") sound.ripple();
    showControls();
    requestDraw();
  }

  function orbit(horizontal,vertical) {
    if (!destination?.entering) stop();
    target.yaw -= horizontal*4.83/max(490,canvas.clientWidth);
    target.tilt = clamp(target.tilt + vertical*1.26/canvas.clientHeight,-.174,.949);
    requestDraw();
  }

  function zoom(factor) {
    if (!destination?.entering) stop();
    target.zoom = target.dive ? clamp(target.zoom*factor,.5,1.6) : clamp(target.zoom*factor,.416,1.414);
    requestDraw();
  }

  function pinchDistance() {
    const [first,second] = pointers.values();
    return max(1,Math.hypot(first.clientX-second.clientX,first.clientY-second.clientY));
  }

  function cancelTap() {
    clearTimeout(pendingTap?.timer);
    pendingTap = null;
    tap = null;
  }

  function handleTap(event) {
    const {clientX,clientY} = event;
    if (pendingTap && Math.hypot(clientX-pendingTap.clientX,clientY-pendingTap.clientY)<24) {
      cancelTap();
      return explore();
    }
    cancelTap();
    const timer = setTimeout(()=>{
      pendingTap = null;
      visit(clientX,clientY);
    },260);
    pendingTap = {timer,clientX,clientY};
  }

  canvas.addEventListener("pointerdown",event=>{
    if (event.button!==0) return;
    if(screening)return endFilm();
    if (menuOpen() || scrubbing) return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,event);
    if (pointers.size===1) tap = event;
    else cancelTap();
  });
  canvas.addEventListener("pointermove",event=>{
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const before = pointers.size===2 ? pinchDistance() : 0;
    pointers.set(event.pointerId,event);
    if (before) return zoom(before/pinchDistance());
    if (tap && Math.hypot(event.clientX-tap.clientX,event.clientY-tap.clientY)<6) return;
    cancelTap();
    canvas.classList.add("dragging");
    orbit(event.clientX-previous.clientX,event.clientY-previous.clientY);
  });
  function release(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (tap && event.type==="pointerup") handleTap(event);
    tap = null;
    if (!pointers.size) canvas.classList.remove("dragging");
  }
  for (const type of ["pointerup","pointercancel","lostpointercapture"]) canvas.addEventListener(type,release);
  canvas.addEventListener("contextmenu",event=>event.preventDefault());
  canvas.addEventListener("wheel",event=>{
    event.preventDefault();
    if (screening || event.timeStamp-wheelExit<180) {
      wheelExit = event.timeStamp;
      return endFilm();
    }
    if (menuOpen() || scrubbing) return;
    cancelTap();
    const units = event.deltaMode===1 ? 18 : event.deltaMode===2 ? canvas.clientHeight : 1;
    if (!target.dive && !event.ctrlKey) {
      coast((abs(event.deltaX)>abs(event.deltaY) ? event.deltaX : event.deltaY)*units);
    } else {
      zoom(exp(event.deltaY*units*(event.ctrlKey ? .005 : .001)));
      showControls();
    }
  },{passive:false});
  const recenter = ()=>travel(riverStop(progress).location);
  const shortcuts = {
    ArrowLeft:()=>orbit(-54,0),ArrowRight:()=>orbit(54,0),ArrowUp:()=>orbit(0,34),ArrowDown:()=>orbit(0,-34),
    "=":()=>zoom(.88),"+":()=>zoom(.88),"-":()=>zoom(1.14),
    Home:recenter,r:recenter,Enter:toggleLight," ":tour,e:()=>explore(),
    PageDown:()=>step(1),PageUp:()=>step(-1),
  };
  window.addEventListener("keydown",event=>{
    if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey || scrubbing) return;
    const key = event.key.length===1 ? event.key.toLowerCase() : event.key;
    if (event.repeat && !key.startsWith("Arrow")) return;
    if (event.target.matches("input") && (key.startsWith("Arrow") || ["PageUp","PageDown","Home","End"," ","Enter"].includes(key))) return;
    if (event.target.closest("button") && (key===" " || key==="Enter")) return;
    if (key==="Escape" && menuOpen()) {
      event.preventDefault();
      menu.hidePopover();
      canvas.focus({preventScroll:true});
      return;
    }
    cancelTap();
    if (key==="f") return projectFilm();
    if (key==="b") return scoreButton.click();
    if (key==="m") return ambience.click();
    if (screening) {
      if (key==="Escape" || key===" ") {
        event.preventDefault();
        endFilm();
      }
      return;
    }
    if (/^[1-8]$/.test(key)) return jump(Number(key)-1);
    if (menuOpen()) return;
    if (key==="Escape" && target.dive) return explore();
    if (!Object.hasOwn(shortcuts,key)) return;
    event.preventDefault();
    showControls();
    shortcuts[key]();
  });
  window.addEventListener("pointermove",showControls,{passive:true});
  window.addEventListener("pointerdown",showControls,{passive:true});
  window.addEventListener("hashchange",()=>{
    if(screening)endFilm();
    const stop = Number(location.hash.slice(1));
    if (Number.isInteger(stop) && stop>=1 && stop<=stops.length) jump(stop-1);
  });
  controls.addEventListener("click",event=>{
    if (event.detail && event.target.closest("button:not([popovertarget])")) canvas.focus({preventScroll:true});
  });
  controls.addEventListener("pointerleave",showControls);
  menu.addEventListener("toggle",()=>{
    cancelTap();
    showControls();
    requestDraw();
  });
  tourButton.addEventListener("click",tour);
  byId("enter").addEventListener("click",()=>explore());
  byId("angle").addEventListener("click",()=>explore(true));
  byId("speed").addEventListener("click",event=>{
    speed = rates[(rates.indexOf(speed)+1)%rates.length];
    event.currentTarget.textContent = `${speed}×`;
    event.currentTarget.setAttribute("aria-label",uiTranslations[currentLanguage].speedAria.replace("{speed}", speed));
    showControls();
  });
  byId("next").addEventListener("click",()=>step(1));
  byId("previous").addEventListener("click",()=>step(-1));
  byId("lamps").addEventListener("click",toggleLight);
  byId("bell").addEventListener("click",ring);
  byId("recenter").addEventListener("click",()=>{
    recenter();
    menu.hidePopover();
    canvas.focus({preventScroll:true});
  });
  function beginScrub() {
    if (scrubbing) return;
    scrubbing = true;
    stop();
    sceneFade = 0;
    Object.assign(pose,home);
    resetPose();
    dirty = true;
  }
  function endScrub() {
    if (!scrubbing) return;
    scrubbing = false;
    recenter();
    showControls();
    if (!slider.matches(":focus-visible")) canvas.focus({preventScroll:true});
  }
  slider.addEventListener("pointerdown",event=>{if (event.button===0) beginScrub();});
  slider.addEventListener("input",()=>{
    beginScrub();
    progress += stopGap(Number(slider.value)-progress);
    dirty = true;
    requestDraw();
  });
  for (const type of ["change","pointerup","pointercancel","lostpointercapture","blur"]) slider.addEventListener(type,endScrub);
  slider.addEventListener("keydown",event=>{
    const direction = {ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:-1,PageDown:1}[event.key];
    if (direction) {
      event.preventDefault();
      if (!scrubbing && !event.repeat) step(direction,event.key.startsWith("Page") ? 1 : .5);
    }
  });
  byId("dusk").addEventListener("click",event=>{
    dark = 1-dark;
    document.body.classList.toggle("evening",Boolean(dark));
    event.currentTarget.setAttribute("aria-pressed",String(Boolean(dark)));
    dirty = true;
    requestDraw();
  });
  byId("sound-toggle").addEventListener("click",event=>{
    event.currentTarget.setAttribute("aria-pressed",String(sound.toggle()));
    if(!screening)sound.update(progress,uniforms.weather.value,undefined,journey.listener);
  });
  let nightShift = 0;
  function frame(now) {
    animation = null;
    const delta = lastFrame ? min(.079,(now-lastFrame)/1000) : .016;
    lastFrame = now;
    if(screening){
      if(screening.loading)return;
      const elapsed=screening.elapsed=max(0,sound.clock()-screening.begin);
      if(elapsed>=reelLength)return endFilm();
      uniforms.lanterns.value=1;
      time=elapsed;
      const location=filmFrame(view,journey,elapsed,time);
      if(elapsed-screening.lastCue>=.114){
        sound.update(location,uniforms.weather.value,undefined,journey.listener,elapsed);
        screening.lastCue=elapsed;
      }
      requestDraw();
      return;
    }
    if (!motion.matches) time += delta;
    uniforms.time.value = time;
    const ease = motion.matches ? 1 : 1-exp(-delta*10.8);
    let moving = dirty;
    const navigating = !menuOpen() && !scrubbing;
    if (navigating && glide) {
      glide.idle += delta;
      const nearest = Math.round(glide.goal*2)*.5;
      const gap = (nearest-glide.goal)*glide.direction;
      if (glide.idle>.16 && gap>-.061 && gap<.085 && abs(nearest-glide.start)>.072) glide.goal = nearest;
      const remaining = glide.goal-progress;
      const bound = delta*.59*speed;
      progress += clamp(remaining*(1-exp(-delta*7.65)),-bound,bound);
      if (glide.idle>.18 && abs(remaining)<.0001) {
        progress=glide.goal;
        glide=null;
        updateTransport();
      }
      moving=true;
    } else if (navigating && destination) {
      destination.elapsed += delta*(destination.entering ? 1 : speed);
      const part = clamp(destination.elapsed/destination.duration);
      const eased = destination.departing ? part*(1+part*(1-part)) : part*part*part*(10+part*(6*part-15));
      progress = mix(destination.from,destination.goal,eased);
      if (part>=1) {
        progress = destination.goal;
        destination = null;
        updateTransport();
        wait = 10.5;
      }
      moving = true;
    } else if (navigating && playing) {
      wait -= delta*speed;
      if (wait<=0) {
        travel(floor(progress+.00001)+1,true);
        moving = true;
      }
    }
    for (const key of Object.keys(pose)) {
      const difference = target[key]-pose[key];
      if (difference!==0) moving = true;
      if (!motion.matches && (key==="dive" || key==="detail")) {
        const rate = key==="dive" ? .649 : .844;
        pose[key] += clamp(difference,-rate*delta,rate*delta);
      } else pose[key] = abs(difference)<.00001 ? target[key] : pose[key]+difference*ease;
    }
    const change = motion.matches ? 1 : 1-exp(-delta*2.69);
    if (abs(dark-nightShift)>.0005 || abs(light-uniforms.lanterns.value)>.0005) moving = true;
    nightShift = mix(nightShift,dark,change);
    uniforms.lanterns.value = mix(uniforms.lanterns.value,light,change);
    const driftTarget = Number(playing && !motion.matches);
    drift = mix(drift,driftTarget,change);
    const aim = journey.position(progress,pose,time,nightShift,drift);
    if (moving || caption<0) updateCaption();
    if (time-lastSound > .158 || motion.matches && moving) {
      sound.update(progress,uniforms.weather.value,undefined,journey.listener);
      lastSound = time;
    }
    sceneFade=motion.matches?0:max(0,sceneFade-delta);
    view.draw(aim,moving || drift>.001,smooth(0,.72,sceneFade));
    if (!document.body.dataset.ready) {
      document.querySelector("main").inert = false;
      document.body.dataset.ready = "yes";
      byId("loading").hidden = true;
      showControls();
    }
    dirty = false;
    if (!motion.matches || navigating && travelling()) requestDraw();
  }

  function refresh() {
    dirty = true;
    lastFrame = undefined;
    view.resize();
    requestDraw();
  }
  window.addEventListener("resize",refresh);
  motion.addEventListener("change",()=>{
    if (motion.matches) stop();
    refresh();
  });
  document.addEventListener("visibilitychange",()=>{
    if (!document.hidden) refresh();
  });
  canvas.addEventListener("webglcontextlost",event=>{
    event.preventDefault();
    cancelAnimationFrame(animation);
    animation = null;
    byId("loading").hidden = false;
  });
  canvas.addEventListener("webglcontextrestored",()=>location.reload());
  updateControls();
  requestDraw();
  return {view,journey};
}

const riverReady=openRiver().catch(error=>{
  console.error(error);
  document.querySelector("main").inert = false;
  document.querySelector("#loading").hidden = true;
  const notice = document.querySelector("#notice");
  notice.dataset.message = error.message === "WebGL 2 unavailable" ? "errorWebgl" : "errorLoad";
  notice.textContent = uiTranslations[currentLanguage][notice.dataset.message];
  notice.hidden = false;
});
