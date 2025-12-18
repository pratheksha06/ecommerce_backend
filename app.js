
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");


const PORT = 5000;
const MONGO_URL = "mongodb://localhost:27017/ecart"; 
const SECRET = "mysecretkey123"; 


app.use(cors());
app.use(express.json());


async function connection() {
    try {
        console.log("Connecting to MongoDB at:", MONGO_URL); 
        await mongoose.connect(MONGO_URL);
        console.log("Database connected successfully ");
    } catch (err) {
        console.log("DB connection error :", err);
    }
}



// Product schema
const productSchema = new mongoose.Schema({
    title: { type: String, required: true },
    price: { type: Number, required: true },
    img: { type: String, required: true }
});
const Product = mongoose.model("products", productSchema);

// User schema
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});
const User = mongoose.model("users", userSchema);


app.post("/signup", async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const existing = await User.findOne({ $or: [{ username }, { email }] });
        if (existing) return res.status(400).json({ msg: "Username or email already exists" });

        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({ username, email, password: hash });
        res.json({ msg: "Signup successful", user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.post("/signin", async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user) return res.status(400).json({ msg: "User not found" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ msg: "Wrong password" });

        const token = jwt.sign({ username: user.username }, SECRET, { expiresIn: "1h" });
        res.json({ msg: "Login successful", token });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get products
app.get("/products", async (req, res) => {
    try {
        const products = await Product.find();
        res.json({ products });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add product
app.post("/submitproducts", async (req, res) => {
    try {
        const { title, price, img } = req.body;
        const product = await Product.create({ title, price, img });
        res.json({ msg: "Product added", product });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
app.get('/products',async ()=>{
    try{
        let products=await finalproducts.find()
        res.json({
            msg:error.message
        })
    }catch(error){
        res.json({
            msg:error.message
        })
    }
})
app.delete('/deleteproduct',async(res,req)=>{
    try{
    const{title}=req.body
    let pro=await finalproducts.findByIdAndDelete({title})
    res.json({
        msg:"product is deleted"
    })
    }catch(error){
        res.json({
            msg:error.message
        })

    }
})
app.put('/update',async(req,res)=>{
    try{
    const{id,title,price}=req.body
    await finalproducts.findByIdAndUpdate(id,{title,price})
    res.json({
        msg:"Product is updated"
    })


    }
    catch(error){
        res.json({
            msg:error.message
        })
    }
})
app.get('/dummy',(req,res)=>{
    const age=req.query.age
    const location=req.query.location
    const name=req.query.name
    res.send('my name is ${name} and age is ${age} and i live in ${location}')
})
app.get('/product/:id',async(req,res )=>{
    id=req.params.id
    let product=await Product.findById(id)
    res.json (
        {
            product  
        }
    )
})


app.listen(PORT, async () => {
    await connection();
    console.log(`Server running on port ${PORT}`);

    
    const count = await Product.countDocuments();
    if (count === 0) {
        await Product.create({
            title: "Premium Bag",
            price: 2000,
            img: "https://res.cloudinary.com/dhdepk5ib/image/upload/v1757696461/samples/ecommerce/leather-bag-gray.jpg"
        });
        console.log("Sample product added");
    }
});