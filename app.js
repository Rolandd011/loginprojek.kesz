import express from "express";
import cors from "cors";
import * as db from "./db.js";
import bcrypt from "bcrypt";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

// --- Felhasználók listázása (debug/teszt) ---
app.get("/users", (req, res) => {
  const users = db.getAllUsers();
  res.json(users);
});

// --- Regisztráció ---
app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email és jelszó kötelező" });

  const existing = db.getUserByEmail(email);
  if (existing) return res.status(409).json({ message: "Email már létezik" });

  const hash = await bcrypt.hash(password, 10);
  const saved = db.saveUser(email, hash);
  const user = db.getUserById(saved.lastInsertRowid);

  res.status(201).json({ message: "Sikeres regisztráció", user });
});

// --- Bejelentkezés ---
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email és jelszó kötelező" });

  const user = db.getUserByEmail(email);
  if (!user) return res.status(401).json({ message: "Hibás belépési adatok" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: "Hibás belépési adatok" });

  res.json({
    message: "Sikeres bejelentkezés",
    user: { id: user.id, email: user.email },
  });
});


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });
  
// --- Szerver indítás ---
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});