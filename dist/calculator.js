(function (root) {
  'use strict';
  class DeskCalculator {
    constructor() { this.clear(); }
    clear() { this.display='0'; this.left=null; this.operator=null; this.fresh=false; this.last=null; this.expression=''; }
    format(value) { return Number.isFinite(value) ? String(Number(value.toPrecision(12))) : 'Error'; }
    calculate(a,b,op) { return op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:b===0?NaN:a/b; }
    input(key) {
      if(key==='clear') { this.clear(); return; }
      if(this.display==='Error') this.clear();
      if(/^\d$/.test(key)||key==='.') {
        if(this.fresh) { this.display='0'; this.fresh=false; if(!this.operator) this.expression=''; }
        if(key==='.') { if(!this.display.includes('.')) this.display+='.'; }
        else if(this.display.replace(/[-.]/g,'').length<12) this.display=this.display==='0'?key:this.display+key;
        this.last=null; return;
      }
      if(key==='backspace') { if(this.fresh) return; this.display=this.display.slice(0,-1); if(!this.display||this.display==='-')this.display='0'; return; }
      if(key==='sign') { if(Number(this.display)!==0)this.display=this.display.startsWith('-')?this.display.slice(1):'-'+this.display; return; }
      if(key==='%') { const value=Number(this.display); this.display=this.format((this.operator==='+'||this.operator==='-')?this.left*value/100:value/100);this.fresh=false; return; }
      if(['+','-','*','/'].includes(key)) {
        if(this.operator&&!this.fresh) this.display=this.format(this.calculate(this.left,Number(this.display),this.operator));
        if(this.display==='Error'){this.operator=null;this.expression='Cannot divide by zero';this.fresh=true;return;}
        this.left=Number(this.display);this.operator=key;this.fresh=true;this.last=null;this.expression=this.display+' '+({'*':'×','/':'÷','-':'−'}[key]||key);return;
      }
      if(key==='=') {
        const op=this.operator||(this.last&&this.last.op);if(!op)return;
        const a=this.operator?this.left:Number(this.display), b=this.operator?Number(this.display):this.last.value;
        this.expression=a+' '+({'*':'×','/':'÷','-':'−'}[op]||op)+' '+b+' =';
        this.display=this.format(this.calculate(a,b,op));this.last={op,value:b};this.operator=null;this.fresh=true;
        if(this.display==='Error')this.expression='Cannot divide by zero';
      }
    }
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=DeskCalculator;
  if(typeof document==='undefined')return;
  const panel=document.getElementById('demo-calculator');if(!panel)return;
  const calculator=new DeskCalculator();
  function render(){document.getElementById('calc-result').textContent=calculator.display;document.getElementById('calc-expression').textContent=calculator.expression||'Ready when you are';}
  panel.querySelectorAll('[data-calc]').forEach(button=>button.addEventListener('click',()=>{calculator.input(button.dataset.calc);render();}));
  panel.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    if(event.key==='Enter'&&event.target.tagName==='BUTTON')return;
    const key={'Enter':'=','Escape':'clear','Delete':'clear','Backspace':'backspace',',':'.'}[event.key]||event.key;
    if(/^\d$/.test(key)||['.','+','-','*','/','=','%','clear','backspace'].includes(key)){event.preventDefault();calculator.input(key);render();}
  });
  document.getElementById('copy-calculation').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(calculator.display);document.getElementById('calc-status').textContent='Result copied.';}catch{document.getElementById('calc-status').textContent='Select the result to copy it.';}});
  render();
})(typeof globalThis!=='undefined'?globalThis:this);
