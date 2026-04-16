import "dotenv/config";
import express from "express";
import cors from "cors";
import paymentRoutes from "./routes/payment.js";
import database from './config/database.js'

const app = express();
database()
const FRONTEND_URL = process.env.FRONTEND_URL;
const allowedOrigins = [
  FRONTEND_URL,
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:4173", // Vite preview port
  "http://127.0.0.1:5173"
].filter(Boolean);

app.use(express.json());
app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true
}));

app.use("/api/payment", paymentRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`server connected successfully on port ${PORT}`);
});
