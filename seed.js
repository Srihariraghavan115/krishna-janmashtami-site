import 'dotenv/config';
import { connectDB, Menu } from './db.js';
const items = [
  { name:'Chakli', category:'Snacks', pricePaise:2000, unit:'item', image:'/img/chakli.jpg' },
  { name:'Tengol', category:'Snacks', pricePaise:2000, unit:'item', image:'/img/tengol.jpg' },
  { name:'Muchore', category:'Snacks', pricePaise:2000, unit:'item', image:'/img/muchore.jpg' },
  { name:'Koodu Bale', category:'Snacks', pricePaise:1000, unit:'item', image:'/img/koodu_bale.jpg' },
  { name:'Mixture', category:'Snacks', pricePaise:20000, unit:'kg', image:'/img/mixture.jpg' },
  { name:'Sajjappa', category:'Sweets', pricePaise:3000, unit:'item', image:'/img/sajjappa.jpg' },
  { name:'Hesarumavu Unde', category:'Sweets', pricePaise:2500, unit:'item', image:'/img/hesarumavu_unde.jpg' },
  { name:'Rava Unde', category:'Sweets', pricePaise:2000, unit:'item', image:'/img/rava_unde.jpg' },
  { name:'Poori Unde', category:'Sweets', pricePaise:2500, unit:'item', image:'/img/poori_unde.jpg' },
  { name:'Manohara Unde', category:'Sweets', pricePaise:3000, unit:'item', image:'/img/manohara_unde.jpg' },
  { name:'Mysore Pak', category:'Sweets', pricePaise:3000, unit:'item', image:'/img/mysore_pak.jpg' },
  { name:'Kadlekayi Unde', category:'Sweets', pricePaise:2000, unit:'item', image:'/img/kadlekayi_unde.jpg' },
  { name:'Coconut Burfi', category:'Sweets', pricePaise:2000, unit:'item', image:'/img/coconut_burfi.jpg' },
  { name:'Aadarasa', category:'Sweets', pricePaise:1500, unit:'item', image:'/img/aadarasa.jpg' },
  { name:'Podalanga Unde', category:'Sweets', pricePaise:2000, unit:'item', image:'/img/podalanga_unde.jpg' },
  { name:'Sevan Cup', category:'Sweets', pricePaise:2500, unit:'item', image:'/img/sevan_cup.jpg' }
];
await connectDB();
await Menu.deleteMany({});
await Menu.insertMany(items);
console.log('Seeded', items.length, 'items');
process.exit(0);
