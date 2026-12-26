function points(a,b,h,v){
 if(a===h&&b===v)return 5;
 if(a-b===h-v)return 3;
 return Math.sign(a-b)===Math.sign(h-v)?1:0;
}
const rounds=[...document.querySelectorAll('#fourth-round li')];
const form=document.querySelector('#check');
const guesses=rounds.map(row=>{
 const [home,away]=[...row.querySelectorAll('span')].map(e=>e.textContent);
 const result=row.querySelector('b').textContent.split(':').map(Number);
 const line=document.createElement('div');
 line.className='guess';
 const title=document.createElement('span');
 title.textContent=home+' — '+away;
 const inputs=[home,away].map(team=>{
  const input=document.createElement('input');
  input.inputMode='numeric';input.maxLength=2;input.pattern='[0-9]{1,2}';
  input.setAttribute('aria-label','Прогноз голов — '+team);
  return input;
 });
 const out=document.createElement('output');
 line.append(title,inputs[0],':',inputs[1],out);
 form.append(line);
 return {result,inputs,out};
});
function calculate(){
 let total=0;
 for(const {result,inputs,out} of guesses){
  const valid=inputs.every(i=>/^\d{1,2}$/.test(i.value));
  const n=valid?points(...inputs.map(i=>Number(i.value)),...result):0;
  out.value=valid?'+'+n:'—';
  total+=n;
 }
 document.querySelector('#points').textContent=total+' из '+5*rounds.length;
}
form.addEventListener('input',calculate);
form.addEventListener('submit',e=>e.preventDefault());
document.querySelector('#clear').addEventListener('click',()=>{form.reset();calculate()});
calculate();
