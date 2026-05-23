import { config } from 'dotenv';
config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { eq } from 'drizzle-orm';

import * as schema from '../lib/db/schema';

const sql = postgres(process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL!, {
  prepare: false,
  max: 3,
});
const db = drizzle(sql, { schema });
const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

async function main() {
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 200 });
  const karim = list?.users.find((u) => u.email?.includes('karim-hassan'));
  if (!karim) {
    console.log('❌ Karim non trouvé');
    await sql.end();
    return;
  }

  console.log('👤 Karim auth.user.id =', karim.id);
  console.log('   email_confirmed_at  =', karim.email_confirmed_at);

  const [role] = await db
    .select()
    .from(schema.userRoles)
    .where(eq(schema.userRoles.userId, karim.id));
  console.log('\n🎭 user_roles :', role ?? 'AUCUN');

  await sql.end();
}

main().catch((e) => {
  console.error(e);
  sql.end().finally(() => process.exit(1));
});
