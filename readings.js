// SIMULATED readings. Nothing here comes from a real device.
// Number: label|unit|low|high|alert value|alert text     State: label|normal states|alert state|alert text
const S={
'Hospital & Clinical Facility':`Room pressure|Pa|-14|-9|-1|Pressure lost
Bed 12 temperature|°C|21.5|24|28.4|Ward too warm
CO2 in ward 5|ppm|520|880|1460|Air is stale
Calls waiting|calls|0|2|7|Calls are waiting
Coolest outlet|°C|52|57|43|Below safe temperature
People this hour|people|60|180|390|Corridor crowded
Fire door|Closed|Held open|Door held open
Fuel level|%|74|82|21|Fuel low
Ward light level|lux|180|320|20|Lights not responding
Bed 4|Occupied,Free|No signal|Bed sensor silent`,
'Medical Cold Chain & Sterilisation':`Fridge temperature|°C|3.2|5.4|9.6|Vaccines too warm
Freezer temperature|°C|-82|-77|-61|Freezer warming
Carrier temperature|°C|3|6|10.2|Carrier too warm
Cycle peak|°C|134|136|126|Cycle failed
Store humidity|%|42|56|74|Store too humid
Trays accounted for|of 48|46|48|39|Trays missing
Cabinet|Locked|Left open|Cabinet left open
Cooler temperature|°C|2.5|5.5|11.3|Blood cooler too warm
Bath temperature|°C|44|52|31|Bath too cool
Pharmacy temperature|°C|19|23|27.5|Pharmacy too warm`,
'Ambulance & Emergency Response':`Cabin temperature|°C|20|24|33|Cabin too hot
Oxygen left|%|62|94|14|Oxygen low
Ambulance|At bay,On call|No signal|Position lost
Items on board|of 32|31|32|27|Equipment missing
People in triage|people|4|15|31|Triage full
Free bays|bays|1|4|0|No free bay
Drug box seal|Intact|Broken|Seal broken
Cabinet|Closed|Opened|Defibrillator taken
Average response|min|6|9|16|Response slow
Battery voltage|V|12.5|13.6|11.4|Battery low`,
'Personal Health & Assisted Living':`Last movement|min ago|1|24|96|No movement
Doses taken today|of 4|3|4|1|Dose missed
Night noise|dB|24|36|61|Room too noisy
Chair battery|%|58|92|11|Battery low
Face velocity|m/s|0.45|0.55|0.27|Airflow too low
Room pressure|Pa|12|18|3|Pressure low
Chamber temperature|°C|24.6|25.4|28.9|Out of range
Cycle peak|°C|134|136|125|Cycle failed
Heart rate|bpm|62|88|128|Heart rate high
Blood oxygen|%|96|99|88|Oxygen low`,
'Hotels & Hospitality Operations':`Room|Occupied,Empty|No signal|Room sensor silent
Rooms ready|of 60|48|58|22|Rooms running late
Items in minibar|of 12|9|12|3|Needs refill
Water use|L/h|8|42|210|Possible leak
Pool pH|pH|7.2|7.6|8.3|pH too high
Machines running|of 8|4|8|1|Machines stopped
Cold room temperature|°C|1.8|4.2|9.1|Cold room warm
Hall temperature|°C|21|24|29|Hall too warm
Guests this hour|people|35|120|310|Lobby crowded
Door sign|Off,Do not disturb|No signal|Sign sensor silent`,
'Commercial Kitchens & Restaurants':`Cold room temperature|°C|1.5|4.5|9.8|Cold room warm
Oil temperature|°C|172|182|214|Oil too hot
Holding temperature|°C|65|72|54|Food too cool
Rinse temperature|°C|82|87|68|Rinse too cool
Hood airflow|%|82|98|34|Airflow low
Grease level|%|22|58|93|Trap nearly full
Gas level|% LEL|0|2|18|Gas detected
Food waste today|kg|14|38|92|Waste high
Prep area temperature|°C|15|19|26|Prep area warm
Appliance load|kW|6|18|41|Load high`,
'Banking & ATM Sites':`Cabin temperature|°C|22|27|39|ATM too hot
ATM body|Secure|Disturbed|Tamper detected
People queuing|people|2|11|27|Queue long
Vault door|Closed|Open|Vault door open
Cash box|Sealed|Disturbed|Box disturbed
Supply voltage|V|224|236|181|Voltage low
Room humidity|%|40|52|73|Room damp
Cooling air|°C|17|22|34|Cooling failed
Sign|Lit|Dark|Sign is dark
Entries this hour|people|24|85|190|Entry crowded`,
'Retail & Commerce':`Shelves in stock|%|91|99|58|Shelf empty
Wait time|min|1|5|17|Queue long
Shoppers inside|people|140|380|760|Mall crowded
Case temperature|°C|2|4.5|10.4|Case too warm
Trolleys returned|%|78|96|41|Trolleys missing
Labels updated|%|98|100|73|Labels out of date
Filter life|%|34|80|4|Change filter
Water dispensed today|L|120|310|0|Dispenser stopped
Trolleys in use|of 80|18|52|80|None left
Scale drift|g|0|3|22|Scale needs checking`,
'Buildings & Facilities':`Room temperature|°C|21|24|28.7|Room too warm
Filter pressure drop|Pa|90|160|310|Filter blocked
Lift vibration|mm/s|1.1|2.6|7.4|Rough ride
Leak rope|Dry|Wet|Water found
Supplies left|%|38|92|6|Needs refill
Desks in use|%|34|76|100|No free desk
Rack temperature rise|°C|7|12|23|Rack too hot
Rooms responding|of 12|12|12|8|Rooms offline
Light level|lux|380|520|90|Lights failed
Visitors today|people|18|64|0|Doorbell silent`,
'Events & Venue Operations':`People inside|people|4200|9800|17600|Venue nearly full
Queue|people|20|140|520|Queue long
Sound level|dB|78|94|108|Too loud
Rigging load|kg|850|1250|2100|Load too high
Generator load|%|42|71|97|Load high
Kegs left|%|30|85|5|Change keg
Uses since cleaning|uses|10|75|160|Cleaning due
Stage temperature|°C|19|26|36|Stage too hot
Generator fuel|%|45|88|12|Fuel low
Emergency exit|Clear|Blocked|Exit blocked`,
'Sports & Recreation Facilities':`Court|In use,Free|Not booked|In use without booking
Lamps working|of 24|24|24|17|Lamps failed
Pump flow|m³/h|42|54|13|Flow low
Pool chlorine|mg/L|1.2|2.4|0.3|Chlorine low
Machines in use|of 30|8|24|30|Gym full
Uses since cleaning|uses|12|70|150|Cleaning due
Hall CO2|ppm|560|920|1580|Air is stale
Last sprint|s|3.1|4.8|0|Gate out of line
Turf moisture|%|24|34|11|Turf too dry
Stand filled|%|18|72|99|Stand full`,
'Textile & Apparel Manufacturing':`Loom stops this hour|stops|0|5|19|Too many stops
Hall humidity|%|56|64|41|Air too dry
Dye bath temperature|°C|88|95|72|Bath too cool
Motor current|A|11|15|27|Current high
Rolls today|rolls|120|180|40|Output low
Air pressure|bar|6.4|7.2|4.1|Pressure low
Steam temperature|°C|162|174|139|Steam too cool
Effluent pH|pH|6.8|8|10.4|Discharge out of range
Dust level|mg/m³|0.4|1.4|4.6|Too much lint
Vibration|mm/s|1.4|3|9.2|Machine shaking`,
'Printing & Packaging':`Press speed|sheets/h|9200|12400|0|Press stopped
Pressroom humidity|%|48|56|34|Air too dry
Solvent vapour|ppm|20|80|340|Vapour high
Roll diameter|mm|420|1050|95|Roll nearly out
Web speed|m/min|180|260|60|Web slow
Ink level|%|35|88|6|Ink low
Downtime today|min|4|28|95|Long stoppage
Colour difference|ΔE|0.6|1.8|5.2|Colour off
Safety beam|Clear|Broken|Table stopped
Boxes this hour|boxes|540|760|120|Output low`,
'Cement, Steel & Heavy Industry':`Kiln shell|°C|255|315|428|Hot spot
Belt slip|%|0.4|1.8|9|Belt slipping
Belt offset|mm|2|14|61|Belt off track
Crusher current|A|180|245|390|Crusher overloaded
Silo level|%|48|82|97|Silo nearly full
Filter pressure drop|Pa|900|1350|2300|Bags blocked
Dust emission|mg/m³|8|19|54|Dust high
Cooling water|°C|28|34|47|Water too hot
Vibration|mm/s|2.1|4|11.6|Bearing shaking
Last truck|t|24|39|56|Truck overloaded`,
'Chemical & Process Plant Safety':`Toxic gas|ppm|0|2|17|Toxic gas detected
Gas level|% LEL|0|3|26|Gas detected
Tank level|%|40|78|95|Tank nearly full
Bund|Dry|Liquid found|Spill detected
Seal temperature|°C|46|61|94|Seal too hot
Shower flow|Ready|Running|Shower in use
Ventilation|Running|Stopped|Fan stopped
Pump strokes|per min|42|58|0|Dosing stopped
Reactor temperature|°C|138|146|171|Reactor too hot
People in permit area|people|0|4|9|Too many people`,
'Industrial & Machine Health':`Bearing vibration|mm/s|1.2|2.8|8.9|Bearing worn
Air lost to leaks|%|3|8|24|Air leak
Steam trap|Working|Stuck open|Trap leaking steam
Belt slip|%|0.3|1.6|8.4|Belt slipping
Machine effectiveness|%|71|86|42|Output low
Tank level|%|45|80|96|Tank nearly full
Press force|kN|392|408|341|Press weak
Oil temperature|°C|42|56|79|Oil too hot
Controller|Ready,Moving|Fault|Controller fault
Motor speed|rpm|1420|1490|600|Motor slow`,
'Traffic & Mobility':`Vehicles this hour|vehicles|620|1180|2350|Heavy traffic
Gate|Closed,Open|Unknown plate|Plate not recognised
Queue at junction|vehicles|3|16|44|Junction blocked
Average speed|km/h|31|46|82|Speeding
People waiting|people|0|9|34|Crossing crowded
Next bus|min|2|11|32|Bus delayed
Heaviest axle|t|4|9|14.6|Axle overloaded
Green time|s|18|42|90|Junction backed up
Spaces free|of 60|8|34|0|Parking full
Barrier|Up,Down|Stuck|Barrier stuck`,
'Road & Civil Infrastructure':`Road roughness|m/km|1.6|3|7.8|Pothole found
Bridge vibration|mm/s|0.6|2.1|8.7|Bridge moving
Water level|m|0.8|1.7|3.6|Flood risk
Slope movement|mm/day|0|0.6|6.4|Slope moving
Road surface|°C|14|29|-1.2|Ice risk
Barrier|Intact|Hit|Barrier hit
Mast tilt|°|0.1|0.5|2.9|Mast leaning
Lamps working|of 120|117|120|84|Lamps failed
Road|Clear|Crash detected|Crash detected
Engine lock|Ready|Alcohol detected|Engine locked`,
'Construction Site':`Helmets worn|%|96|100|78|Helmet missing
Concrete strength|MPa|18|26|7|Not cured yet
Wind at crane|km/h|12|32|66|Too windy to lift
Scaffold tilt|°|0.1|0.4|2.2|Scaffold moving
Trench wall movement|mm|0|2|17|Trench may collapse
Dust level|µg/m³|45|120|410|Dust high
Formwork pressure|kPa|28|46|83|Pressure high
Ground vibration|mm/s|0.4|3|14.8|Vibration high
Oxygen underground|%|20.5|20.9|18.1|Oxygen low
Gas level|% LEL|0|2|21|Gas detected`,
'Environment & Air':`Noise level|dB|46|63|91|Too loud
Methane|% LEL|0|3|14|Methane high
UV index|UV|2|6|11|UV extreme
Soil conductivity|µS/cm|240|420|1650|Soil may be polluted
Smoke|None|Detected|Smoke seen
Sap flow|L/h|3|8|0.4|Tree is stressed
Saw sound|None|Heard|Saw heard
Fine dust|µg/m³|9|32|118|Air is poor
Wind speed|km/h|5|24|71|Strong wind
Ground motion|Still|Shaking|Shaking felt`,
'Airport Ground Operations':`Free tugs|of 14|4|10|0|No tug free
Belt current|A|6|9|0|Belt stopped
Fuel in bowser|L|9000|16500|1200|Bowser low
Stand 1|Occupied,Free|Overstay|Stand overdue
Lamps working|of 36|36|36|29|Lamps failed
Ground power|kW|38|72|118|Load high
Fluid left|%|44|90|13|Fluid low
Fence|Quiet|Disturbed|Fence disturbed
Birds near runway|birds|0|6|58|Flock near runway
Queue at security|people|18|75|230|Queue long`,
'Cold Storage & Warehousing':`Warmest zone|°C|-21|-18|-9.5|Zone warming
Dock door|Closed,Loading|Left open|Door left open
Racking|Sound|Hit|Racking hit
Forklift use|%|42|76|0|Forklift idle
Largest shock|g|0.3|1.8|8.6|Pallet dropped
Freezer temperature|°C|-38|-33|-19|Freezer warming
Ammonia|ppm|0|5|41|Ammonia detected
Coil temperature|°C|-28|-23|-6|Defrost overrun
Trips this hour|trips|14|46|118|Aisle crowded
Heater current|A|2.1|3.2|0|Heater failed`,
'Logistics & Asset Tracking':`Assets in place|of 200|196|200|181|Asset has left
Container seal|Intact|Broken|Seal broken
Pallet tilt|°|0|4|38|Pallet tipped
Trailers in yard|of 20|6|16|20|Yard full
Fuel tank|%|48|88|17|Sudden fuel drop
Tools returned|of 40|37|40|29|Tools missing
Cargo humidity|%|44|58|82|Cargo damp
Sorting accuracy|%|96|99|81|Sorting poor
Compactor full|%|20|70|96|Empty compactor
Bin full|%|15|68|97|Empty bin`,
'Vehicle Fleet & Telematics':`Vehicles reporting|of 24|22|24|15|Vehicles silent
Fuel level|%|46|88|19|Sudden fuel drop
Cargo temperature|°C|2.4|5.2|11.8|Cargo too warm
Harsh braking today|events|0|4|17|Harsh driving
Engine hours|h|212|236|251|Service due
Reefer unit|Cooling,Defrosting|Fault|Reefer fault
Tyre pressure|bar|7.8|8.4|5.6|Tyre soft
Workshop bay|In use,Free|Overrun|Job overdue
Battery voltage|V|24.8|27.6|22.1|Battery weak
Axle load|t|5|9|13.8|Overloaded`,
'Food & Cold Chain':`Load temperature|°C|1.8|4.6|9.9|Load too warm
Cold room temperature|°C|1.4|4.2|8.8|Cold room warm
Holding temperature|°C|64|71|52|Food too cool
Oil quality|% polar|9|18|28|Change the oil
Sanitiser strength|ppm|180|240|90|Too weak
Waste today|kg|18|46|112|Waste high
Box temperature|°C|3|6|10.6|Box too warm
Freezer temperature|°C|-82|-77|-60|Freezer warming
Reagents in stock|%|62|94|15|Stock low
Freshness|%|84|97|46|May be spoiled`,
'Agriculture & Irrigation':`Air near ground|°C|11|21|0.8|Frost risk
Drip flow|L/min|18|24|41|Line leaking
Disease risk|%|6|28|83|Disease likely
Plant health|NDVI|0.62|0.8|0.31|Plants stressed
Greenhouse temperature|°C|22|27|36|Too hot
Feed strength|mS/cm|1.8|2.4|3.9|Feed too strong
Grain temperature|°C|17|23|34|Grain heating
Seeds sprouted|%|82|94|47|Poor sprouting
Soil moisture|%|26|38|12|Soil too dry
Robot battery|%|38|94|9|Battery low`,
'Greenhouse & Protected Cultivation':`Greenhouse temperature|°C|22|27|35|Too hot
CO2 level|ppm|780|1000|390|CO2 low
Feed pH|pH|5.6|6.2|7.4|pH too high
Root moisture|%|52|68|29|Roots too dry
Light today|mol/m²|12|19|5|Too little light
Lamps working|of 40|39|40|28|Lamps failed
Valve|Closed,Watering|Stuck open|Valve stuck
Shade screen|Open,Drawn|Jammed|Screen jammed
Pests in trap|insects|2|14|63|Pests rising
Tank level|%|48|90|11|Tank low`,
'Livestock & Aquaculture':`Water drunk|L/h|60|110|16|Drinking too little
Shed ammonia|ppm|4|13|37|Ammonia high
Milk temperature|°C|3|4.2|8.1|Milk too warm
Pond oxygen|mg/L|5.6|7.8|2.7|Oxygen low
Feed given today|kg|24|42|3|Feeder blocked
Hive weight|kg|32|41|19|Hive losing weight
River level|m|1.1|1.9|3.7|River high
Farm gate|Closed,Washing|Skipped wash|Vehicle not washed
Gas pressure|kPa|1.6|2.6|4.8|Pressure high
Animals seen today|animals|2|13|44|Unusual activity`,
'Gates, Access & Farm Automation':`Field lights|Off,On|On, not booked|Lights on unbooked
Farm gate|Closed,Open|Stuck|Gate stuck
Animals sorted today|animals|45|130|0|Gate stopped
Fence|Unbroken|Breached|Fence breached
Store humidity|%|46|61|81|Store too humid
Candidates verified|%|96|100|71|Identity mismatch
People checked in|of 50|38|50|11|Few checked in
Door|Locked,Unlocked|Wrong codes|Repeated wrong codes
Door|Locked,Unlocked|Unknown card|Unknown card
Valid cards|of 80|78|80|62|Cards expired`,
'Grain Milling & Food Processing':`Bin CO2|ppm|430|590|1350|Grain may spoil
Hottest point|°C|18|24|37|Grain heating
Intake moisture|%|11.5|13.8|18.6|Grain too wet
Dryer temperature|°C|58|68|92|Dryer too hot
Dust level|mg/m³|1.5|4.2|13|Dust high
Mill current|A|62|81|124|Mill overloaded
Sieve vibration|mm/s|8|11|3|Sieve blocked
Bags this hour|bags|210|290|40|Line slow
Cold room temperature|°C|1.6|4.4|9.2|Cold room warm
Steam pressure|bar|6.2|7.4|9.3|Pressure high`,
'Marine & Inland Fishing':`Pond oxygen|mg/L|5.4|7.6|2.4|Oxygen low
Pond pH|pH|7|8|9.2|pH too high
Aerator|Running|Stopped|Aerator stopped
Feed given today|kg|18|36|2|Feeder blocked
Trip distance|km|4|22|61|Outside its area
Bilge water|cm|2|9|38|Taking on water
Ice hold|°C|-1.5|1.2|6.7|Catch too warm
Nets accounted for|of 16|16|16|12|Net missing
Water at jetty|m|1.4|2.5|3.9|Water high
Cold room temperature|°C|-2|1.5|7.4|Cold room warm`,
'Water & Sanitation':`Pump current|A|9|13|22|Pump straining
Water used|m³/h|14|28|66|Possible leak
Sewage level|%|22|58|94|Station may overflow
Chlorine|mg/L|0.4|0.9|0.1|Chlorine low
Rain tank level|%|40|88|7|Tank low
Leachate level|m|0.6|1.4|2.9|Level high
Cloudiness|NTU|0.4|2.2|9.6|Water cloudy
Tank level|%|46|90|10|Tank low
Manhole cover|Closed|Moved|Cover moved
Rescue robot battery|%|82|100|18|Battery low`,
'Solar Plant Operations':`String current|A|7.8|9.4|3.1|String weak
Panel temperature|°C|38|54|78|Panel too hot
Sunlight|W/m²|640|890|0|Sensor blocked
Inverter output|kW|320|460|45|Output low
Output lost to dust|%|1|5|17|Panels need cleaning
Box temperature|°C|34|47|81|Box too hot
Tracker angle|°|18|34|70|Tracker stuck
Solar field|Quiet|Movement|Someone in the field
Wind speed|km/h|6|25|74|Strong wind
Cable|Intact|Cut|Cable cut`,
'Energy & Electrical':`String current|A|7.6|9.3|2.8|String weak
Generator fuel|%|52|90|14|Fuel low
Oil temperature|°C|54|68|97|Transformer hot
Voltage|V|226|236|188|Voltage dip
Charging power|kW|7|22|0|Charger stopped
Battery health|%|86|96|61|Battery worn
Cable|Sound|Fault at 340 m|Cable fault
Panel angle|°|20|36|75|Tracker stuck
Site load|kW|140|230|410|Load high
Motor speed|rpm|2850|3050|900|Motor slow`,
'Fuel Stations & LPG Distribution':`Tank level|%|44|86|12|Tank low
Stock difference|L|2|18|160|Fuel unaccounted for
Fuel temperature|°C|21|28|41|Fuel too warm
Vapour level|% LEL|0|4|24|Vapour detected
Pumps working|of 8|8|8|5|Pump down
Cylinder contents|kg|9|18|1.5|Cylinder nearly empty
LPG leak|None|Detected|Gas leaking
Canopy lamps working|of 16|16|16|10|Lamps failed
Air and water bay|Working|Out of order|Bay out of order
Delivery|None due,Unloading|Overfill risk|Overfill risk`};
export const SPEC={};for(const t in S)SPEC[t]=S[t].split('\n').map(l=>{const p=l.split('|');if(p.length===6){const n=p.slice(2,5),dec=Math.max(...n.map(x=>(x.split('.')[1]||'').length));return{label:p[0],unit:p[1],lo:+p[2],hi:+p[3],bad:+p[4],msg:p[5],dec}}
 return{label:p[0],ok:p[1].split(','),badS:p[2],msg:p[3]}});
// A small deterministic model: values drift, and a few devices at a time go into alert, then recover.
const FMT=[0,1,2,3].map(n=>new Intl.NumberFormat('en-GB',{minimumFractionDigits:n,maximumFractionDigits:n}));
const STEP=2,LIFE=[70,150],WANT=7,H=60;
export class Sim{constructor(devs){this.t=0;this.next=0;let s=77;this.r=()=>(s=(s*16807)%2147483647)/2147483647;
  this.d=devs.map(d=>{const p=SPEC[d.t.name][d.k];return{p,x:this.r(),v:0,a:0,until:-999,alert:false,since:0,st:0,sw:20+this.r()*120,h:[]}});for(let i=0;i<H;i++)this.step(i<H-40)}
 step(quiet){this.t+=STEP;const n=this.d.filter(q=>q.alert).length;if(!quiet&&n<WANT&&this.r()<.35){const q=this.d[Math.floor(this.r()*this.d.length)];if(!q.alert&&this.t>q.until+200){q.alert=true;q.since=this.t;q.until=this.t+LIFE[0]+this.r()*(LIFE[1]-LIFE[0])}}
  for(const q of this.d){if(q.alert&&this.t>=q.until)q.alert=false;const p=q.p;q.v=(q.v+(this.r()-.5)*.045)*.86;q.x+=q.v;if(q.x<0){q.x=-q.x;q.v*=-.5}if(q.x>1){q.x=2-q.x;q.v*=-.5}q.a+=((q.alert?1:0)-q.a)*.55;if(!q.alert&&q.a<.02)q.a=0;
   if(p.ok){if(this.t>q.sw){q.st=(q.st+1)%p.ok.length;q.sw=this.t+40+this.r()*160}q.txt=q.alert?p.badS:p.ok[q.st]}
   else{const base=p.lo+(p.hi-p.lo)*q.x,v=base+(p.bad-base)*q.a;q.num=v;q.h.push(v);if(q.h.length>H)q.h.shift();const f=FMT[p.dec].format(v).replace(/^-0(\.0+)?$/,'0$1');const one=f==='1'&&/^[a-z]+s$/.test(p.unit)&&p.unit!=='s'?p.unit.replace(/xes$/,'x').slice(0,p.unit==='boxes'?3:-1):f==='1'&&p.unit==='people'?'person':0;q.txt=one?f+' '+one:f+(/^[%°]$|^°C$/.test(p.unit)?(p.unit==='%'||p.unit==='°'?p.unit:' '+p.unit):p.unit==='pH'||p.unit==='NDVI'||p.unit==='UV'?'':' '+p.unit)}}}
 run(dt){this.next+=dt;let c=false;while(this.next>=STEP){this.next-=STEP;this.step();c=true}return c}
 alerts(){return this.d.map((q,i)=>i).filter(i=>this.d[i].alert).sort((a,b)=>this.d[b].since-this.d[a].since)}}
