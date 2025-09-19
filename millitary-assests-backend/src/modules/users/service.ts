import { db } from '../../db/client';
import { users } from '../../db/schema';


export const getAllUsers = async () => {
return db.select().from(users);
};


export const createUser = async (data: any) => {
return db.insert(users).values(data).returning();
};