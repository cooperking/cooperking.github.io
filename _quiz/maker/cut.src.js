// Cuts a piece out of a sound or video and shrinks it, on the person's own device
import {Input,ALL_FORMATS,BlobSource,Output,Mp4OutputFormat,BufferTarget,Conversion,canEncodeAudio} from 'mediabunny';
import {registerAacEncoder} from '@mediabunny/aac-encoder';
// Browsers that can't make AAC sound themselves use the encoder that comes with this file
const able=canEncodeAudio('aac',{numberOfChannels:2,sampleRate:48000,bitrate:112000}).catch(()=>false).then(ok=>{if(!ok)registerAacEncoder()});
window.QuizCut=async(file,kind,from,len,progress)=>{
  await able;
  const input=new Input({formats:ALL_FORMATS,source:new BlobSource(file)});
  const v=await input.getPrimaryVideoTrack(),a=await input.getPrimaryAudioTrack();
  if(kind==='sound'&&!a)throw new Error('That file has no sound in it.');
  if(kind==='video'&&!v)throw new Error('That file has no picture in it. Use Sound instead.');
  const total=await input.computeDuration();if(from>=total)throw new Error('That start is after the end of the file.');
  const target=new BufferTarget(),output=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target});
  const c=await Conversion.init({input,output,trim:{start:from,end:Math.min(total,from+len)},
    video:kind==='sound'?{discard:true}:{codec:'avc',bitrate:1000000,forceTranscode:true,...(v.displayHeight>v.displayWidth?(v.displayWidth>540?{width:540}:{}):(v.displayHeight>540?{height:540}:{}))},
    audio:{codec:'aac',bitrate:112000,numberOfChannels:2,sampleRate:48000}});
  const got=c.utilizedTracks.map(t=>t.type);
  if(!c.isValid||(kind==='video'&&!got.includes('video'))||(a&&!got.includes('audio')))throw new Error('cut: '+c.discardedTracks.map(t=>t.track.type+' '+t.reason).join(', '));
  c.onProgress=progress;await c.execute();
  return new Blob([target.buffer],{type:kind==='sound'?'audio/mp4':'video/mp4'});
};
