const assert=require('node:assert/strict');
const Calculator=require('../dist/calculator.js');
function run(keys,expected){const c=new Calculator();keys.forEach(k=>c.input(k));assert.equal(c.display,expected);}
run(['1','2','+','3','='],'15');
run(['0','.','1','+','0','.','2','='],'0.3');
run(['9','/','0','='],'Error');
run(['9','/','0','=','4','+','2','='],'6');
run(['2','0','0','+','1','0','%','='],'220');
run(['2','0','0','*','1','0','%','='],'20');
run(['5','+','2','=','='],'9');
run(['5','+','*','2','='],'10');
run(['5','+','2','*','3','='],'21');
run(['1','2','backspace'],'1');
run(['5','sign','+','2','='],'-3');
run(['1','.','.','5'],'1.5');
run(['8','+','2','=','3'],'3');
run(['8','+','clear','2'],'2');
console.log('14 calculator behavior checks passed.');
