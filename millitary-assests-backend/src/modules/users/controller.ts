import type { Request, Response, NextFunction } from 'express';
import * as userService from './service';


export const getAllUsers = async (_req: Request, res: Response, next: NextFunction) => {
try {
const users = await userService.getAllUsers();
res.status(200).json({ success: true, data: users });
} catch (error) {
next(error);
}
};


export const createUser = async (req: Request, res: Response, next: NextFunction) => {
try {
const user = await userService.createUser(req.body);
res.status(201).json({ success: true, data: user });
} catch (error) {
next(error);
}
};