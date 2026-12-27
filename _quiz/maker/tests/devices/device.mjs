// One way to work an iPhone or an Android phone through Appium, or a browser here through Playwright: open, js, tap, type, enter, shot, close
import fs from 'node:fs';import http from 'node:http';import {execFileSync} from 'node:child_process';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
export class Appium{
  constructor(kind,o={}){Object.assign(this,{kind,at:o.at||'http://127.0.0.1:4723',caps:o.caps||{}})}
  ask(method,path,body){return new Promise((yes,no)=>{const u=new URL(this.at+path),t=body===undefined?undefined:JSON.stringify(body),q=http.request(u,{method,timeout:900000,headers:{'content-type':'application/json',...(t?{'content-length':Buffer.byteLength(t)}:{})}},r=>{let o='';r.setEncoding('utf8').on('data',d=>o+=d).on('end',()=>{let j={};try{j=JSON.parse(o)}catch{}if(r.statusCode>=400||j.value?.error)no(Error(`${method} ${path.replace(this.id||'-','ID')}: ${j.value?.error||r.statusCode} ${String(j.value?.message||'').slice(0,500)}`));else yes(j.value)})});q.on('timeout',()=>q.destroy(Error(method+' '+path+': no answer in 15 minutes'))).on('error',no);q.end(t)})}
  s(m,p,b){return this.ask(m,`/session/${this.id}${p}`,b)}
  async start(){const v=await this.ask('POST','/session',{capabilities:{alwaysMatch:this.caps,firstMatch:[{}]}});this.id=v.sessionId;this.has=v.capabilities;await this.web();return this}
  async web(){if(this.where==='web')return;for(let i=0;i<20;i++){const l=await this.s('GET','/contexts').catch(()=>[]),c=l.find(c=>/WEBVIEW|CHROMIUM/.test(c.id||c));if(c){await this.s('POST','/context',{name:c.id||c});this.where='web';return}await wait(500)}throw Error('no page to work')}
  async native(){if(this.where==='native')return;await this.s('POST','/context',{name:'NATIVE_APP'});this.where='native'}
  async open(url){await this.web();for(let n=0;n<4;n++){await this.s('POST','/url',{url}).catch(()=>{});for(let i=0;i<60;i++){const l=await this.s('POST','/execute/sync',{script:'return location.href+" "+document.readyState',args:[]}).catch(()=>'');if(l.startsWith(url.split('#')[0])&&/complete$/.test(l))return;await wait(1000)}}throw Error('the page didn’t open: '+url)}
  async js(f,...args){await this.web();return this.s('POST','/execute/sync',{script:`return (${f}).apply(null,arguments)`,args})}
  async tap(css){await this.web();const e=await this.s('POST','/element',{using:'css selector',value:css}),id=Object.values(e)[0];await this.s('POST',`/element/${id}/click`,{})}
  // Typing goes to whatever has the keyboard, with the keyboard up
  async type(t){if(this.kind==='iphone'){await this.native();const e=await this.s('GET','/element/active');await this.s('POST',`/element/${Object.values(e)[0]}/value`,{text:t});await this.web()}else execFileSync('adb',['shell','input','text',t.replace(/ /g,'%s')]);await wait(400)}
  async enter(){if(this.kind==='iphone')return this.type('\n');execFileSync('adb',['shell','input','keyevent','66'])}
  async keyboard(){return this.s('POST','/execute/sync',{script:'mobile: isKeyboardShown',args:[]}).catch(()=>null)}
  async shot(file){const b=await this.s('GET','/screenshot');fs.writeFileSync(file,Buffer.from(b,'base64'))}
  async close(){await this.s('DELETE','').catch(()=>{})}
}
// The same with a browser on this machine, to try a script before a phone is asked
export class Here{
  constructor(){this.kind='here'}
  async start(){const {chromium}=await import('/opt/npm-tools/node_modules/playwright/index.mjs');this.b=await chromium.launch({args:['--disable-gpu','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream=fps=4','--autoplay-policy=no-user-gesture-required']});this.x=await(await this.b.newContext({viewport:{width:390,height:664},isMobile:true,hasTouch:true,deviceScaleFactor:2})).newPage();this.x.setDefaultTimeout(8000);this.x.on('pageerror',e=>console.log('PAGE ERROR',e.message));return this}
  open(u){return this.x.goto(u)}
  js(f,...a){return this.x.evaluate(([f,a])=>(0,eval)('('+f+')').apply(null,a),[String(f),a])}
  tap(css){return this.x.locator(css).first().tap()}
  type(t){return this.x.keyboard.type(t)}
  enter(){return this.x.keyboard.press('Enter')}
  async keyboard(){return null}
  shot(f){return this.x.screenshot({path:f})}
  close(){return this.b.close()}
}
