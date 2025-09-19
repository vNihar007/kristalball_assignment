import { Router } from "express";
import * as ctrl from "./controller";
import { requireAuth, cmdrOrAdmin } from "@/middleware/auth";

const r = Router();

r.use(requireAuth);              // all base ops require auth
r.get("/", ctrl.list);           // list/search
r.get("/:id", ctrl.getOne);      // details
r.post("/", cmdrOrAdmin, ctrl.create);   // create: Commander/Admin
r.put("/:id", cmdrOrAdmin, ctrl.update); // update: Commander/Admin
r.delete("/:id", cmdrOrAdmin, ctrl.remove); // delete: Commander/Admin

export default r;
