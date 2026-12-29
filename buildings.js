// Streets run along their long axis. A positive face means the door opens south.
// The same footprints drive the model, door paths, map, riding and stairs.
export const limits={east:46,north:-34,south:46};
export const beyond=(x,z)=>Math.abs(x)>limits.east||z<limits.north||z>limits.south;
export const streets=[
 [0,3,92,4.4],[0,21,79,3.8],[-24,-22,31,3.4],[23.65,-22,31.7,3.4],[0,-31.75,17.4,2.8],[7.57,-26.9,2.38,10.5],[0,34,79,3.6],
 [-39,6,3.6,59],[39,6,3.6,59],
 [-19.5,18.5,3.5,31],[19.5,18.5,3.5,31],
 [-8.62,-26.6,2.84,11.2],[-11.85,-9.5,2.15,25],[11.78,-9.5,2.16,25],[8,33,3.8,26],[-9.6,27.5,1.34,13],
 [0,22,4.83,11],[0,6,5,23],[0,-.76,24,12.4],[-21,3,29,10],[26,3,18,11],
 [-26,21,16,6],[26,21,16,6],[33,-3,3.7,12],[26.47,-4.2,2.35,14.4],[19,.3,3.6,5],
 [-19.3,-9.5,2.5,25],[-28.2,-9.5,2,25],[17,-16.5,16,1.6]
];
export const buildings=[
 {title:'Redsteel Forge',x:20.6,z:-4.3,face:1,color:0x992e33,merchant:0},
 {title:'Bluebell Remedies',x:26,z:12,face:-1,color:0x284793,merchant:1},
 {title:'The Gilded Helm',x:31.4,z:-4.3,face:1,color:0xb4761e,merchant:2},
 {title:'The Lion Inn',x:-26,z:12,face:-1,color:0x963924,kind:'inn',loft:true},
 {title:'Pilgrim House',x:10,z:9.2,face:-1,color:0x24605a,kind:'lodging',loft:true},
 {title:'The Scriptorium',x:-10,z:9.2,face:-1,color:0x60386a,kind:'library'}
];
const dyes=[0x883945,0x32536e,0x486452,0x674567,0x955835,0x3e585e];
function home(title,x,z,face,kind='home',loft=false){
 buildings.push({title,x,z,face,kind,loft,color:dyes[buildings.length%dyes.length]})
}
home('Old Mill',-14.5,-6.5,1,'mill',true);
// Cloister Lane faces the north side of the cathedral and the parish garden.
home('Yew Cottage',-33,-28,1);
home('Violet House',-23.5,-28.5,1,'study',true);
home('The Sexton’s Loft',-14,-28,1,'home',true);
home('Abbey Lodge',-5.55,27.66,-1,'study',true);
home('Finch Cottage',12,-28,1);
home('The Old Bakery',20,-28.5,1,'bakery',true);
home('Willow House',32.5,-28,1);
home('Miller’s Rest',-16.25,-15.6,-1);
home('Tallow House',14.5,-15.6,-1,'study');
home('Garden Cottage',33.6,-15.6,-1);
// Market and Lion Square have narrow lanes connecting to South Green.
home('Ash House',-34.2,11.6,-1);
home('Rowan House',34.2,11.6,-1,'home',true);
home('Bell Cottage',-33.8,27.3,-1);
home('The Weavers',-25.2,27.3,-1,'home',true);
home('Candle Cottage',-13.4,27.3,-1,'study');
home('Cooper House',13.8,27.3,-1,'home',true);
home('Mallow House',25,27.3,-1,'study');
home('Rose Cottage',34,27.3,-1);
// Hearth Row looks north across the southern lane.
home('Foxglove',-34,40.1,-1,'study',true);
home('The Granary',-24,40.5,-1,'bakery');
home('Oak Cottage',-14,40,-1);
home('Bellwarden Hall',-2,40.5,-1,'home',true);
home('Carter House',14.5,40,-1);
home('The Bindery',24,40.5,-1,'study',true);
home('Holly House',34,40,-1);
// Keep local coordinates (including stairs) when loading a journey from the old streets.
export const moves=[
 ['Redsteel Forge',-15.65,-5.4],['The Gilded Helm',-24,-5.4],
 ['Bluebell Remedies',-14.5,10.7],['The Scriptorium',-24,10.7],
 ['Pilgrim House',14.45,11.92],['The Lion Inn',26,12],['Old Mill',-33,-6.5],['Tallow House',26.5,-15.6]
].map(([title,x,z])=>{
 const b=buildings.find(h=>h.title===title),old={x:b.x,z:b.z,building:b};
 Object.assign(b,{x,z});return old
});
export const candleFarm=(x,z)=>Math.abs(x-8)<25&&z>82&&z<121;
export const reedHomes=[
 {title:'Warden’s Rest',x:553,z:306,face:-1,color:0x934e39,kind:'study',loft:true},
 {title:'Reed Cottage',x:564,z:306,face:-1,color:0x486450,kind:'home'},
 {title:'The Heron Inn',x:575,z:306,face:-1,color:0x2f5871,kind:'inn',loft:true},
 {title:'Netmaker’s Hall',x:587,z:306,face:-1,color:0x80472d,kind:'home'}
];
export const farmhouses=[
 {title:'Barley Mill',x:-11,z:106,face:-1,color:0x923f32,kind:'mill',loft:true},
 {title:'Wax House',x:26,z:106,face:-1,color:0x975423,kind:'home'},
 {title:'The Amber Wick',x:8,z:115,face:-1,color:0x873535,kind:'inn',loft:true},
 {title:'Candle Farmhouse',x:1,z:106,face:-1,color:0x9e6634,kind:'home'},
 {title:'Crofter’s Cottage',x:14,z:106,face:-1,color:0x436046,kind:'study'}
];
// Shared dimensions for the nave, the processional staircase and the map.
export const breadth=1.78;
export const forecourt={steps:8,tread:.405,riser:.18,foot:-3.35,half:4.52};
export const dais=forecourt.steps*forecourt.riser;
export const inCathedral=(x,z,pad=0)=>Math.abs(x)<(z< -19.25?6.08:5.275*breadth)+pad&&z< -7.56+pad&&z> -30.12-pad;
export function churchHeight(x,z){
 if(inCathedral(x,z))return dais;
 const {foot,half,tread,riser}=forecourt;
 // Smooth the camera over tread edges while retaining a level landing.
 return Math.abs(x)<=half&&z<foot&&z>=-7.57?Math.min(dais,(foot-z)*riser/tread):0
}
export function buildingAt(x,z,pad=0){
 if(z>302-pad&&z<310+pad)return reedHomes.find(b=>Math.abs(x-b.x)<3.2+pad&&Math.abs(z-b.z)<3.2+pad);
 if(z>102-pad&&z<119+pad)return farmhouses.find(b=>Math.abs(x-b.x)<3.2+pad&&Math.abs(z-b.z)<3.2+pad);
 if(z< -32-pad||z>44+pad||Math.abs(x)>38+pad)return;
 return buildings.find(b=>Math.abs(x-b.x)<3.2+pad&&Math.abs(z-b.z)<3.2+pad)
}
export function doorwayAt(x,z){
 return (z>270?reedHomes:z>95?farmhouses:buildings).find(b=>Math.abs(x-b.x)<1.85&&Math.abs(z-b.z-b.face*3.2)<1.85)
}
export const stair={edge:1.12,foot:1.72,head:-1.62,rise:3.86,steps:17};
export function levelAt(b,x,z,upper){
 if(!b?.loft)return 0;
 const a=b.face*(x-b.x),c=b.face*(z-b.z);
 if(a>stair.edge&&c<=stair.foot){
  return stair.rise*Math.min(1,(stair.foot-c)/(stair.foot-stair.head))
 }
 return upper===b.title?stair.rise:0
}
export function streetZ(b){
 if(b.kind==='inn')return 6.5; // The apron south of the fountain
 return b.z< -12?-22:b.z<16?3:b.z<32?21:34
}
