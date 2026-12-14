// LONG: Big Drive, six big-arm holes. Every hole has a SAFE landing zone, a GO zone that costs you if you miss, and a dry way around the water.
// lz = landing zones [x,z,half width,half length,go?]. obz = out-of-bounds boxes [x0,x1,z0,z1]. el = hills.
const LH=(name,say,len,par,lz,pond,obz,el,o={})=>({name,say,len,par,lz,pond,obz,el:el.map(([z,y])=>[z/len,y-el[0][1]]),low:Math.min(...el.map(e=>e[1]))-el[0][1]-4,tl:3,lg:1,bend:0,w:44,ob:150,mid:[],wind:6,dens:.35,...o});
const LONG=[
 LH('Send It','Carry the pond to the green, or lay up left and pitch',500,3,[[-50,385,30,38,0],[-6,488,26,24,1]],[[20,446,62,31]],[[-70,150,526,590]],[[0,45],[70,38],[260,6],[420,0],[500,4]]),
 LH('The Fork','Left is wide but blocked. Right is a thin shelf with a clear look',850,4,[[-62,345,34,44,0],[43,465,20,42,1]],[[108,450,42,90],[-32,792,42,30]],[[-18,20,320,525],[40,150,770,940]],[[0,20],[120,12],[460,0],[850,10]],{mid:[[-44,625],[-22,610],[-64,638],[-30,650]]}),
 LH('Bite the Lake','Fly 480 ft of water, or walk around it',850,4,[[-92,350,32,42,0],[16,510,36,27,1]],[[30,410,80,71]],[[38,150,790,940],[60,150,480,600]],[[0,30],[90,24],[300,0],[560,2],[850,14]],{mid:[[-38,760]]}),
 LH('The Ledge','75 ft drop. Out of bounds right and long',495,3,[[-36,385,32,36,0],[0,486,26,26,1]],[],[[30,150,370,580],[-150,150,530,580]],[[0,75],[60,70],[230,10],[495,0]],{wind:7}),
 LH('Two or Three','Go twice and putt for eagle. Or three easy throws',1120,5,[[-46,350,34,44,0],[35,465,20,42,1],[-78,745,34,40,0],[18,914,36,30,1]],[[28,823,84,60]],[[58,150,390,560],[-34,11,400,525],[62,150,885,990]],[[0,15],[200,8],[480,20],[700,4],[820,0],[1120,12]],{mid:[[-20,1050],[24,1062]]}),
 LH('All the Marbles','Peninsula green. Every shortcut has a price',1240,5,[[-48,335,34,42,0],[30,490,34,30,1],[-50,770,34,46,0],[36,880,18,42,1]],[[60,1232,34,52],[4,1302,66,22]],[[-14,150,365,456],[55,150,790,980],[-20,17,800,950]],[[0,40],[110,34],[330,8],[700,16],[980,20],[1240,0]],{mid:[[-34,1120],[34,1105]]})];
const inLz=(h,x,z)=>(h.lz||[]).find(o=>((x-o[0])/o[2])**2+((z-o[1])/o[3])**2<1);
