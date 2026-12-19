async function fieldRecordings(){
  const decoder = new OfflineAudioContext(2, 1, 24000);
  const clips = ['shore', 'wood', 'brook', 'rain', 'court', 'bell', 'geese', 'drop', 'drip', 'wooden'];
  const buffers = await Promise.all(clips.map(async name => {
    const response = await fetch(`./assets/${name}.mp3`);
    if (!response.ok) throw Error(`Could not load ${name} (${response.status})`);
    return [name, await decoder.decodeAudioData(await response.arrayBuffer())];
  }));
  return Object.fromEntries(buffers);
}

function landscapeSound(onBell){
  let context,master,scoreBus,output,library,loading,track,latest;
  let playing=false,musicVersion=0,ambienceLevel=.54,musicLevel=.46;
  let lastBell=-90,lastWing=-60,nextDrop=0,lastFilm=-1;
  let bellPan=0,bellNear=0;
  const layers={};
  const drift=stream(38182);
  const active=new Set();

  function prepare(){
    if(context){
      if(context.state==="suspended")context.resume();
      return true;
    }
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    context=new Audio();
    output=context.createDynamicsCompressor();
    output.threshold.value=-16;
    output.knee.value=8;
    output.ratio.value=5;
    output.attack.value=.008;
    output.release.value=.35;
    output.connect(context.destination);
    master=context.createGain();
    master.gain.value=0;
    master.connect(output);
    scoreBus=context.createGain();
    scoreBus.gain.value=musicLevel;
    scoreBus.connect(output);
    return true;
  }

  function voice(name,amount,pan,cutoff,rate,at,loop=false){
    const source=context.createBufferSource();
    source.buffer=library[name];
    source.loop=loop;
    source.playbackRate.value=rate;
    const filter=context.createBiquadFilter();
    filter.type="lowpass";
    filter.frequency.value=cutoff;
    filter.Q.value=-4;
    const level=context.createGain();
    level.gain.value=amount;
    const location=context.createStereoPanner();
    location.pan.value=pan;
    source.connect(filter).connect(location).connect(level).connect(master);
    source.start(at,loop?drift(0,source.buffer.duration):0);
    const controls={name,gain:level.gain,pan:location.pan,cutoff:filter.frequency};
    if(!loop){
      active.add(controls);
      source.onended=()=>active.delete(controls);
    }
    return controls;
  }

  function ready(){
    if(!prepare())return Promise.resolve(false);
    return loading??=fieldRecordings().then(buffers=>{
      library=buffers;
      for(const name of ["shore","wood","brook","rain","court"]){
        layers[name]=voice(name,0,0,2400,1,context.currentTime,true);
      }
      if(latest)update(...latest);
      latest=null;
      return true;
    }).catch(error=>{
      loading = null;
      console.warn("Could not load river sounds",error);
      return false;
    });
  }

  function levels(ambience,music){
    ambienceLevel=clamp(ambience);
    musicLevel=clamp(music);
    if(!context)return;
    master.gain.setTargetAtTime(playing?ambienceLevel:0,context.currentTime,.075);
    scoreBus.gain.setTargetAtTime(musicLevel,context.currentTime,.075);
  }

  function toggle(){
    if(!prepare())return false;
    playing=!playing;
    if(playing)ready();
    else clearCues();
    master.gain.setTargetAtTime(playing?ambienceLevel:0,context.currentTime,playing?.34:.045);
    return playing;
  }

  function clearCues(){
    lastFilm=-1;
    if(!context)return;
    const now=context.currentTime;
    for(const effect of active){
      effect.gain.cancelScheduledValues(now);
      effect.gain.setTargetAtTime(0,now,.09);
    }
    active.clear();
    nextDrop=now+.76;
  }

  function ring(now=context?.currentTime,distant=false,lead=bellLead){
    if(!playing)return;
    if(!library){ready().then(ok=>{if(ok)ring(context.currentTime,distant,lead);});return;}
    if(now-lastBell<2.5)return;
    lastBell=now;
    now+=lead;
    onBell?.(now,lead);
    const strength=distant?.031:.055+.026*bellNear;
    const direction=distant?.32:bellPan;
    voice("bell",strength,direction,distant?740:1680,.715,now);
    voice("bell",strength*.136,-direction*.73,610,.708,now+.417);
  }

  async function music(enabled,offset=0,soundReady){
    const version=++musicVersion;
    if(track){
      const {level,source}=track;
      const at=context.currentTime;
      level.gain.cancelScheduledValues(at);
      level.gain.setTargetAtTime(0,at,.073);
      source.stop(at+.446);
      track=null;
    }
    if(!enabled||!prepare()||typeof riverScore!=="function")return false;
    const [buffer]=await Promise.all([riverScore(),soundReady]);
    if(version!==musicVersion)return false;
    const source=context.createBufferSource();
    const level=context.createGain();
    source.buffer=buffer;
    source.loop=true;
    source.connect(level).connect(scoreBus);
    level.gain.setValueAtTime(0,context.currentTime);
    level.gain.linearRampToValueAtTime(1,context.currentTime+.327);
    source.start(context.currentTime,offset%buffer.duration);
    track={level,source};
    return true;
  }

  function update(progress,weather,now=context?.currentTime,listener={},film){
    if(!playing)return;
    if(!library){latest=[progress,weather,undefined,listener,film];return;}
    const {side=0,away=24,height=4,bearing=0,clock=now,spouts=[]}=listener;
    const near=1-smooth(4,23,Math.hypot(side,away));
    const pan=(across,depth)=>{
      const lateral=across-side,longitudinal=depth-away;
      return .78*clamp((cos(bearing)*lateral-sin(bearing)*longitudinal)/max(2,Math.hypot(lateral,longitudinal)),-1,1);
    };
    const here=(index,width=.72)=>1-smooth(.05,width,abs(stopGap(progress-index)));
    const temple=here(2),village=here(1),geese=here(7),market=here(6),moon=here(4),snow=weather.z;
    for(const effect of active){
      const origin=effect.name==="bell"?2:effect.name==="geese"?7:undefined;
      if(origin===undefined||abs(stopGap(progress-origin))<.74)continue;
      effect.gain.setTargetAtTime(0,now,.54);
      active.delete(effect);
    }
    const falls=here(2.5,.38)+here(5.5,.38);
    const inside=here(3,.45)*(1-smooth(2.34,3.5,away))*(1-smooth(2.7,3.45,height))*(1-smooth(2.7,3.4,abs(side-.345)));
    const distance=1-smooth(6,32,Math.hypot(away-2.3,side));
    const homecoming=film!==undefined&&film>=138;
    const quiet=homecoming?.4:1-.48*moon-.59*snow;
    const rain=weather.y*quiet;
    const sway=.81+.11*sin(clock*.197)+.08*cos(clock*.337+1.7);
    const set=(name,amount,direction,cutoff)=>{
      const layer=layers[name];
      layer.gain.setTargetAtTime(max(0,amount),now,.57);
      layer.pan.setTargetAtTime(direction,now,.27);
      layer.cutoff.setTargetAtTime(cutoff,now,.39);
    };
    set("shore",(.067+.038*near)*quiet*(1-.72*temple)*(1-.87*inside)*(1-.51*rain)*sway,
      pan(2,3)*.69,1150+1850*near);
    set("wood",(.036+.044*temple+.031*market+.029*geese)*quiet*(1-.78*inside),
      pan(-4,-1)*.66,1280+900*near);
    set("brook",(.094*falls+.048*village+.016*market)*(.72+.36*near),
      pan(village>.5?-3.97:.65,village>.5?1.82:-1.96),1320+1350*near);
    set("rain",rain*(.089+.022*distance)*(1-.56*inside)*sway,pan(-2,2.9)*.53,2730-1830*inside);
    set("court",rain*(.041+.034*distance)*(1-.58*inside),pan(2.4,2.9)*.71,3540-2120*inside);
    bellPan=pan(.704,-.374);
    bellNear=near;
    const crossed=at=>film!==undefined&&lastFilm<at&&film>=at&&film-at<.55;
    if(crossed(28.9))ring(now,true,0);
    if(crossed(templeCue-bellLead))ring(now,false,max(0,templeCue-film));
    if(film===undefined&&temple>.9&&now-lastBell>54)ring(now);
    if(crossed(114.9)||film===undefined&&geese>.78&&now-lastWing>43){
      lastWing=now;
      const call=voice("geese",.031,.52,2200,.953,now);
      call.pan.linearRampToValueAtTime(-.49,now+12);
    }
    if(crossed(openingDrop))voice("drop",.061,.09,2850,.89,now);
    if(crossed(49.08))voice("drip",.041,-.23,2370,.93,now);
    if(crossed(136.42))voice("wooden",.096,.17,920,.79,now);
    if(rain>.28&&now>=nextDrop&&spouts.length>1){
      const slot=Math.round(clamp((side-spouts[0].x)/(spouts[1].x-spouts[0].x)+drift(-6,6),0,spouts.length-1));
      const tip=spouts[slot];
      const phase=drainPhase(slot,clock);
      const delay=phase.delay;
      const amount=(.013+.033*distance)*rain*drift(.58,1.12);
      voice(drift()>.5?"drop":"drip",amount,pan(tip.x,tip.z),inside?1860:3420,drift(.77,1.09),now+delay);
      nextDrop=now+delay+drift(1.46,4.45);
    }
    lastFilm=film??-1;
  }

  function ripple(){
    if(playing&&library)voice("drip",.056,0,2740,drift(.79,1.14),context.currentTime);
  }
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden)context?.suspend();
    else if(playing||track||document.body.classList.contains("showing"))context?.resume();
  });
  return {ready,toggle,update,ring,ripple,music,levels,clearCues,clock:()=>context?.currentTime??performance.now()/1000};
}
