// Routes are practical handling groups, not statutory waste codes.
const SOURCES = {
  croma:'https://www.croma.com/lp-croma-e-waste',
  xiaomi:'https://www.mi.com/in/support/terms/e-wastemanagement/',
  samsung:'https://www.samsung.com/in/care-for-clean-india/',
  battery:'https://www.epa.gov/recycle/used-lithium-ion-batteries',
  data:'https://www.epa.gov/recycle/electronics-donation-and-recycling',
  cooling:'https://www.epa.gov/section608/appliance-disposal',
  fire:'https://www.fire.nsw.gov.au/fire-safety/home-fire-safety/battery-and-charging-safety/what-should-i-do-if-my-battery-is-smoking-or-on-fire',
  emergency:'https://www.india.gov.in/directory/helpline',
  ecoreco:'https://ecoreco.com/battery-recycling/'
};

const GROUPS = {
  data:{
    category:'IT & communication equipment',
    caution:'Leave built-in batteries inside. If the device is damaged, do not power it on to erase data.',
    last:'Use a manufacturer take-back service or an authorised electronics recycler. Ask about secure data destruction if you cannot erase it.'
  },
  accessory:{
    category:'Electronic accessories',
    caution:'Keep frayed wires and exposed contacts away from power. Never burn cables to recover metal.',
    last:'Keep accessories separate from household waste. Confirm the collection point takes loose accessories.'
  },
  portable:{
    category:'Portable electronics',
    caution:'Keep the casing intact. Never pry out a built-in battery or crush the device.',
    last:'Ask a take-back programme whether it accepts this device with its battery inside.'
  },
  battery:{
    category:'Portable battery waste',
    caution:'For intact portable cells only. Keep away from heat, metal objects and children. Never open or crush a battery.',
    last:'Contact a battery collection service and confirm the chemistry, quantity and condition before handover.'
  },
  appliance:{
    category:'Household appliances',
    caution:'Keep the housing closed, even when unplugged. Leave internal parts to trained personnel.',
    last:'Check the size limit with a collection point or arrange take-back with the manufacturer.'
  },
  large:{
    category:'Large household appliances',
    caution:'Arrange professional disconnection and lifting. Do not dismantle the appliance yourself.',
    last:'Arrange a large-item pickup with the manufacturer or an authorised recycler.'
  },
  cooling:{
    category:'Cooling equipment',
    caution:'Leave cooling pipes and sealed parts intact. Refrigerant must be recovered by trained personnel.',
    last:'Arrange collection by a provider equipped to recover refrigerant safely.'
  },
  display:{
    category:'Screens & displays',
    caution:'Keep the screen intact. Avoid broken glass and do not open the casing.',
    last:'Confirm the screen size and type with a recycler and arrange collection for bulky displays.'
  },
  computer:{
    category:'Computer equipment',
    caution:'Do not open the power supply or break components apart. Keep loose batteries separate.',
    last:'Confirm the collection point handles computer equipment and any removable consumables.'
  }
};

const ITEMS = {};
function item(id,name,short,group,first,second,search='',tile=-1) {
  ITEMS[id]={id,name,short,group,first,second,search,tile,...GROUPS[group]};
}
const backup='Back up important files, sign out of accounts and erase personal data if the device is safe to use.';
const unplug='Switch off and disconnect the power if the plug and cable are undamaged.';
const isolate='If the battery is intact, cover exposed terminals with non-conductive tape or put each cell in its own plastic bag.';
const cells='Set loose, user-removable batteries aside for separate battery collection. Leave sealed cells inside.';
const pair='Remove saved Bluetooth pairings and unlink the device from your account if safe.';
item('phone','Mobile phone','Phones','data',backup,'Remove your SIM and memory cards. Reset the phone using the manufacturer’s instructions.','smartphone mobile cellphone iphone android',0);
item('laptop','Laptop','Laptops','data',backup,'Disconnect the charger, remove external storage and use the manufacturer’s secure reset process.','macbook notebook computer pc',1);
item('charger','Charger or cable','Chargers','accessory','Unplug it if safe. Keep a damaged cable out of use.','Gather intact cables loosely. Keep power banks separate because they contain batteries.','usb wire cord adapter adaptor plug power brick',2);
item('battery','Loose battery','Batteries','battery','Read the label without opening the cell. Keep different battery types separate.',isolate,'aa aaa alkaline lithium li ion cells coin button',3);
item('audio','Headphones or earbuds','Headphones','portable',pair,'Keep wireless earbuds with their charging case. Bundle wired earphones loosely.','airpods earphones headset audio bluetooth',4);
item('microwave','Microwave oven','Microwaves','appliance',unplug,'Remove food and secure the door. Leave internal electrical parts untouched.','oven kitchen appliances',5);
item('tablet','Tablet or e-reader','Tablets','data',backup,'Remove memory and SIM cards and follow the manufacturer’s reset procedure.','ipad kindle');
item('powerbank','Power bank','Power banks','battery','Stop charging and disconnect any attached cables if safe. Treat the whole unit as a battery pack.','Keep an intact power bank in a separate bag. Leave all internal cells in place.','powerbank portable charger battery pack');
item('screen','TV or monitor','Displays','display',unplug,'Set the remote aside and protect the intact screen from pressure. Tell the recycler about cracks.','tv television led lcd crt computer monitor');
item('desktop','Desktop computer','Desktops','data',backup,'Disconnect peripherals. If the PC cannot start, request a secure data-destruction service.','pc tower cpu cabinet');
item('keyboard','Keyboard','Keyboards','accessory','Unplug or switch off the keyboard.',cells,'computer peripheral keypad');
item('mouse','Computer mouse','Mice','accessory','Unplug or switch off the mouse.',cells,'wireless mice trackball peripheral');
item('printer','Printer or scanner','Printers','computer',unplug,'Clear stored documents if possible. Check whether ink or toner needs a separate return route.','copier photocopier inkjet');
item('fridge','Refrigerator or freezer','Refrigerators','cooling','Arrange pickup before moving the unit. Empty the fridge if safe to do so.','Keep children away from the appliance while it awaits collection.','fridge deep freezer appliances');
item('washer','Washing machine','Washers','large','Take out laundry and arrange for a technician to disconnect power and water.','Tell the pickup service the machine size, floor and lift access.','dryer laundry appliances');
item('ac','Air conditioner','Air conditioners','cooling','Book a qualified technician to decommission the unit.','Tell the provider whether it is a window or split system and where each unit is installed.','ac cooler aircon appliances');
item('speaker','Speaker','Speakers','portable',pair,'Disconnect cables and tell the collector if the speaker contains a rechargeable battery.','bluetooth audio soundbar');
item('router','Wi-Fi router or modem','Routers','computer','Check with your internet provider first. Rental equipment may need to be returned.','If you own it and it is safe, reset stored Wi-Fi credentials and disconnect the adapter.','wifi network internet');
item('fan','Electric fan','Fans','appliance',unplug,'Leave installed fans to an electrician. Keep the motor and guard intact.','ceiling table electrical appliances');
item('kitchen','Small kitchen appliance','Kitchen appliances','appliance',unplug,'Empty and dry the appliance. Secure lids and blade guards before handover.','blender toaster kettle mixer grinder');
item('camera','Digital camera','Cameras','portable','Back up your photos and remove the memory card.',cells,'dslr photography');
item('watch','Smartwatch','Smartwatches','portable',pair,'Remove saved personal information and reset the watch if it is safe to operate.','fitness tracker band wrist watch');
item('drives','Data storage drive','Storage drives','data',backup,'Remove it from the computer and label it for secure data destruction if wiping failed.','hard disk hdd ssd flash drive usb pen drive');
item('remote','Remote control','Remotes','accessory','Switch off the device and check the battery compartment for damage without touching any leaks.',cells,'tv remote');
item('board','Circuit board','Circuit boards','computer','Keep the board dry and protected from impact. Avoid sharp pins and broken edges.','Leave all components attached. Never heat a board to recover metals.','pcb motherboard graphics card parts');

function programs(id) {
  const result=[];
  const group=ITEMS[id]?.group;
  if(group==='battery') {
    result.push(['ecoreco','Ecoreco battery recycling','Ask about your battery type, minimum quantity and pickup area. For damaged cells, request handling instructions first.']);
    result.push(['xiaomi','Xiaomi collection points','The programme lists batteries and power banks. Call 1800 123 5124 to check the exact type and nearest participating point.']);
  } else {
    if(!id || ['phone','charger','audio','speaker','fan'].includes(id)) result.push(['xiaomi','Xiaomi take-back',id==='fan'?'Xiaomi lists fans. Check eligibility for your model and PIN code.':'The programme covers phones, chargers, speakers and headphones across brands. Confirm the item and PIN code before requesting pickup.']);
    if(!id || ['phone','tablet','laptop','screen','fridge','washer','ac','microwave'].includes(id))
      result.push(['samsung','Samsung Care for Clean India','Samsung lists phones, monitors, laptops and several household appliances. Ask about pickup for your model, brand and PIN code.']);
    if (!result.length) result.push(['croma','Croma e-waste programme','Call 1800 572 7662 to check the size and type of item accepted at your local store.']);
  }
  return result;
}

function distanceKm(a,b) {
  const rad=Math.PI/180;
  const h=Math.sin((b.lat-a.lat)*rad/2)**2+
    Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lng-a.lng)*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
}
function localCentres(id,location) {
  // Neither loose cells nor bulky or refrigerant-containing appliances
  // are inferred to be suitable for an in-store general collection bin.
  if (['battery','large','cooling','display'].includes(ITEMS[id]?.group)) return [];
  if (location.coords) {
    return CENTRES.map(c=>({...c,km:distanceKm(location.coords,c)}))
      .filter(c=>c.km<=50).sort((a,b)=>a.km-b.km);
  }
  const cityList=CENTRES.filter(c=>c.city===location.city);
  if(location.preferred) cityList.sort((a,b)=>Number(location.preferred.includes(b.phone))-Number(location.preferred.includes(a.phone)));
  return cityList;
}

