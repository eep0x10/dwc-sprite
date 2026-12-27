// Faísca, uma criatura mecânica original. Cada par [x,y] move a antena.
const antenas = [
  [-4,-1], [-2,-1], [-1,0], [2,1], [-6,0], [-8,3], [-4,4], [5,3],
  [-9,1], [4,0], [0,-1], [6,4], [-7,1], [5,2], [-5,0], [-8,0]
]
const poses = [
  'idle','idle2','stepA','stepB','call','thrust','guard','hit',
  'eat','play','happy','sleep','jump','glide','aim','cast'
]
module.exports = {
  name: 'faisca', side: 32, poses,
  colors: ['12162e','243867','286baa','19c4d5','8ef8eb','ffffff','d85031','ff9c30','ffec86'],
  draw(mode,{dot,L,P,at,part,keep}) {
    const i=poses.indexOf(mode)
    const [ax,ay]=antenas[i]
    const y=mode==='sleep'?20:mode==='jump'?14:16+i%2
    const x=mode==='thrust'?12:mode==='hit'?18:15
    part('pernas',0)
    for(const side of [-1,1]) {
      const fx=x+side*5+(mode==='stepA'?-2:mode==='stepB'?2:0)
      const foot=side<0 && i===3 || side>0 && i===2 ? 29 : 31
      at(fx,foot,()=>{
        P(1,-2,y+4-foot,2,y+4-foot,3,-1,2,0,-4,0,-4,-2,-2,-3)
        L(3,0,y+5-foot,0,-2)
        L(8,-3,-1,2,-1); L(9,-2,-2,0,-2)
      })
    }
    at(x,y,()=>{
      part('antena',1)
      L(1,0,-5,ax,-12+Math.min(ay,2))
      at(ax,-12+Math.min(ay,2),()=>{
        P(1,-2,0,0,-2,2,0,0,2)
        L(8,-1,0,1,0); dot(9,0,-1); dot(7,0,1)
      })
      part('casco',2)
      P(1,-10,-3,-6,-8,4,-8,9,-4,10,2,7,7,-6,7,-10,3)
      P(2,-9,-3,-5,-7,4,-7,8,-3,9,2,6,6,-6,6,-9,3)
      P(3,-9,-3,-5,-7,4,-7,8,-3,8,1,5,4,-7,4)
      P(4,-9,-3,-5,-7,3,-7,7,-3,4,2,-7,3)
      L(5,-8,-4,-5,-7,2,-7,5,-4); L(6,-5,-7,-2,-7)
      L(4,-5,5,1,5,3,4)
      part('visor',3)
      P(1,-9,-2,-7,-4,2,-4,4,-2,4,1,2,3,-7,3,-9,1)
      for(const eye of [-6,0]) {
        L(5,eye,1,eye+1,1)
        if(mode!=='sleep') { L(5,eye,-2,eye,0); L(6,eye+1,-2,eye+1,0) }
      }
      part('bobina',4)
      const h=mode==='glide'?-5:mode==='guard'?3:0
      P(1,5,-2,10,-3+h,12,-1+h,12,2+h,9,4+h,5,3)
      P(7,6,-1,9,-2+h,11,h,10,2+h,7,3)
      L(8,6,-1,9,-2+h,10,h,8,1); L(9,6,-1,8,-1+h)
      keep('visor',4,[5,6])
      keep('antena',3,[7,8,9])
    })
  }
}
