import 'dotenv/config';
import { db } from '@/db/client';
import { bases, users, equipment, personnel, transactions, purchases, transfers } from '@/db/schema';
import bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';

// Helper to safely extract the first row's id or throw a descriptive error
async function selectIdOrThrow<T extends { id: unknown }>(
  query: Promise<T[]>,
  notFoundMessage: string
): Promise<T['id']> {
  const rows = await query;
  const id = rows[0]?.id;
  if (id === undefined || id === null) {
    throw new Error(notFoundMessage);
  }
  return id as T['id'];
}

// Helper to fetch a user's ID by email, throwing if not found
function userIdByEmail(email: string) {
  return selectIdOrThrow(
    db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1),
    `User not found for email: ${email}`
  );
}

async function up() {
  // bases
  const [alpha] = await db.insert(bases).values({ name: 'Alpha', location: 'Sector A' }).onConflictDoNothing().returning();
  const [bravo] = await db.insert(bases).values({ name: 'Bravo', location: 'Sector B' }).onConflictDoNothing().returning();

  const baseAlpha = alpha?.id ?? await selectIdOrThrow(
    db.select({ id: bases.id }).from(bases).where(eq(bases.name, 'Alpha')).limit(1),
    'Base Alpha not found'
  );
  const baseBravo = bravo?.id ?? await selectIdOrThrow(
    db.select({ id: bases.id }).from(bases).where(eq(bases.name, 'Bravo')).limit(1),
    'Base Bravo not found'
  );

  // users
  const pass = await bcrypt.hash('Admin#123', 10);
  const commanderPass = await bcrypt.hash('Commander#123', 10);
  const logistPass = await bcrypt.hash('Log#123', 10);

  await db.insert(users).values([
    { email: 'admin@demo.local',      passwordHash: pass,          rolesCsv: 'ADMIN',                      baseId: null,      isActive: 1 },
    { email: 'commander@alpha.local', passwordHash: commanderPass, rolesCsv: 'BASE_COMMANDER',             baseId: baseAlpha, isActive: 1 },
    { email: 'log@alpha.local',       passwordHash: logistPass,    rolesCsv: 'LOG_OFFICER,BASE_COMMANDER', baseId: baseAlpha, isActive: 1 },
  ]).onConflictDoNothing();

  // equipment (weapon, vehicle, consumable)
  const [m4] = await db.insert(equipment).values({ code: 'RIFLE-M4',  name: 'M4 Rifle',   equipmentType: 'weapon',  isConsumable: 0, serialTracked: 0 }).onConflictDoNothing().returning();
  const [truck] = await db.insert(equipment).values({ code: 'TRUCK-5T', name: '5T Truck', equipmentType: 'vehicle', isConsumable: 0, serialTracked: 0 }).onConflictDoNothing().returning();
  const [ammo] = await db.insert(equipment).values({ code: 'AMMO-556', name: '5.56mm Ammo', equipmentType: 'ammo',  isConsumable: 1, serialTracked: 0 }).onConflictDoNothing().returning();

  const m4Id    = m4?.id    ?? await selectIdOrThrow(
    db.select({ id: equipment.id }).from(equipment).where(eq(equipment.code, 'RIFLE-M4')).limit(1),
    'Equipment RIFLE-M4 not found'
  );
  const truckId = truck?.id ?? await selectIdOrThrow(
    db.select({ id: equipment.id }).from(equipment).where(eq(equipment.code, 'TRUCK-5T')).limit(1),
    'Equipment TRUCK-5T not found'
  );
  const ammoId  = ammo?.id  ?? await selectIdOrThrow(
    db.select({ id: equipment.id }).from(equipment).where(eq(equipment.code, 'AMMO-556')).limit(1),
    'Equipment AMMO-556 not found'
  );

  // personnel
  const [pvt] = await db.insert(personnel).values({ serviceNo: 'S-1001', name: 'Pvt. Ray', rank: 'PVT', baseId: baseAlpha }).onConflictDoNothing().returning();
  const pvtId = pvt?.id ?? await selectIdOrThrow(
    db.select({ id: personnel.id }).from(personnel).where(eq(personnel.serviceNo, 'S-1001')).limit(1),
    'Personnel S-1001 not found'
  );

  // timeline timestamps
  const t1 = new Date(); t1.setHours(t1.getHours() - 6); // purchase
  const t2 = new Date(); t2.setHours(t2.getHours() - 4); // transfer out
  const t3 = new Date(); t3.setHours(t3.getHours() - 3); // transfer in
  const t4 = new Date(); t4.setHours(t4.getHours() - 2); // assign
  const t5 = new Date(); t5.setHours(t5.getHours() - 1); // expend

  // purchase 100 ammo at Alpha
  const [purchaseTx] = await db.insert(transactions).values({
    ts: t1, actorUserId: await userIdByEmail('admin@demo.local'),
    baseId: baseAlpha, equipmentId: ammoId, kind: 'PURCHASE', qty: 100
  }).returning();
  if (!purchaseTx) throw new Error('Failed to create purchase transaction');
  await db.insert(purchases).values({ txId: purchaseTx.id, supplier: 'ACME', documentNo: 'INV-1' });

  // transfer 30 ammo Alpha -> Bravo
  const [outTx] = await db.insert(transactions).values({
    ts: t2, actorUserId: await userIdByEmail('log@alpha.local'),
    baseId: baseAlpha, equipmentId: ammoId, kind: 'TRANSFER_OUT', qty: 30, status: 'IN_TRANSIT', meta: { to_base_id: baseBravo }
  }).returning();
  if (!outTx) throw new Error('Failed to create transfer OUT transaction');
  await db.insert(transfers).values({ txId: outTx.id, fromBaseId: baseAlpha, toBaseId: baseBravo });

  const [inTx] = await db.insert(transactions).values({
    ts: t3, actorUserId: await userIdByEmail('admin@demo.local'),
    baseId: baseBravo, equipmentId: ammoId, kind: 'TRANSFER_IN', qty: 30, status: 'DELIVERED', relatedTxId: outTx.id, meta: { from_base_id: baseAlpha }
  }).returning();
  if (!inTx) throw new Error('Failed to create transfer IN transaction');
  await db.insert(transfers).values({ txId: inTx.id, fromBaseId: baseAlpha, toBaseId: baseBravo });

  // assign 2 rifles at Alpha to Pvt. Ray
  await db.insert(transactions).values({
    ts: t4, actorUserId: await userIdByEmail('log@alpha.local'),
    baseId: baseAlpha, equipmentId: m4Id, kind: 'ASSIGN', qty: 2
  }).returning();

  // expend 10 ammo at Alpha
  await db.insert(transactions).values({
    ts: t5, actorUserId: await userIdByEmail('log@alpha.local'),
    baseId: baseAlpha, equipmentId: ammoId, kind: 'EXPEND', qty: 10, meta: { note: 'range training' }
  }).returning();

  console.log('✅ Seed complete.');
}

up().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
