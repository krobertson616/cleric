// Keep the original shrine circuit as the inner road. Distances in metres.
export const halfWidth=744,halfDepth=552;
export const cell=(x,z)=>Math.floor(x/8)*1024+Math.floor(z/8);
export const farFromTown=(x,z)=>Math.abs(x)>151||Math.abs(z-5)>114;
export const reedcross=(x,z)=>Math.abs(x-565)<31&&Math.abs(z-300)<22;
export const ways=[
 [[123,38],[147,44],[171,69],[211,71],[238,49],[285,61],[312,98],[365,112],[398,148],[449,156],[478,202],[524,213],[535,263],[565,281],[565,300]],
 [[42,85],[54,121],[99,151],[115,198],[160,218],[198,260],[258,255],[278,278],[330,293],[383,262],[421,275],[456,308],[505,315],[539,300],[565,300]],
 [[285,61],[242,1],[239,-75],[277,-114],[321,-145],[332,-195],[399,-226],[401,-280],[461,-310],[462,-373],[454,-378]],
 [[35,-83],[33,-127],[69,-159],[61,-217],[99,-251],[78,-318],[14,-334],[-68,-384],[-160,-359],[-218,-407],[-311,-429],[-354,-402],[-430,-411],[-481,-364]],
 [[-119,48],[-170,78],[-206,66],[-256,81],[-284,49],[-349,43],[-387,72],[-423,51],[-458,98],[-493,106],[-548,169],[-536,260],[-583,331]],
 [[115,198],[80,259],[-7,305],[-64,299],[-144,388],[-221,401],[-266,449],[-341,416],[-404,430],[-472,370],[-519,384],[-576,348],[-583,331]],
 [[-481,-364],[-541,-298],[-575,-206],[-558,-119],[-461,-106],[-431,-51],[-349,43]],
 [[78,-318],[128,-368],[215,-376],[298,-401],[371,-362],[454,-378]],
 [[454,-378],[537,-301],[550,-195],[596,-131],[580,-51],[650,72],[634,177],[568,221],[565,281]],
 [[-95,-58],[-140,-83],[-224,-77],[-237,-144],[-316,-216],[-336,-306],[-408,-348],[-481,-364]]
];
// The four turning points are landmarks, distinct from the villages.
export const posts=[
 ['Crown Reach',454,-378,39],['Northglass',-481,-364,53],
 ['Last Orchard',-583,331,15],['Red Viaduct',-349,43,26],
 ['Copper Gate',365,112,22],['Pilgrim Ford',258,255,7]
];
export const districtAt=(x,z)=>reedcross(x,z)?'Reedcross':posts.find(([,a,b])=>Math.hypot(x-a,z-b)<32)?.[0]||
 (z< -170?x<0?'The Frostfell':'The High March':z>180?x<0?'Orchard Vale':'The Reedlands':x<0?'Westfold':'The Copper Road');
export const relays=posts.slice(4);
export const signalQuest={name:'A Light Across the Fen',giver:'Brynn',role:'Road warden',home:'Reedcross · west end',gold:55,xp:85,
 offer:'Both roads went dark the night a wagon came through with a bell printed on the wax. A girl on the western road heard her mother calling from the mist. Her mother was sitting beside her.',
 clue:'Ride north to Copper Gate and west to Pilgrim Ford. Defeat the creatures near each arch and light its beacon. If you see the old red banners, you are close.',
 reply:'I can see the two fires. The next escort can leave before the fog rolls in. Take my pay. I mean to ride with them.',
 end:'The fires at Pilgrim Ford and Copper Gate guide travelers home to Reedcross.'};
