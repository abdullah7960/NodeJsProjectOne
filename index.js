const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs");

const app = express();
const PORT = 8000;

//Connection
mongoose
    .connect('mongodb://127.0.0.1:27017/youtube-app-1')
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log("Mongo Error", err));

//Schema
const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        require: true,
    },
    lastName: {
        type: String,
    },
    email: {
        type: String,
        require: true,
        unique: true,
    },

    jobTitle: {
        type: String,
    },
    gender: {
        type: String,
    },

}, {
    timestamps: true
});

const User = mongoose.model('user', userSchema);

//midlware
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
    console.log("Hello from middleware 1");
    req.myUserName = "Abdulah.dev";
    fs.appendFile('log.txt', `${Date.now()} : ${req.method} : ${req.path}`, (err, data) => {
        next();
    });
});


app.use((req, res, next) => {
    console.log("Hello from middleware 2", req.myUserName);
    next();
});

//Routes
app.get('/api/users', async (req, res) => {
    const allDbUsers = await User.find({});
    res.setHeader('X-MyName', 'Abdullah Abbasi');
    console.log(req.headers);
    return res.json(allDbUsers);
});
//for web 
app.get('/users', async (req, res) => {
    const allDbUsers = await User.find({});
    /*    
    <ul>
        <li> Abdullah Abbasi </li>
    </ul>
    
    */
    const html = `
   <ul>
        ${allDbUsers.map(user => `<li>${user.first_name} - ${user.email}</li>`).join("")}
   </ul>
   `;
    res.send(html);
})

app
    .route("/api/users/:id")
    .get(async (req, res) => {
        const user = await User.findById(req.params.id);

        if (!user) return res.status(404).json({ error: "user not found" });
        return res.json(user);
    })
    .patch(async (req, res) => {
        await User.findByIdAndUpdate(req.params.id, { firstName: "Changed" });

        return res.json({ status: "Success" });
    })
    .delete(async (req, res) => {
        await User.findByIdAndDelete(req.params.id);
        return res.json({ status: "pending" });
    });


app.post('/api/users', async (req, res) => {
    const body = req.body;
    console.log("body", body);
    if (!body || !body.first_name || !body.email || !body.gender || !body.gender || !body.last_name || !body.job_title) {
        return res.status(400).json({ msg: "All Fields are required" });
    }

    const result = await User.create({
        firstName: body.first_name,
        lastName: body.lastName,
        email: body.email,
        jobTitle: body.jobTitle,
        gender: body.gender
    });
    console.log("result", result);
    return res.status(201).json({ msg: "success" });


})

app.patch('/api/users/:id', (req, res) => {
    console.log('todo create new user');
    return res.json({ status: "pending" });
})


app.delete('/api/users/:id', (req, res) => {
    console.log('todo create new user');
    return res.json({ status: "pending" });
})

app.listen(PORT, () => console.log('Server Started'));