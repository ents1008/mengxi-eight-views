const riverPhrases=[
  [3.6,0,.57,[50,57,62],[]],
  [9.2,38,.68,[57,64],[[1.31,69,2.78],[4.36,67,1.17]]],
  [15.6,43,.51,[55,62,59],[]],
  [20.1,40,.65,[52,59,64,67],[[1.84,64,1.73],[3.9,62,2.42]]],
  [25.6,0,.48,[57,64],[]],
  [32.1,0,.33,[50,57],[]],
  [40.8,38,.44,[50,62],[[2.21,59,2.43]]],
  [46.3,0,.31,[57,52],[]],
  [59.6,0,.39,[59,62],[]],
  [64.3,35,.46,[47,54,59],[[1.11,62,3.09]]],
  [69.7,43,.63,[55,62,67,71],[[1.34,64,1.97],[3.79,67,2.42]]],
  [75.4,38,.87,[50,57,64,69],[[.56,69,2.22],[3.31,71,1.17],[4.65,74,3.78]]],
  [81.1,43,.82,[55,62,67,71,74],[[3.16,71,1.76],[5.14,69,2.26]]],
  [87.7,40,.52,[52,59,64],[]],
  [94.9,0,.39,[50,57],[[1.87,62,2.97]]],
  [101.3,0,.45,[55,59,62],[]],
  [105.1,43,.72,[55,62,67,71],[[1.08,64,1.03],[2.31,67,1.83],[4.16,69,1.91]]],
  [110.6,45,.61,[57,64,69,67],[[.74,71,2.29]]],
  [117.1,0,.4,[52,59],[]],
  [123.4,40,.56,[52,59,64],[[1.11,67,2.23],[3.79,64,1.5]]],
  [129.4,38,.51,[50,57,62],[[1.042,62,2.82]]],
  [138.6,0,.31,[57,62],[]],
];

let scoreRendering;
function riverScore(){
  if(scoreRendering)return scoreRendering;
  const rate=44100;
  const audio=new OfflineAudioContext(2,rate*reelLength,rate);
  const rand=stream(381469);
  const volume=audio.createGain();
  volume.gain.setValueAtTime(0,0);
  volume.gain.linearRampToValueAtTime(.69,3.16);
  volume.gain.setValueAtTime(.69,47.7);
  volume.gain.linearRampToValueAtTime(0,51.8);
  volume.gain.setValueAtTime(0,59.25);
  volume.gain.linearRampToValueAtTime(.61,61.7);
  volume.gain.linearRampToValueAtTime(.777,76.2);
  volume.gain.linearRampToValueAtTime(.65,90.7);
  volume.gain.setValueAtTime(.65,reelLength-3.673);
  volume.gain.linearRampToValueAtTime(0,reelLength-.046);
  volume.connect(audio.destination);
  const hall=audio.createConvolver();
  const response=audio.createBuffer(2,Math.round(4.92*rate),rate);
  for(let channel=0;channel<2;channel++){
    const samples=response.getChannelData(channel);
    let last=0;
    for(let index=0;index<samples.length;index++){
      const seconds=index/rate;
      last=.627*last+.373*rand(-1,1);
      samples[index]=last*exp(-seconds*1.397)*smooth(.038,.127,seconds);
    }
  }
  hall.buffer=response;
  const wet=audio.createGain();
  wet.gain.value=.278;
  hall.connect(wet).connect(volume);
  const air=audio.createBuffer(1,rate*4,rate);
  const samples=air.getChannelData(0);
  for(let index=0;index<samples.length;index++)samples[index]=rand(-1,1);
  const frequency=key=>440*2**((key-69)/12);
  const channel=direction=>{
    const pan=audio.createStereoPanner();
    pan.pan.value=direction;
    pan.connect(volume);
    pan.connect(hall);
    return pan;
  };
  const plucks=channel(-.291), winds=channel(.239), ground=channel(.063);

  function pluck(at,key,amount){
    const pitch=frequency(key);
    const drop=key>66?2.331:3.644;
    const slip=rand(.998,1.001);
    [1,.506,.266,.154,.092,.056,.031,.012].forEach((level,index)=>{
      const overtone=index+1;
      const end=at+drop/(1+.351*index);
      const voice=audio.createOscillator();
      const envelope=audio.createGain();
      const harmonic=pitch*overtone*sqrt(1+.000113*overtone**2);
      voice.frequency.setValueAtTime(harmonic*1.008,at);
      voice.frequency.exponentialRampToValueAtTime(harmonic*slip,at+.118);
      if(index<2 && key>=59){
        voice.frequency.linearRampToValueAtTime(harmonic*1.002,at+.419);
        voice.frequency.linearRampToValueAtTime(harmonic*.998,at+.751);
      }
      envelope.gain.setValueAtTime(0,at);
      envelope.gain.linearRampToValueAtTime(level*amount,at+.0041);
      envelope.gain.exponentialRampToValueAtTime(level*amount*.342,at+.19);
      envelope.gain.exponentialRampToValueAtTime(.000001,end);
      voice.connect(envelope).connect(plucks);
      voice.start(at);voice.stop(end+.004);
    });
  }

  const breathTone=audio.createPeriodicWave(new Float32Array(7),Float32Array.from([0,1,.209,.118,.037,.022,.009]));
  function flute(at,key,duration,amount){
    const oscillator=audio.createOscillator();
    oscillator.setPeriodicWave(breathTone);
    const pitch=frequency(key);
    const stop=at+duration;
    oscillator.frequency.setValueAtTime(pitch*.975,at);
    oscillator.frequency.exponentialRampToValueAtTime(pitch*1.001,at+.126);
    oscillator.frequency.exponentialRampToValueAtTime(pitch*.999,stop-.214);
    oscillator.frequency.exponentialRampToValueAtTime(pitch*.986,stop);
    const breath=audio.createBufferSource();
    breath.buffer=air;
    const grains=audio.createBiquadFilter();
    grains.type="bandpass";
    grains.Q.value=1.492;
    grains.frequency.value=pitch*3.86;
    const rush=audio.createGain();
    rush.gain.setValueAtTime(.312,at);
    rush.gain.exponentialRampToValueAtTime(.127,at+.229);
    const vibrato=audio.createOscillator();
    vibrato.frequency.value=rand(4.117,4.74);
    const strength=audio.createGain();
    strength.gain.setValueAtTime(0,at);
    strength.gain.linearRampToValueAtTime(pitch*.0038,at+duration*.636);
    vibrato.connect(strength).connect(oscillator.frequency);
    const contour=audio.createGain();
    contour.gain.setValueAtTime(0,at);
    contour.gain.linearRampToValueAtTime(amount,at+min(.231,duration*.261));
    contour.gain.linearRampToValueAtTime(amount*.857,at+duration*.664);
    contour.gain.exponentialRampToValueAtTime(.00001,stop+.186);
    oscillator.connect(contour).connect(winds);
    breath.connect(grains).connect(rush).connect(contour);
    for(const source of [oscillator,breath,vibrato]){source.start(at);source.stop(stop+.201);}
  }

  riverPhrases.forEach(([start,root,force,chord,melody],bar)=>{
    if(root)for(const [offset,detune,depth] of [[0,0,.041],[7,-3,.016],[12,5,.011],[19,-6,.005]]){
      const string=audio.createOscillator();
      string.frequency.value=frequency(root+offset);
      string.detune.value=detune;
      const bow=audio.createGain();
      bow.gain.setValueAtTime(0,start);
      bow.gain.linearRampToValueAtTime(depth*force,start+1.894);
      bow.gain.linearRampToValueAtTime(depth*.611*force,start+4.616);
      bow.gain.linearRampToValueAtTime(0,start+6.419);
      string.connect(bow).connect(ground);
      string.start(start);string.stop(start+6.421);
    }
    const timings=bar%2?[.129,1.083,2.244,3.884,4.486]:[.072,1.659,2.519,3.217,4.161];
    chord.forEach((key,index)=>pluck(start+timings[index]+rand(-.027,.038),key,force*(index===0?.137:rand(.057,.109))));
    for(const [beat,key,length] of melody)flute(start+beat,key,length,force*rand(.049,.071));
  });
  scoreRendering=audio.startRendering();
  return scoreRendering;
}
