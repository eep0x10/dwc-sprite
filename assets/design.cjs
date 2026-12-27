// P e L recebem índice de cor e pares x,y inteiros. A cor 0 é transparente.
module.exports={
 name:'criatura',side:78,
 colors:['181828','403850','787088','b8b8d0','f8f8f8'],
 poses:['idle','idle2','stepA','stepB','roar','thrust','guard','hit','bite','play','happy','sleep','jump','glide','aim','cast'],
 draw(mode,{dot,L,P,at,part,keep}){
   // Exemplo mínimo de camada. Substituir por anatomia e movimento próprios.
   part('torso',10)
   at(39,mode==='idle2'?61:60,()=>{P(1,-4,0,0,-4,4,0,0,4);L(4,-2,0,0,-2,2,0);dot(5,0,-2)})
   keep('torso',3,[4,5])
 }
}
