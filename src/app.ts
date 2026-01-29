import express from 'express';
import connectDB from './config/mongodb.ts';
import appRouter from './config/router.ts';
import dotenv from 'dotenv';
const app = express();
dotenv.config();


const port:String = process.env.APP_PORT || "3000";
const appName:String = process.env.APP_NAME || "DC MOVIES API";

connectDB();
app.use(express.json());
app.use('/api',appRouter);
app.listen(port, () => {
  return console.log(`${appName} is running at http://localhost:${port}`);
});  

