require('dotenv').config();

const express = require('express');
const Razorpay = require('razorpay');
const path = require('path');
const { validateWebhookSignature } = require('razorpay/dist/utils/razorpay-utils');
const cors = require('cors');


const app = express();
const PORT = process.env.PORT || 3030


// Middleware
app.use(cors());
app.set("view engine", "ejs");
app.use(express.json());
app.use(express.static("public"));




// Razorpay instance
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_API_KEY,
    key_secret: process.env.RAZORPAY_SECRET_KEY
})

// Router
app.get('/', (req, res) => {
    res.render('index', { key: process.env.RAZORPAY_API_KEY });
});

// create order routes
app.post('/create-order', async(req, res) => {
    const amount = Number(req.body.amount);
    // console.log(amount, typeof(amount));
    try {
        const options = {
            amount: amount * 100,
            currency: "INR",
            receipt: "receipt_"+ Date.now()
        }

        const order = await razorpay.orders.create(options);
        res.json(order);
    } catch (error) {
        console.log(error);
        res.status(500).send({ error: error.message });
    }
});

app.post('/verify-payment', async(req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        const secret = process.env.RAZORPAY_SECRET_KEY;
        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const isValidSignature = validateWebhookSignature(body, razorpay_signature, secret);

        if(isValidSignature){
            res.status(200).json({ status: "ok"});
            console.log("Payment verification successful");
        }else{
            res.status(200).json({ status: "verification_failed"});
            console.log("Payment verification Failed");
        }
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

app.get('/payment-success', (req,res) => {
    res.sendFile(path.join(__dirname, 'views/success.ejs'))
});




app.listen(PORT, () => {
    console.log(`server was running on http://localhost:${PORT}`);
})