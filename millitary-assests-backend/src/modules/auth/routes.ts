import { Router } from 'express';
import { postLogin, postSignup } from './controller';
const r = Router();
r.post('/signup', postSignup);
r.post('/login', postLogin);
export default r;
