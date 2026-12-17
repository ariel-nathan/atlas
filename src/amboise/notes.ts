// Short reader-facing notes. Full evidence and the limits of the reconstruction
// are maintained alongside this scene in docs/research/amboise-1495.md.
const folio=(id:number)=>'https://renumar.univ-tours.fr/xtf/view?docId=tei/TIPO'+id+'.xml&doc.view=content&chunk.id=n1&toc.depth=1&brand=default&anchor.id=0'
export const sources={
  account:['Royal building account, 1495–96','https://renumar.univ-tours.fr/publication/le-compte-de-construction-du-chateau-damboise-1495-1496/'],
  plan:['Archaeological Atlas of Touraine, maps 2–4','https://a2t.univ-tours.fr/pdf/RACF_suppl53_AAT-203.pdf#page=4'],
  castle:['University of Tours · Château chronology','https://a2t.univ-tours.fr/notice.php?id=203'],
  river:['Mission Val de Loire · Banks and crossings','https://archive.valdeloire.org/content/download/42110/1002968/file/Dossier_documentaire_2.pdf#page=3'],
  stone:['Account · Stone deliveries, fol. 63',folio(636312)],
  painting:['Painters · fol. 80r',folio(636317)],
  stonework:['Rib cutting · fol. 72v',folio(636315)],
  wood:['Timber and fuel · fol. 85v',folio(636318)],
  receipts:['Royal receipts · fols. 5r–v',folio(636550)],
  prince:['Société de l’histoire de France · p. 35','https://upload.wikimedia.org/wikipedia/commons/9/9c/Bulletin_de_la_Soci%C3%A9t%C3%A9_de_l%27histoire_de_France_%28IA_BulletinDeLaSocieteDeLHistoireDeFrance1853%29.pdf#page=47'],
  court:['Château Royal · Charles-Orland','https://www.chateau-amboise.com/lhistoire-du-chateau/'],
  garden:['Account · Garden pillar, fol. 73r',folio(636315)],
  city:['Amboise · Urban study, p. 8','https://data.geopf.fr/annexes/gpu/documents/DU_200043065/a7a0ce0474edb440c8543776f58e16bd/200043065_info_surf_99_00_1_20260721_AVAP_diag_rapport.pdf#page=10'],
  square:['Amboise · Urban study, p. 6','https://data.geopf.fr/annexes/gpu/documents/DU_200043065/a7a0ce0474edb440c8543776f58e16bd/200043065_info_surf_99_00_1_20260721_AVAP_diag_rapport.pdf#page=8'],
  town:['Town of Amboise · Local monuments','https://www.ville-amboise.fr/88/monuments-a-visiter.htm'],
  gate:['Town of Amboise · Tower chronology','https://www.ville-amboise.fr/469/tour-de-l-horloge.htm'],
  chapel:['Château Royal d’Amboise · Chapel','https://www.chateau-amboise.com/la-chapelle-saint-hubert/'],
  tower:['ARMMa · Tour des Minimes','https://armma.saprat.fr/monument/amboise-chateau-tour-des-minimes/'],
  street:['Pays Loire Touraine · Timber houses','https://www.paysloiretouraine.fr/app/uploads/2022/11/2210TresorsMoyenAgePAH-1.pdf#page=17']
} as const
type Key=keyof typeof sources
// Serial days start at zero on January 1. A month is always the whole
// interval. Links to the first day of a month are navigation shortcuts.
type RecordNote={from:number;through:number;date:string;title:string;text:string;source:Key;site?:string}
export const records:RecordNote[]=[
  {from:273,through:315,date:'1 Oct – 12 Nov',title:'Painters in the donjon',
    text:'The account covers work by Henri Plomyon and an assistant on paintings and other tasks in the galleries.',source:'painting',site:'keep'},
  {from:273,through:303,date:'October',title:'A pillar for the garden',
    text:'Jehan More cut a stone pillar for the castle garden galleries. The entry leaves the day unspecified.',source:'garden',site:'garden'},
  {from:273,through:303,date:'October',title:'Timber at the port',
    text:'Jehan Verron supplied squared timber to the port of Amboise for the royal works.',source:'wood',site:'port'},
  {from:304,through:333,date:'November',title:'Stone for the vaults',
    text:'Benoist Barreau cut sixteen stone ribs. The account prices each piece at three sous.',source:'stonework'},
  {from:316,through:316,date:'13 November',title:'A letter about funding',
    text:'The letter of 13 November concerns 9,500 livres tournois assigned through the royal treasury. The date of the letter says little about the timing of payments.',source:'receipts'},
  {from:334,through:364,date:'December',title:'Firewood to thaw stone',
    text:'Jehan Bernard supplied eight loads of wood to warm and thaw stone for the vaults. We do not know the day of the frost.',source:'wood'},
  {from:349,through:349,date:'16 December',title:'Death of the dauphin',
    text:'Charles-Orland, the three-year-old son of Charles VIII and Anne of Brittany, died at the château. The court is outside the simulated households.',source:'prince'}
]
export const dateMarks:Record<number,string>={
  273:'Painters’ account opens',315:'Last day covered for painters',316:'Treasury letter',349:'Death of the dauphin'
}
type Sight={name:string;part:string;source:Key;note:string;attested:boolean}
const place=(name:string,part:string,source:Key,note:string,attested=true):Sight=>({name,part,source,note,attested})
export const sights:Record<string,Sight>={
  chapel:place('Chapelle Saint-Hubert','Royal chapel','chapel','The chapel is already here by 1495. Its perch over the town follows the surviving structure. The carving and roof details are interpretations.'),
  virtues:place('Logis des Sept Vertus','Royal building site','account','A kitchen roof is paid for this quarter. The account editor dates the Sept Vertus covering later. The exposed frames show one possible stage of work.'),
  minimes:place('Tour des Minimes','Riverside building site','tower','The accounts record major work on this tower in 1495–96. The unfinished courses and scaffold height are estimates.'),
  hall:place('Grande Salle','Loire wing','account','Across the second court, the new reception hall faces the river. The exterior gives an impression of the project. Its precise state in autumn is uncertain.'),
  keep:place('Cour du Donjon','Older royal lodgings','castle','The royal apartments occupied the west end of the promontory before the court expanded east. Later plans help locate the lost ranges.'),
  garden:place('Jardin du roi','Terrace works','garden','An October entry pays for a stone pillar for the garden galleries. These beds show earthworks in progress. Their shapes and spacing are conjectural.'),
  collegiate:place('Saint-Florentin du château','Collegiate church','castle','The old church still stood in the castle grounds. Demolished in 1806, it survives on later plans. Its modeled elevations are conjectural.'),
  garconnet:place('Tour Garçonnet','West corner','castle','Louis XI began works here in 1463, opposite the bridge. Its appearance before later changes is approximate.'),
  lions:place('Porte des Lions','Eastern entrance','plan','This gate guarded the route across the eastern ditch into the outer court. The approach and structure are simplified.'),
  gate:place('Porte des Moulins','Town gate','gate','An older gate stood on the Amasse. The town dates tower work to 1495–96. Accounts differ on the first clock date, but both place it after this scene.'),
  parish:place('Notre-Dame-en-Grève','Parish church','town','Consecrated in 1484, the new church let townspeople attend services below the castle. Its present name, Saint-Florentin, came much later.'),
  mill:place('Moulin de l’Aumône','Watermill','town','The town records a hospital mill at the old gate. Its machinery, mill house and exact position on the channel are reconstructed.'),
  denis:place('Église Saint-Denis','Western suburb','town','The Romanesque church predates 1495. The southern aisle and bell tower changed in later centuries. The earlier silhouette is uncertain.'),
  market:place('Grand Carroir','Market stalls','square','The urban study places a medieval market on this square, now Place du Général-Leclerc. The stalls, goods and opening hours in 1495 are inferred.',false),
  port:place('Port du Petit-Fort','River landing','river','A 1463 order mentions piles and earthworks upstream of the bridge. The landing is reconstructed near the stone deliveries for the royal works.'),
  lodge:place('Masons’ lodge','Petit-Fort','account','A later roll mentions a lodge in the Petit-Fort. Its precise site and use for dressing stone in autumn 1495 are inferred.',false),
  stone:place('Stone racks','Petit-Fort','stone','The works drew limestone from several quarries. The stock, yard layout and positions of individual blocks are simulated.',false),
  yard:place('Builders’ yard','Rue de la Porte Heurtault','account','A later roll places storage below the lodgings. I have inferred the yard’s location on this street and its use for stone, lime and sand this autumn.',false),
  council:place('Maison de ville','Lower town','city','The town had a common house with salt storage in the Petit-Fort by 1485. This footprint and the arrangement inside are conjectural.',false),
  store:place('Storehouse','Lower town','plan','A shared store for the food and building materials circulating in the town. Its site is inferred.',false),
  clerk:place('Clerk’s house','Lower town','plan','A space for writing and instruction is assumed here for the simulation. Neither this address nor its occupants are attested.',false),
  farm:place('Farmstead','Near Saint-Denis','plan','A model farm serving the town. Land divisions, field crops and residents are inferred.',false),
  barn:place('Farmstead','Amasse valley','plan','This model farm supplies the town. Its position and the surrounding cultivated strips are illustrative.',false)
}
export const extraViews:Record<string,number[]>={
  bridges:[-36,-310,665,-1.24,.88],
  court:[167,-78,245,-.44,.93],
  riverside:[124,-143,220,-2.81,.55],
  landscape:[20,-58,1640,-.33,1.08]
}
export const ref=(key:Key,list=false)=>{
  const [label,url]=sources[key]
  return `<a class="ref${list?' multiple':''}" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
}
export const referenceList=()=>Object.keys(sources).map(k=>ref(k as Key,true)).join('')
export const sightLabel=(s?:Sight)=>s?.attested?'Documented site':'Inferred site'
export const evidence=(s:Sight)=>`<span class="evidence ${s.attested?'attested':''}">${sightLabel(s)} · ${s.part}</span>`
export const historicalTitle=(job:string)=>job==='Miner'?'Stone worker':job==='Engineer'?'Millwright':job
