// The front door is 3.2 m from the center. Local +Z points out to the street.
export const buildings=[
 {title:'Redsteel Forge',x:20.6,z:-4.3,face:1,color:0x992e33,merchant:0},
 {title:'Bluebell Remedies',x:26,z:12,face:-1,color:0x284793,merchant:1},
 {title:'The Gilded Helm',x:31.4,z:-4.3,face:1,color:0xb4761e,merchant:2},
 {title:'The Lion Inn',x:-26,z:12,face:-1,color:0x963924,kind:'inn'},
 {title:'Pilgrim House',x:10,z:9.2,face:-1,color:0x24605a,kind:'lodging'},
 {title:'The Scriptorium',x:-10,z:9.2,face:-1,color:0x60386a,kind:'library'}
];
export function buildingAt(x,z,pad=0){
 if(z< -8-pad||z>16+pad)return;
 return buildings.find(b=>Math.abs(x-b.x)<3.2+pad&&Math.abs(z-b.z)<3.2+pad)
}
export function doorwayAt(x,z){
 return buildings.find(b=>Math.abs(x-b.x)<1.85&&Math.abs(z-b.z-b.face*3.2)<1.85)
}

