import {db} from './index';
import {products,careGuides,promoCodes} from './schema';
import {eq} from 'drizzle-orm';

const productSeed = [
 {slug:'peony-rose-ohara',name:'Роза Охара',botanicalName:'Rosa O’Hara · эвкалипт',category:'bouquets',price:185,badge:'Выбор флориста',description:'Садовые розы Охара с эвкалиптом.',imageUrl:'',artVariant:'stem:rose:blush',stemCount:'9 стеблей',waterCare:'Меняйте воду ежедневно.',lightCare:'Рассеянный свет.',longevity:'5–7 дней'},
 {slug:'emerald-hydrangea-mist',name:'Гортензия Эмеральд',botanicalName:'Hydrangea macrophylla',category:'bouquets',price:165,badge:'Сезон',description:'Объёмная зелёная гортензия.',imageUrl:'',artVariant:'stem:hydrangea:green',stemCount:'5 стеблей',waterCare:'Держите воду чистой.',lightCare:'Избегайте прямого солнца.',longevity:'5–8 дней'},
 {slug:'crimson-velvet-explorer',name:'Бархат Эксплорер',botanicalName:'Rosa Explorer',category:'bouquets',price:210,badge:'Авторский',description:'Бордовые розы и зелень.',imageUrl:'',artVariant:'stem:rose:burgundy',stemCount:'11 стеблей',waterCare:'Подрезайте стебли.',lightCare:'Рассеянный свет.',longevity:'6–9 дней'},
 {slug:'french-blush-tulips',name:'Французские тюльпаны',botanicalName:'Tulipa double',category:'mono',price:125,badge:'Новинка',description:'Махровые тюльпаны нежного оттенка.',imageUrl:'',artVariant:'stem:tulip:pink',stemCount:'15 стеблей',waterCare:'Используйте прохладную воду.',lightCare:'Не ставьте у батареи.',longevity:'5–7 дней'},
 {slug:'white-ranunculus-cloud',name:'Облако ранункулюсов',botanicalName:'Ranunculus asiaticus',category:'bouquets',price:175,badge:'Коллекция',description:'Светлые ранункулюсы и анемоны.',imageUrl:'',artVariant:'stem:ranunculus:ivory',stemCount:'13 стеблей',waterCare:'Меняйте воду ежедневно.',lightCare:'Рассеянный свет.',longevity:'5–7 дней'},
 {slug:'stem-rose-ohara',name:'Роза Охара поштучно',botanicalName:'Rosa O’Hara',category:'stems',price:18,badge:'Поштучно',description:'Одна садовая роза.',imageUrl:'',artVariant:'stem:rose:blush',stemCount:'1 стебель',waterCare:'Подрезайте под углом.',lightCare:'Рассеянный свет.',longevity:'5–7 дней'},
 {slug:'stem-peony-sarah',name:'Пион Сара Бернар',botanicalName:'Paeonia lactiflora',category:'stems',price:25,badge:'Поштучно',description:'Пышный пион.',imageUrl:'',artVariant:'stem:peony:pink',stemCount:'1 стебель',waterCare:'Удаляйте нижние листья.',lightCare:'Прохладное место.',longevity:'4–6 дней'},
 {slug:'stem-ranunculus-ivory',name:'Ранункулюс айвори',botanicalName:'Ranunculus asiaticus',category:'stems',price:15,badge:'Поштучно',description:'Светлый ранункулюс.',imageUrl:'',artVariant:'stem:ranunculus:ivory',stemCount:'1 стебель',waterCare:'Меняйте воду ежедневно.',lightCare:'Рассеянный свет.',longevity:'5–7 дней'},
 {slug:'stem-tulip-blush',name:'Тюльпан пудровый',botanicalName:'Tulipa double',category:'stems',price:9,badge:'Поштучно',description:'Махровый тюльпан.',imageUrl:'',artVariant:'stem:tulip:pink',stemCount:'1 стебель',waterCare:'Используйте прохладную воду.',lightCare:'Рассеянный свет.',longevity:'5–7 дней'},
 {slug:'stem-eucalyptus',name:'Эвкалипт',botanicalName:'Eucalyptus cinerea',category:'stems',price:12,badge:'Зелень',description:'Серебристая ветвь эвкалипта.',imageUrl:'',artVariant:'stem:eucalyptus:sage',stemCount:'1 ветвь',waterCare:'Подрезайте стебли.',lightCare:'Рассеянный свет.',longevity:'10–14 дней'},
 {slug:'bouquet-assembly-paper',name:'Молочная калька',botanicalName:'Бумага для упаковки',category:'accessories',price:8,badge:'Упаковка',description:'Матовая калька для букета.',imageUrl:'',artVariant:'ribbon',stemCount:'1 комплект',waterCare:'Хранить сухой.',lightCare:'Беречь от влаги.',longevity:'Долговечная'},
 {slug:'bouquet-assembly-kraft',name:'Натуральный крафт',botanicalName:'Крафтовая бумага',category:'accessories',price:6,badge:'Упаковка',description:'Плотная крафтовая упаковка.',imageUrl:'',artVariant:'ribbon',stemCount:'1 комплект',waterCare:'Хранить сухой.',lightCare:'Беречь от влаги.',longevity:'Долговечная'},
 {slug:'studio-bow-ivory',name:'Шёлковая лента айвори',botanicalName:'Шёлк',category:'accessories',price:10,badge:'Декор',description:'Шёлковая лента.',imageUrl:'',artVariant:'ribbon',stemCount:'1 лента',waterCare:'Сухой уход.',lightCare:'Беречь от влаги.',longevity:'Долговечная'},
 {slug:'studio-card-botanical',name:'Ботаническая открытка',botanicalName:'Хлопковая бумага',category:'accessories',price:7,badge:'Открытка',description:'Ботаническая открытка.',imageUrl:'',artVariant:'card',stemCount:'1 открытка',waterCare:'Хранить сухой.',lightCare:'Беречь от влаги.',longevity:'Долговечная'},
 {slug:'bud-vase-rosa',name:'Ваза Rosa',botanicalName:'Керамика',category:'vases',price:45,badge:'Интерьер',description:'Небольшая керамическая ваза.',imageUrl:'',artVariant:'vase',stemCount:'1 предмет',waterCare:'Мыть вручную.',lightCare:'Подходит для интерьера.',longevity:'Долговечная'},
];
const guides=[
 {slug:'fresh-cut-flowers',title:'Как сохранить свежесть букета',subtitle:'Вода, срез и подходящее место.',readTime:'4 минуты',iconName:'flower',tipsJson:JSON.stringify(['Подрежьте стебли чистым острым ножом.','Меняйте воду ежедневно и мойте вазу.','Держите цветы вдали от прямого солнца и отопления.'])},
 {slug:'pet-safe-botany',title:'Цветы и домашние питомцы',subtitle:'Осторожность при выборе растений.',readTime:'3 минуты',iconName:'leaf',tipsJson:JSON.stringify(['Проверяйте каждый вид растения в составе.','Не оставляйте цветы и воду вазы в доступе питомцев.','При подозрении на контакт с токсичным растением обратитесь к ветеринару.'])},
 {slug:'seasonal-flowers',title:'Сезонность цветов',subtitle:'Почему коллекция меняется в течение года.',readTime:'3 минуты',iconName:'sun',tipsJson:JSON.stringify(['Сезонные сорта чаще бывают свежее.','Оттенок и степень раскрытия бутонов могут отличаться.','Точную замену согласовываем перед сборкой.'])},
];
let seeded:Promise<void>|null=null;
export async function ensureSeeded(){
 seeded??=(async()=>{
  const present=await db.select({id:products.id}).from(products).limit(1);
  if(!present.length)await db.insert(products).values(productSeed);
  const guidesPresent=await db.select({id:careGuides.id}).from(careGuides).limit(1);
  if(!guidesPresent.length)await db.insert(careGuides).values(guides);
  const promos=await db.select({id:promoCodes.id}).from(promoCodes).limit(1);
  if(!promos.length)await db.insert(promoCodes).values([{code:'WELCOME10',discountType:'percent',discountValue:10,description:'Скидка 10% на первый заказ.',isActive:true}]);
 })().catch(e=>{seeded=null;throw e});
 return seeded;
}
