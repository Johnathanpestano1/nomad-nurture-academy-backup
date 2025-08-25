
import { CharacterVariant } from './types';

export const characterVariants: CharacterVariant[] = [
  {
    id: 'teddy',
    name: 'Fuzzy Teddy',
    ageRange: '2-4',
    localePhrases: {
      en: ['Let\'s explore!', 'Great job!', 'What do you see?'],
      es: ['¡Vamos a explorar!', '¡Buen trabajo!', '¿Qué ves?'],
      th: ['มาสำรวจกันเถอะ!', 'เก่งมาก!', 'เห็นอะไรบ้าง?'],
      fr: ['Explorons!', 'Bon travail!', 'Que vois-tu?']
    }
  },
  {
    id: 'buddy',
    name: 'Buddy (Bordoodle Puppy)',
    ageRange: '5-7',
    localePhrases: {
      en: ['Woof! Let\'s learn!', 'You\'re amazing!', 'Tell me more!'],
      es: ['¡Guau! ¡Aprendamos!', '¡Eres increíble!', '¡Cuéntame más!'],
      th: ['โฮ่ง! มาเรียนรู้กัน!', 'เธอเจ๋งมาก!', 'บอกฉันอีก!'],
      fr: ['Ouaf! Apprenons!', 'Tu es formidable!', 'Dis-moi plus!']
    }
  },
  {
    id: 'owl',
    name: 'Weave Owl',
    ageRange: '8-10',
    localePhrases: {
      en: ['Hoot! Let\'s discover!', 'Excellent thinking!', 'What\'s your hypothesis?'],
      es: ['¡Uhú! ¡Descubramos!', '¡Excelente pensamiento!', '¿Cuál es tu hipótesis?'],
      th: ['ฮู! มาค้นพบกัน!', 'คิดได้เยี่ยมมาก!', 'สมมุติฐานของเธอคืออะไร?'],
      fr: ['Hou! Découvrons!', 'Excellente réflexion!', 'Quelle est ton hypothèse?']
    }
  },
  {
    id: 'stitch',
    name: 'Stitch Artist',
    ageRange: '11-12',
    localePhrases: {
      en: ['Create something amazing!', 'Your creativity shines!', 'How can we innovate?'],
      es: ['¡Crea algo increíble!', '¡Tu creatividad brilla!', '¿Cómo podemos innovar?'],
      th: ['สร้างสิ่งที่น่าทึ่ง!', 'ความคิดสร้างสรรค์ของเธอเจิดจ้า!', 'เราจะสร้างสรรค์ได้อย่างไร?'],
      fr: ['Crée quelque chose d\'incroyable!', 'Ta créativité brille!', 'Comment peut-on innover?']
    }
  }
];

export function getCharacterForAge(age: number, locale: string = 'en'): CharacterVariant {
  let character: CharacterVariant;
  
  if (age >= 2 && age <= 4) {
    character = characterVariants.find(c => c.id === 'teddy')!;
  } else if (age >= 5 && age <= 7) {
    character = characterVariants.find(c => c.id === 'buddy')!;
  } else if (age >= 8 && age <= 10) {
    character = characterVariants.find(c => c.id === 'owl')!;
  } else {
    character = characterVariants.find(c => c.id === 'stitch')!;
  }
  
  return character;
}
