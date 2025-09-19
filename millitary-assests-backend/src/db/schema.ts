import {
    pgTable, uuid, text, timestamp, integer, jsonb, pgEnum, varchar, uniqueIndex, index, type AnyPgColumn
  } from 'drizzle-orm/pg-core';
  import { relations } from 'drizzle-orm';
  
  // Enums
  export const txKind = pgEnum('tx_kind', [
    'OPENING','PURCHASE','TRANSFER_OUT','TRANSFER_IN','ASSIGN','RETURN','EXPEND','ADJUST'
  ]);
  export const txStatus = pgEnum('tx_status', ['IN_TRANSIT','DELIVERED']);
  export const assignmentStatus = pgEnum('assignment_status', ['ASSIGNED','RETURNED','LOST','DAMAGED']);
  
  // Users & Roles (simple)
  export const users = pgTable('users', {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    baseId: uuid('base_id').references(() => bases.id, { onDelete: 'set null' }),
    rolesCsv: text('roles_csv').notNull(), // comma separated role codes
    isActive: integer('is_active').notNull().default(1),
    createdAt: timestamp('created_at').defaultNow()
  }, (t) => ({
    rolesIdx: index('users_roles_idx').on(t.rolesCsv),
  }));
  
  
  export const bases = pgTable(
    "bases",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      name: varchar("name", { length: 255 }).notNull(),        // e.g., "Alpha"
      location: varchar("location", { length: 255 }).notNull(),// e.g., "Sector A"
      createdAt: timestamp("created_at").defaultNow(),
    },
    (t) => ({
      // enforce unique base names
      nameUniqueIdx: uniqueIndex("bases_name_uq").on(t.name),
    })
  );
  
  export const equipment = pgTable('equipment', {
    id: uuid('id').primaryKey().defaultRandom(),
    code: varchar('code', { length: 64 }).notNull().unique(),
    name: text('name').notNull(),
    equipmentType: varchar('equipment_type', { length: 32 }).notNull(), // weapon|vehicle|ammo
    isConsumable: integer('is_consumable').notNull().default(0),
    serialTracked: integer('serial_tracked').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow()
  }, (t) => ({
    typeIdx: index('equipment_type_idx').on(t.equipmentType),
    nameIdx: index('equipment_name_idx').on(t.name),
  }));
  
  
  export const personnel = pgTable('personnel', {
    id: uuid('id').primaryKey().defaultRandom(),
    serviceNo: varchar('service_no', { length: 64 }).notNull().unique(),
    name: text('name').notNull(),
    rank: text('rank'),
    baseId: uuid('base_id').notNull().references(() => bases.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow()
  }, (t) => ({
    baseIdx: index('personnel_base_idx').on(t.baseId),
    nameIdx: index('personnel_name_idx').on(t.name),
  }));
  
  
  export const transactions = pgTable('transactions', {
    id: uuid('id').primaryKey().defaultRandom(),
    ts: timestamp('ts', { withTimezone: false }).notNull().defaultNow(),
    actorUserId: uuid('actor_user_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
    baseId: uuid('base_id').notNull().references(() => bases.id, { onDelete: 'restrict' }),
    equipmentId: uuid('equipment_id').notNull().references(() => equipment.id, { onDelete: 'restrict' }),
    kind: txKind('kind').notNull(),
    qty: integer('qty').notNull(), // we validate >0 in service; optional CHECK below
    relatedTxId: uuid('related_tx_id').references(((): AnyPgColumn => transactions.id), { onDelete: 'set null' }),
    status: txStatus('status'),
    meta: jsonb('meta'),
    createdAt: timestamp('created_at').defaultNow()
  }, (t) => ({
    // Stock queries & history
    baseEquipIdx: index('tx_base_equipment_idx').on(t.baseId, t.equipmentId),
    kindTsIdx: index('tx_kind_ts_idx').on(t.kind, t.ts),
    actorIdx: index('tx_actor_idx').on(t.actorUserId),
    relatedIdx: index('tx_related_idx').on(t.relatedTxId),
    // Optional CHECKs (Drizzle emits as CONSTRAINT; comment out if your PG build lacks checks)
    // qtyCheck: check('tx_qty_positive', sql`${t.qty} > 0`),
  }));
  
  
  export const purchases = pgTable('purchases', {
    txId: uuid('tx_id').primaryKey().references(() => transactions.id, { onDelete: 'cascade' }),
    supplier: text('supplier'),
    documentNo: text('document_no')
  });
  
  
  export const transfers = pgTable('transfers', {
    txId: uuid('tx_id').primaryKey().references(() => transactions.id, { onDelete: 'cascade' }),
    fromBaseId: uuid('from_base_id').notNull().references(() => bases.id, { onDelete: 'restrict' }),
    toBaseId: uuid('to_base_id').notNull().references(() => bases.id, { onDelete: 'restrict' })
  }, (t) => ({
    fromIdx: index('transfers_from_idx').on(t.fromBaseId),
    toIdx: index('transfers_to_idx').on(t.toBaseId),
  }));
  
  
  export const assignments = pgTable('assignments', {
    id: uuid('id').primaryKey().defaultRandom(),
    personnelId: uuid('personnel_id').notNull().references(() => personnel.id, { onDelete: 'cascade' }),
    equipmentId: uuid('equipment_id').notNull().references(() => equipment.id, { onDelete: 'restrict' }),
    qty: integer('qty').notNull(),
    assignedAt: timestamp('assigned_at').notNull(),
    returnedAt: timestamp('returned_at'),
    status: assignmentStatus('status').notNull().default('ASSIGNED'),
    assignTxId: uuid('assign_tx_id').notNull().unique().references(() => transactions.id, { onDelete: 'restrict' }),
    returnTxId: uuid('return_tx_id').unique().references(() => transactions.id, { onDelete: 'set null' })
  }, (t) => ({
    persIdx: index('assign_personnel_idx').on(t.personnelId),
    equipIdx: index('assign_equipment_idx').on(t.equipmentId),
  }));
  
  
  export const expenditures = pgTable('expenditures', {
    txId: uuid('tx_id').primaryKey().references(() => transactions.id, { onDelete: 'cascade' }),
    personnelId: uuid('personnel_id').references(() => personnel.id, { onDelete: 'set null' }),
    note: text('note')
  });
  
  
  // (Optional) relations() blocks if you want typed joins later
  