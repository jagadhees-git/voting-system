const { addVoteBlock, getBlockchain } = require('./blockchain');


const express = require('express');

const sqlite3 = require('sqlite3').verbose();

const cors = require('cors');

const path = require('path');

const app = express();

// const db = new sqlite3.Database('./voting.db');

const db = new sqlite3.Database(

    path.join(__dirname, 'voting.db'),

    (err) => {

        if (err) {

            console.error("❌ DB connection error:", err.message);

        } else {

            console.log("✅ DB connected at:", path.join(__dirname, 'voting.db'));

        }

    }

);

// Middleware

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// Serve static files from the frontend folder

app.use(express.static(path.join(__dirname, '../frontend')));

// --- DATABASE INITIALIZATION ---

db.serialize(() => {

    // 1. Users Table
    db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullname TEXT,
    email TEXT UNIQUE,
    password TEXT,
    confirmPassword TEXT,
    rollno TEXT UNIQUE,
    Department TEXT,
      
    contact TEXT,
    
    
    status TEXT DEFAULT 'pending', 

    role TEXT DEFAULT 'voter',              -- admin / voter
    voterStatus TEXT DEFAULT 'pending',     -- pending / approved
    hasVoted INTEGER DEFAULT 0              -- 0 = not voted, 1 = voted
)`);



    // 2. Candidates Table

    db.run(`CREATE TABLE IF NOT EXISTS candidates (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    name TEXT UNIQUE,

    party TEXT,

    votes INTEGER DEFAULT 0

)`);

    //3.approver Table

    db.run(`CREATE TABLE IF NOT EXISTS approver (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    name TEXT UNIQUE,

     email TEXT UNIQUE,

     password TEXT,

    rollno TEXT UNIQUE

    

)`);



    // 3. Create Default Admin User

    // Use INSERT OR IGNORE so it only creates the admin if it doesn't exist

    const adminEmail = 'jack18@gmail.com';

    const adminPass = '012345';

    db.run(`INSERT OR IGNORE INTO users (fullname, email, password, role, status) 

        VALUES (?, ?, ?, ?, ?)`,

        ['System Admin', adminEmail, adminPass, 'admin', 'approved']);

});

// --- API ROUTES ---

// 1. USER REGISTRATION

app.post('/api/register', (req, res) => {
debugger
    const { fullname, email, password,confirmPassword, rollno, Department, contact} = req.body;



    const sql = `INSERT INTO users (fullname, email, password,confirmPassword, rollno, Department, contact) 

             VALUES (?, ?, ?, ?, ?, ?,?)`;



    const params = [fullname, email, password, confirmPassword, rollno, Department, contact];



    db.run(sql, params, function (err) {

        if (err) {

            console.error("Registration Error:", err.message);

            return res.status(400).json({

                success: false,

                message: "Email Id OR Unique Id already exists."

            });

        }

        res.json({ success: true, message: "Registration successful!" });

    });

});

app.post('/api/login', (req, res) => {
    const { username, password, role } = req.body;

    // Strict Admin check (optional)
    if (role === 'admin') {
        if (username !== 'jack18@gmail.com' || password !== '012345') {
            return res.status(401).json({
                success: false,
                message: "Invalid Admin Credentials."
            });
        }
    }



    const sql = `
      SELECT id, fullname, email, role, status, hasVoted
      FROM users
      WHERE email = ? AND password = ? AND role = ?
    `;

    db.get(sql, [username, password, role], (err, row) => {
        if (err) {
            console.error("Login DB Error:", err.message);
            return res.status(500).json({
                success: false,
                message: "Server error"
            });
        }

        // ❌ User not found
        if (!row) {
            return res.status(401).json({
                success: false,
                message: "Invalid email, password, or role."
            });
        }

        // ❌ Not approved by admin
        if (row.status !== 'approved') {
            return res.status(403).json({
                success: false,
                message: "Your account is not approved yet."
            });
        }

        // ❌ ALREADY VOTED (MAIN REQUIREMENT)
        // if (row.hasVoted === 1) {
        //     return res.status(403).json({
        //         success: false,
        //         message: "You have already voted. One voter can vote only once."
        //     });
        // }
        if (row.role === 'voter' && row.hasVoted === 1) {
            return res.status(403).json({
                success: false,
                message: "You have already voted. One voter can vote only once."
            });
        }


        // ✅ LOGIN ALLOWED
        res.json({
            success: true,
            message: "Login successful",
            user: {
                id: row.id,
                name: row.fullname,
                role: row.role
            }
        });
    })
});





// 3. CANDIDATE MANAGEMENT

app.post('/api/candidates', (req, res) => {

    const { name, party } = req.body;

    db.run(`INSERT INTO candidates (name, party) VALUES (?, ?)`, [name, party], function (err) {

        if (err) return res.status(400).json({ success: false, message: "Candidate already exists." });

        res.json({ success: true, message: "Candidate added!" });

    });

});

app.get('/api/candidates', (req, res) => {

    db.all(`SELECT * FROM candidates`, [], (err, rows) => {

        res.json(rows || []);

    });

});

// 4. VOTING LOGIC

// app.post('/api/vote', (req, res) => {

// const { candidateName } = req.body;

// db.run(`UPDATE candidates SET votes = votes + 1 WHERE name = ?`, [candidateName], function(err) {

//     if (err) return res.status(500).json({ success: false, message: "Voting failed." });

//     res.json({ success: true, message: "Vote cast successfully!" });

// });

// });
// ================= VOTING API =================
app.post('/api/vote', (req, res) => {
    const { candidateName, userId } = req.body;

    // 1️⃣ Validate voter
    db.get(
        `SELECT status, hasVoted FROM users WHERE id = ?`,
        [userId],
        (err, row) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Server error"
                });
            }

            if (!row) {
                return res.status(401).json({
                    success: false,
                    message: "User session invalid. Please login again."
                });
            }

            if (row.status !== 'approved') {
                return res.status(403).json({
                    success: false,
                    message: "Your account is not approved."
                });
            }

            if (row.hasVoted === 1) {
                return res.status(403).json({
                    success: false,
                    message: "You have already voted. One voter can vote only once."
                });
            }

            // 2️⃣ Update candidate vote count
            db.run(
                `UPDATE candidates SET votes = votes + 1 WHERE name = ?`,
                [candidateName],
                (err) => {

                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: "Voting failed."
                        });
                    }

                    // 3️⃣ Mark user as voted
                    db.run(
                        `UPDATE users SET hasVoted = 1 WHERE id = ?`,
                        [userId],
                        (err) => {

                            if (err) {
                                return res.status(500).json({
                                    success: false,
                                    message: "Vote recorded, but status update failed."
                                });
                            }

                            // 4️⃣ BLOCKCHAIN INTEGRATION (NEW)
                            const block = addVoteBlock(userId, candidateName);
                            console.log("🧱 Vote added to blockchain:", block);

                            // 5️⃣ Final response (ONLY ONCE)
                            return res.json({
                                success: true,
                                message: "Vote cast successfully!"
                            });
                        }
                    );
                }
            );
        }
    );
});


// 5. DASHBOARD STATS

app.get('/api/admin/stats', (req, res) => {

    db.get(`SELECT COUNT(*) as voters FROM users WHERE role = 'voter'`, (err, row1) => {

        db.get(`SELECT COUNT(*) as candidates FROM candidates`, (err, row2) => {

            db.get(`SELECT COUNT(*) as voted FROM users WHERE role = 'voter' AND hasVoted=1`, (err, row3) => {


                res.json({

                    totalVoters: row1 ? row1.voters : 0,

                    totalCandidates: row2 ? row2.candidates : 0,
                    votedCandidates: row3 ? row3.voted : 0


                });
                console.log(res);
            });

        });

    });

});

// Start Server

const PORT = 3000;
// 🔹 BLOCKCHAIN API (READ-ONLY)
app.get('/api/blockchain', (req, res) => {
    res.json(getBlockchain());
});


app.listen(PORT, () => {

    console.log(`\n✅ Server is running on http://localhost:${PORT}`);

    console.log(`👉 Login:    http://localhost:${PORT}/login.html`);

    console.log(`👉 Register: http://localhost:${PORT}/register.html\n`);

});

// Get all pending users for the dashboard table

app.get('/api/admin/pending-users', (req, res) => {

    db.all(`SELECT id, fullname, rollno FROM users WHERE status = 'pending' AND role = 'voter'`, [], (err, rows) => {

        if (err) return res.status(500).json({ error: err.message });

        res.json(rows);

    });

});

// Update user status (Approve or Reject)

app.post('/api/admin/update-user-status', (req, res) => {

    const { userId, status } = req.body; // status will be 'approved' or 'rejected'

    db.run(`UPDATE users SET status = ? WHERE id = ?`, [status, userId], function (err) {

        if (err) return res.status(500).json({ success: false, message: err.message });

        res.json({ success: true, message: `User ${status} successfully!` });

    });

});

// DELETE Candidate

app.delete('/api/candidates/:id', (req, res) => {

    const candidateId = req.params.id;

    db.run(`DELETE FROM candidates WHERE id = ?`, [candidateId], function (err) {

        if (err) return res.status(500).json({ success: false, message: "Delete failed." });

        res.json({ success: true, message: "Candidate removed successfully!" });

    });

});