const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./database');

const port = process.env.PORT || 3000;
const app = express();

// Vue (Vite) töötab aadressil http://localhost:5173
// credentials: true – et brauser saaks JWT küpsise (cookie) kaasa saata
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());     // loeb JSON-i request body
app.use(cookieParser());     // loeb küpsised (siin hoiame JWT-d)

// ===================== JWT =====================

const secret = "wad_hw4_salajane_voti_8f3k2l";   // võti, millega JWT allkirjastatakse
const maxAge = 60 * 60;                           // token kehtib 1 tund (sekundites)

// Loob JWT, mille sisse pannakse kasutaja id
const generateJWT = (id) => {
    return jwt.sign({ id }, secret, { expiresIn: maxAge });
};

// Paneb JWT httpOnly küpsisesse (JavaScript ei saa seda brauseris lugeda)
const setTokenCookie = (res, token) => {
    res.cookie('jwt', token, { maxAge: maxAge * 1000, httpOnly: true });
};

// Middleware: laseb päringu edasi ainult siis, kui küpsises on kehtiv JWT.
// Seda kasutavad kõik postituste endpointid.
const requireAuth = (req, res, next) => {
    const token = req.cookies.jwt;
    if (!token) {
        return res.status(401).json({ error: "Not authenticated" });
    }
    jwt.verify(token, secret, (err, decoded) => {
        if (err) {
            return res.status(401).json({ error: "Invalid or expired token" });
        }
        req.userId = decoded.id;
        next();
    });
};

// ===================== AUTH =====================

// Kontrollib, kas kasutaja on sisse logitud (Vue router guard küsib seda)
app.get('/auth/authenticate', (req, res) => {
    const token = req.cookies.jwt;
    if (!token) {
        return res.json({ authenticated: false });
    }
    jwt.verify(token, secret, (err) => {
        res.json({ authenticated: !err });
    });
});

// Registreerimine
app.post('/auth/signup', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        // 1. kontrollib, kas selline kasutaja on juba olemas
        const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ error: "User with this email already exists" });
        }

        // 2. räsi parool ja lisab kasutaja andmebaasi
        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = await pool.query(
            "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id",
            [email, hashedPassword]
        );

        // 3. loob JWT ja saadab selle kliendile
        const token = generateJWT(newUser.rows[0].id);
        setTokenCookie(res, token);
        res.status(201).json({ user_id: newUser.rows[0].id });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Server error" });
    }
});

// Sisselogimine
app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. leiab kasutaja emaili järgi
        const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (user.rows.length === 0) {
            return res.status(401).json({ error: "User is not registered" });
        }

        // 2. võrdleb parooli räsiga andmebaasis
        const validPassword = await bcrypt.compare(password, user.rows[0].password);
        if (!validPassword) {
            return res.status(401).json({ error: "Incorrect password" });
        }

        // 3. loob JWT ja saadab see kliendile
        const token = generateJWT(user.rows[0].id);
        setTokenCookie(res, token);
        res.status(200).json({ user_id: user.rows[0].id });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Server error" });
    }
});

// Väljalogimine – kustutab JWT küpsise
app.get('/auth/logout', (req, res) => {
    res.clearCookie('jwt').status(200).json({ message: "Logged out" });
});

// ===================== POSTS =====================

app.get('/posts', requireAuth, async (req, res) => {
    try {
        const posts = await pool.query(
            "SELECT id, body, date FROM posts ORDER BY date DESC, id DESC"
        );
        res.json(posts.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Could not load posts" });
    }
});

app.get('/posts/:id', requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ error: "Invalid post id" });
    }

    try {
        const post = await pool.query(
            "SELECT id, body, date FROM posts WHERE id = $1",
            [id]
        );
        if (post.rows.length === 0) {
            return res.status(404).json({ error: "Post not found" });
        }
        res.json(post.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Could not load post" });
    }
});

app.delete('/posts', requireAuth, async (req, res) => {
    try {
        const result = await pool.query("DELETE FROM posts");
        res.json({ deleted: result.rowCount });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Could not delete posts" });
    }
});

app.listen(port, () => {
    console.log("Server is listening to port " + port);
});