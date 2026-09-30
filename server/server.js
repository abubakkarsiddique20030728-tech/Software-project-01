import 'dotenv/config'
import bcrypt from 'bcryptjs'
import cors from 'cors'
import express from 'express'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'

const app = express()
const port = process.env.PORT || 4000
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sprout-market'
const jwtSecret = process.env.JWT_SECRET || 'sprout-development-secret'

app.use(cors({ origin: [/^http:\/\/localhost:\d+$/, process.env.CLIENT_URL || 'http://localhost:5173'] }))
app.use(express.json())

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  unit: { type: String, required: true },
  image: { type: String, required: true },
  color: String,
})

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  email: { type: String },
  items: { type: Array, required: true },
  total: { type: Number, required: true },
  deliverySlot: String,
  location: String,
  paymentMethod: { type: String, enum: ['bkash', 'nagad', 'rocket', 'sslcommerz'], required: true },
  status: { type: String, default: 'Preparing' },
  createdAt: { type: Date, default: Date.now },
})

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
}, { timestamps: true })

const Product = mongoose.model('Product', productSchema)
const Order = mongoose.model('Order', orderSchema)
const User = mongoose.model('User', userSchema)

const seedProducts = [
  { name: 'Fresh vegetables', category: 'Fresh produce', price:5, unit: '1 kg basket', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85', color: 'green' },
  { name: 'Sunflower cooking oil', category: 'Cooking essentials', price: 8.25, unit: '1 litre', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=700&q=85', color: 'yellow' },
  { name: 'Masala potato chips', category: 'Snacks', price: 3.5, unit: '150 g pack', image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=700&q=85', color: 'red' },
  { name: 'Pure desi ghee', category: 'Cooking essentials', price: 12.75, unit: '500 g jar', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=700&q=85', color: 'cream' },
  { name: 'Fine iodized salt', category: 'Pantry staples', price: 2.2, unit: '1 kg pack', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85', color: 'cream' },
  { name: 'Long-grain rice', category: 'Pantry staples', price: 10.5, unit: '5 kg sack', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85', color: 'cream' },
  { name: 'Red onions', category: 'Fresh produce', price: 2.8, unit: '1 kg bag', image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=700&q=85', color: 'red' },
  { name: 'Yellow lentils', category: 'Pantry staples', price: 5.75, unit: '1 kg bag', image: 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=700&q=85', color: 'yellow' },
  { name: 'All-purpose flour', category: 'Pantry staples', price: 4.25, unit: '2 kg bag', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85', color: 'cream' },
  { name: 'Granulated sugar', category: 'Pantry staples', price: 4.8, unit: '1 kg pack', image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=700&q=85', color: 'cream' },
  { name: 'Chili spice blend', category: 'Cooking essentials', price: 3.95, unit: '100 g jar', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=700&q=85', color: 'red' },
  { name: 'Classic salted crackers', category: 'Snacks', price: 3.25, unit: '250 g pack', image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=700&q=85', color: 'yellow' },
]

function requireAuth(request, response, next) {
  const token = request.headers.authorization?.replace('Bearer ', '')
  try {
    request.userId = jwt.verify(token, jwtSecret).userId
    next()
  } catch {
    response.status(401).json({ error: 'A valid sign-in is required.' })
  }
}

app.get('/api/health', (_request, response) => response.json({ ok: true, database: mongoose.connection.readyState === 1 }))
app.post('/api/auth/register', async (request, response) => {
  const { name, email, password } = request.body
  if (!name?.trim() || !email?.trim() || !password || password.length < 8) return response.status(400).json({ error: 'Name, email, and a password of at least 8 characters are required.' })
  if (mongoose.connection.readyState !== 1) return response.status(503).json({ error: 'MongoDB is required to create an account.' })
  const normalizedEmail = email.trim().toLowerCase()
  if (await User.exists({ email: normalizedEmail })) return response.status(409).json({ error: 'An account with this email already exists.' })
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12) })
  const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '7d' })
  response.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } })
})
app.post('/api/auth/login', async (request, response) => {
  const { email, password } = request.body
  if (!email?.trim() || !password) return response.status(400).json({ error: 'Email and password are required.' })
  if (mongoose.connection.readyState !== 1) return response.status(503).json({ error: 'MongoDB is required to sign in.' })
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password')
  if (!user || !await bcrypt.compare(password, user.password)) return response.status(401).json({ error: 'Email or password is incorrect.' })
  const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '7d' })
  response.json({ token, user: { id: user.id, name: user.name, email: user.email } })
})
app.get('/api/products', async (_request, response) => {
  if (mongoose.connection.readyState !== 1) return response.json(seedProducts)
  const products = await Product.find().sort({ createdAt: 1 })
  response.json(products.length ? products : seedProducts)
})
app.post('/api/orders', async (request, response) => {
  const { email, items, total, deliverySlot, location, paymentMethod } = request.body
  if (!Array.isArray(items) || !items.length || typeof total !== 'number') return response.status(400).json({ error: 'A cart with items and a total is required.' })
  if (!['bkash', 'nagad', 'rocket', 'sslcommerz'].includes(paymentMethod)) return response.status(400).json({ error: 'Choose a valid payment method.' })
  if (mongoose.connection.readyState !== 1) return response.status(503).json({ error: 'MongoDB is required to save orders.' })
  const token = request.headers.authorization?.replace('Bearer ', '')
  let userId
  try { userId = jwt.verify(token, jwtSecret).userId } catch { return response.status(401).json({ error: 'Sign in before placing an order.' }) }
  const order = await Order.create({ userId, email, items, total, deliverySlot, location, paymentMethod })
  response.status(201).json({ id: order.id, message: 'Order received.' })
})
app.get('/api/orders/me', requireAuth, async (request, response) => {
  if (mongoose.connection.readyState !== 1) return response.status(503).json({ error: 'MongoDB is required to load order history.' })
  const orders = await Order.find({ userId: request.userId }).sort({ createdAt: -1 }).lean()
  response.json(orders)
})

async function start() {
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 })
    await Product.bulkWrite(seedProducts.map((product) => ({ updateOne: { filter: { name: product.name }, update: { $set: product }, upsert: true } })))
    console.log(`MongoDB connected. API listening on http://localhost:${port}`)
  } catch (error) {
    console.warn(`MongoDB is unavailable. API will serve seed products only. ${error.message}`)
  }
  app.listen(port, () => console.log(`Sprout API listening on http://localhost:${port}`))
}

start()
