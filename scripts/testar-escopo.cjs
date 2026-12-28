// Exercícios negativos determinísticos, sem alterar os exemplos aprovados.
const assert=require('node:assert/strict')
const {compare,capture}=require('./comparar-camadas.cjs')
function drawing(change=''){
 return {side:8,colors:['112233','aabbcc'],poses:['idle'],draw(mode,{part,dot,keep}){
  part('tail',0);dot(change==='tail'?2:1,1,4)
  part('body',1);dot(change==='foot'?2:1,3,7);dot(1,3,5)
  if(change==='hole')dot(1,4,5)
  if(change==='nine')for(let y=2;y<=4;y++)for(let x=4;x<=6;x++)dot(1,x,y)
  if(change==='ownership'){part('tail-tip',2);dot(1,3,5)}
  if(change==='overlap'){part('tail-tip',2);dot(2,3,5)}
  keep('body',1)
 }}
}
const base=drawing()
assert.equal(compare(base,drawing('tail'),['tail']).pixelsAlterados,1)
for(const reason of ['foot','hole','nine','ownership','overlap']){
 assert.throws(()=>compare(base,drawing(reason),['tail']),/fora de escopo/)
}
assert.throws(()=>compare(base,{...base,colors:['112233','bbccdd']},['tail']),/paleta/)
assert.throws(()=>compare(base,{...base,poses:['idle2']},['tail']),/poses/)
assert.throws(()=>compare(base,{...base,side:9},['tail']),/lado/)
assert.throws(()=>compare(base,base,['typo']),/desconhecida/)
// Também exercita P/L/at e o callback de contorno sobre cópia imutável.
const helpers={...base,draw(mode,{part,P,L,at,keep}){
 part('body',0);at(1,1,()=>{P(1,0,0,2,0,2,2,0,2);L(2,0,1,2,1)});keep('body',1)
},outline:({color})=>color}
assert.equal(capture(helpers,'idle').art[2][2],2)
console.log('OK: cauda permitida; pé, furo, nove pixels indevidos, troca de camada, sobreposição, paleta, poses, lado e camada inexistente rejeitados')
