const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./database');

const port = 3000;
const app = express();

// vue app töötab pordil 5173, credentials: true et cookie saaks kaasa tulla
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

const secret = "wad_hw4_secret_key";
const maxAge = 60 * 60; // 1 tund

const generateJWT = (id) => {
    return jwt.sign({ id }, secret, { expiresIn: maxAge });
};

// kontrollib kas cookie-s on kehtiv jwt, muidu ei lase edasi
const checkAuth = (req, res, next) => {
    const token = req.cookies.jwt;
    if (!token) {
        return res.status(401).json({ error: "Not authenticated" });
    }
    jwt.verify(token, secret, (err) => {
        if (err) {
            return res.status(401).json({ error: "Not authenticated" });
        }
        next();
    });
};

// AUTH

// router guard küsib siit kas kasutaja on sisse logitud
app.get('/auth/authenticate', (req, res) => {
    const token = req.cookies.jwt;
    if (!token) {
        return res.json({ authenticated: false });
    }
    jwt.verify(token, secret, (err) => {
        if (err) {
            res.json({ authenticated: false });
        } else {
            res.json({ authenticated: true });
        }
    });
});

app.post('/auth/signup', async (req, res) => {
    try {
        const { email, password } = req.body;

        // kas selline kasutaja on juba olemas
        const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (user.rows.length > 0) {
            return res.status(400).json({ error: "User already exists" });
        }

        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = await pool.query(
            "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *",
            [email, hashedPassword]
        );

        const token = generateJWT(newUser.rows[0].id);
        res.status(201)
            .cookie('jwt', token, { maxAge: maxAge * 1000, httpOnly: true })
            .json({ user_id: newUser.rows[0].id });
    } catch (err) {
        console.error(err.message);
        res.status(400).json({ error: err.message });
    }
});

app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (user.rows.length === 0) {
            return res.status(401).json({ error: "User is not registered" });
        }

        const validPassword = await bcrypt.compare(password, user.rows[0].password);
        if (!validPassword) {
            return res.status(401).json({ error: "Incorrect password" });
        }

        const token = generateJWT(user.rows[0].id);
        res.status(200)
            .cookie('jwt', token, { maxAge: maxAge * 1000, httpOnly: true })
            .json({ user_id: user.rows[0].id });
    } catch (err) {
        console.error(err.message);
        res.status(400).json({ error: err.message });
    }
});

app.get('/auth/logout', (req, res) => {
    res.status(200).clearCookie('jwt').json({ message: "Logged out" });
});

// POSTS

// kõik postitused
app.get('/posts', checkAuth, async (req, res) => {
    try {
        const posts = await pool.query("SELECT * FROM posts ORDER BY date DESC");
        res.json(posts.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

// üks postitus id järgi
app.get('/posts/:id', checkAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const post = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);
        if (post.rows.length === 0) {
            return res.status(404).json({ error: "Post not found" });
        }
        res.json(post.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

// uus postitus, date pannakse andmebaasis ise (DEFAULT CURRENT_TIMESTAMP)
app.post('/posts', checkAuth, async (req, res) => {
    try {
        const { body } = req.body;
        const newPost = await pool.query(
            "INSERT INTO posts (body) VALUES ($1) RETURNING *",
            [body]
        );
        res.status(201).json(newPost.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

// postituse muutmine
app.put('/posts/:id', checkAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { body } = req.body;
        const updatedPost = await pool.query(
            "UPDATE posts SET body = $1 WHERE id = $2 RETURNING *",
            [body, id]
        );
        res.json(updatedPost.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

// ühe postituse kustutamine
app.delete('/posts/:id', checkAuth, async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query("DELETE FROM posts WHERE id = $1", [id]);
        res.json({ message: "Post deleted" });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

// kõigi postituste kustutamine (delete all nupp)
app.delete('/posts', checkAuth, async (req, res) => {
    try {
        await pool.query("DELETE FROM posts");
        res.json({ message: "All posts deleted" });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log("Server is listening to port " + port);
});
