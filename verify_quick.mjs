
import { db } from './server/db.js';
import { curriculum_weeks } from './shared/schema.js';
import { sql } from 'drizzle-orm';

async function quickVerify() {
  console.log('🔍 Quick Database Verification...');
  
  // Get total weeks count
  const [totalCount] = await db.select({ count: sql`count(*)` }).from(curriculum_weeks);
  console.log(`📚 Total curriculum weeks in database: ${totalCount.count}`);
  
  // Get breakdown by age and subject
  const breakdown = await db
    .select({
      age: curriculum_weeks.age,
      subject: curriculum_weeks.subject,
      count: sql`count(*)`
    })
    .from(curriculum_weeks)
    .groupBy(curriculum_weeks.age, curriculum_weeks.subject)
    .orderBy(curriculum_weeks.age, curriculum_weeks.subject);
  
  console.log('\n📊 Breakdown by Age and Subject:');
  console.log('Age | Math | Reading | Science | SocialStudies | Arts');
  console.log('----+------+---------+---------+---------------+-----');
  
  const subjects = ['Math', 'Reading', 'Science', 'SocialStudies', 'Arts'];
  const ages = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  
  let totalComplete = 0;
  for (const age of ages) {
    let row = `${age.toString().padStart(3)} `;
    for (const subject of subjects) {
      const found = breakdown.find(b => b.age === age && b.subject === subject);
      const count = found ? found.count : 0;
      row += `| ${count.toString().padStart(4)} `;
      if (count === 52) totalComplete++;
    }
    console.log(row);
  }
  
  console.log(`\n🎯 Complete combinations (52 weeks): ${totalComplete}/55`);
  console.log(`✅ Success rate: ${Math.round((totalComplete / 55) * 100)}%`);
  
  if (totalCount.count === 2860 && totalComplete === 55) {
    console.log('\n🎉 MISSION ACCOMPLISHED! 100% curriculum completion achieved!');
  } else {
    console.log(`\n⚠️  Status: ${totalCount.count}/2860 weeks, ${totalComplete}/55 complete combinations`);
  }
}

quickVerify().catch(console.error);

