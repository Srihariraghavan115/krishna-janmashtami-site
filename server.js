import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import morgan from 'morgan';
import cors from 'cors';
import basicAuth from 'express-basic-auth';
import { v4 as uuidv4 } from 'uuid';
import Joi from 'joi';
import nodemailer from 'nodemailer';
import twilio from 'twilio';
import { connectDB, Menu, Order } from './db.js';

dotenv.config();
await connectDB();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

const BRAND = process.env.BRAND_NAME || 'Krishna Janmashtami Sweets and Snacks';
const SUBTITLE = process.env.SUBTITLE || 'Sri Krishna Janmashtami Bhakshanam';

let mailer = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  mailer = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}
let smsClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM) {
  smsClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

const upiId = process.env.UPI_ID || '9480454992@ybl';

app.get('/api/meta', (_req, res) => res.json({ brand: BRAND, subtitle: SUBTITLE, upiId }));

app.get('/api/menu', async (_req, res) => {
  const items = await Menu.find({}).sort({ category:1, name:1 }).lean();
  res.json(items);
});

const orderSchema = Joi.object({
  customer: Joi.object({ name: Joi.string().allow(''), email: Joi.string().email().allow(''), phone: Joi.string().allow('') }).required(),
  items: Joi.array().items(Joi.object({ id: Joi.string().required(), qty: Joi.number().integer().min(1).required() })).min(1).required(),
  paymentMethod: Joi.string().valid('UPI_QR','COD').required()
});

app.post('/api/order', async (req, res) => {
  const { value, error } = orderSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.message });

  const ids = value.items.map(i => i.id);
  const menu = await Menu.find({ _id: { $in: ids } }).lean();
  if (menu.length !== ids.length) return res.status(400).json({ error: 'Invalid menu item' });

  let amountPaise = 0;
  const cart = value.items.map(ci => {
    const m = menu.find(x => String(x._id) === ci.id);
    amountPaise += m.pricePaise * ci.qty;
    return { menuId: m._id, name: m.name, pricePaise: m.pricePaise, qty: ci.qty };
  });

  const orderId = uuidv4();
  const paymentStatus = value.paymentMethod === 'COD' ? 'cod' : 'pending';

  const order = await Order.create({
    orderId, customer: value.customer, items: cart, amountPaise, paymentMethod: value.paymentMethod, paymentStatus
  });

  res.json({ orderId, amountPaise, upiId, paymentMethod: value.paymentMethod });
});

app.get('/api/order/:orderId', async (req, res) => {
  const o = await Order.findOne({ orderId: req.params.orderId }).lean();
  if (!o) return res.status(404).json({ error: 'Not found' });
  res.json(o);
});

app.post('/api/order/:orderId/confirm-payment', async (req, res) => {
  const o = await Order.findOne({ orderId: req.params.orderId });
  if (!o) return res.status(404).json({ error: 'Not found' });
  if (o.paymentMethod !== 'UPI_QR') return res.status(400).json({ error: 'Not UPI order' });
  o.paymentStatus = 'paid';
  await o.save();
  res.json({ ok: true });
});

// SSE for live updates
app.get('/api/order/:orderId/stream', async (req, res) => {
  req.socket.setTimeout(0);
  res.writeHead(200, { 'Content-Type':'text/event-stream', 'Cache-Control':'no-cache', 'Connection':'keep-alive' });
  const { orderId } = req.params;
  const timer = setInterval(async () => {
    const o = await Order.findOne({ orderId });
    if (o) res.write(`data: ${JSON.stringify({ status: o.status, paymentStatus: o.paymentStatus })}\n\n`);
  }, 2000);
  req.on('close', () => clearInterval(timer));
});

// Admin
const adminAuth = basicAuth({ users: { [process.env.ADMIN_USER || 'admin']: process.env.ADMIN_PASS || 'changeme' }, challenge: true });
app.get('/api/admin/orders', adminAuth, async (_req, res) => {
  const orders = await Order.find({}).sort({ createdAt: -1 }).lean();
  res.json(orders);
});
app.post('/api/admin/order/:orderId/status', adminAuth, async (req, res) => {
  const { status } = req.body;
  const valid = ['placed','preparing','ready','completed','cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const o = await Order.findOne({ orderId: req.params.orderId });
  if (!o) return res.status(404).json({ error: 'Not found' });
  o.status = status; await o.save();
  if (status === 'ready') {
    const email = o.customer?.email, phone = o.customer?.phone;
    const itemsTxt = o.items.map(i => `${i.qty}× ${i.name}`).join(', ');
    if (mailer && email) {
      try {
        await mailer.sendMail({
          from: process.env.SMTP_FROM || 'no-reply@krishna.local',
          to: email,
          subject: `${BRAND}: Your order is ready 🎉`,
          text: `Hi ${o.customer?.name || ''}, your order ${o.orderId} is READY. Items: ${itemsTxt}.`
        });
      } catch (e) { console.error('Email failed', e); }
    }
    if (smsClient && process.env.TWILIO_FROM && phone) {
      try {
        await smsClient.messages.create({ from: process.env.TWILIO_FROM, to: phone, body: `${BRAND}: Order ${o.orderId} is READY.` });
      } catch (e) { console.error('SMS failed', e); }
    }
  }
  res.json({ ok: true });
});

// Static
app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('Listening on ' + port));
