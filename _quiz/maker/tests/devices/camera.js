// A camera and a microphone that are drawn, for a device that has none
(()=>{const m=navigator.mediaDevices;if(!m)return;const real=m.getUserMedia?.bind(m);let v;
const draw=()=>{const c=document.createElement('canvas');c.width=320;c.height=240;const g=c.getContext('2d');let n=0;setInterval(()=>{g.fillStyle=`hsl(${n++*7%360} 60% 45%)`;g.fillRect(0,0,320,240);g.fillStyle='#fff';g.beginPath();g.arc(160,110,60,0,7);g.fill()},250);return c.captureStream(4).getVideoTracks()[0]};
const hum=()=>{const a=new(window.AudioContext||webkitAudioContext)(),o=a.createOscillator(),q=a.createGain(),d=a.createMediaStreamDestination();q.gain.value=.001;o.connect(q);q.connect(d);o.start();return d.stream.getAudioTracks()[0]};
m.getUserMedia=async k=>{if(real)try{return await real(k)}catch(e){if(!/NotFound|OverconstrainedError|NotReadable/.test(e.name))throw e}window.__drawn=true;const s=new MediaStream();if(k?.video)s.addTrack(v=draw());if(k?.audio)s.addTrack(hum());return s}})();
