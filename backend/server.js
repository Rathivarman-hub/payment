import "dotenv/config";
import express from "express";
import cors from "cors";
import paymentRoutes from "./routes/payment.js";
import database from './config/database.js'

const app = express();
database()
app.use(express.json());
app.use(cors());
app.use("/api/payment", paymentRoutes);

const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`server connected successfully on port ${PORT}`);
});
