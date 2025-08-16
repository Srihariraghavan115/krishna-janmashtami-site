import mongoose from 'mongoose';
export async function connectDB() {
  const url = process.env.MONGO_URL;
  if (!url) throw new Error('MONGO_URL missing in .env');
  await mongoose.connect(url, { autoIndex: true });
  return mongoose;
}
const MenuSchema = new mongoose.Schema({
  name: String, category: { type: String, enum: ['Snacks','Sweets'] }, pricePaise: Number, unit: String, image: String
});
const OrderSchema = new mongoose.Schema({
  orderId: String,
  customer: { name: String, email: String, phone: String },
  items: [{ menuId: mongoose.Schema.Types.ObjectId, name: String, pricePaise: Number, qty: Number }],
  amountPaise: Number,
  paymentMethod: { type: String, enum: ['UPI_QR','COD'] },
  paymentStatus: { type: String, enum: ['pending','paid','cod'], default: 'pending' },
  status: { type: String, enum: ['placed','preparing','ready','completed','cancelled'], default: 'placed' }
}, { timestamps: true });
export const Menu = mongoose.model('Menu', MenuSchema);
export const Order = mongoose.model('Order', OrderSchema);
