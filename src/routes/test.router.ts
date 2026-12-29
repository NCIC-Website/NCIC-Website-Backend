import express from "express";
import { testServer } from "../controllers/test.controller";

const testRouter = express.Router();

testRouter.get("/", testServer);

export default testRouter;
