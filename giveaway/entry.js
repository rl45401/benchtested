const API='https://bench-tested-giveaway.bench-tested-giveaway.workers.dev';
const form=document.querySelector('#entry'),status=document.querySelector('#status'),result=document.querySelector('#result');
let config,widget;
const states='AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
states.forEach(s=>form.elements.state.add(new Option(s,s)));
async function init(){
 try{
 config=await fetch(API+'/api/status').then(r=>r.json());
 const fmt=s=>new Date(s).toLocaleString('en-US',{timeZone:'America/Denver',dateStyle:'long',timeStyle:'short'})+' MST';
 status.textContent=config.state==='upcoming'?`Entries open ${fmt(config.openAt)} and close ${fmt(config.closeAt)}.`:config.state==='closed'?'The entry period has ended.':config.state==='open'?`Entries close ${fmt(config.closeAt)}. One entry per person, subject to the Official Rules.`:'Registration is not available yet. Final rules and entry details will be posted before opening.';
 if(config.state!=='open')return;
 if(!config.siteKey || !window.turnstile){status.textContent='Entry verification could not load. Please reload this page.';return;}
 form.hidden=false;widget=turnstile.render('#captcha',{sitekey:config.siteKey,action:'giveaway'});
 }catch{status.textContent='Unable to load registration. Please try again later.';}
}
window.addEventListener('load',init);
form.addEventListener('submit',async e=>{
 e.preventDefault();const button=form.querySelector('button');button.disabled=true;result.textContent='Checking your entry…';
 const body=Object.fromEntries(new FormData(form));for(const k of ['citizen','adult','rules','costs','privacy'])body[k]=form.elements[k].checked;
 body.rulesVersion=config.rulesVersion;body.turnstileToken=turnstile.getResponse(widget);
 try{const res=await fetch(API+'/api/enter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),data=await res.json();result.textContent=data.error || `${data.message} Reference: ${data.entryId}`;if(res.ok){form.reset();form.hidden=true;}}
 catch{result.textContent='The request could not be completed. Please retry. If your entry was already received, a duplicate will not be added.';}
 finally{button.disabled=false;turnstile.reset(widget);}
});
