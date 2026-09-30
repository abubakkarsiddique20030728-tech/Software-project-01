import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Check, ChevronDown, Clock3, Heart, HelpCircle, LockKeyhole, LogIn, MapPin, Menu, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, Sparkles, Star, Tag, Truck, UserRound, WalletCards, X } from 'lucide-react'
import './App.css'

const fallbackProducts = [
  { _id: '1', name: 'Fresh vegetables', category: 'Fresh produce', price: 5, unit: '1 kg basket', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=85', color: 'green' },
  { _id: '2', name: 'Sunflower cooking oil', category: 'Cooking essentials', price: 8.25, unit: '1 litre', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=700&q=85', color: 'yellow' },
  { _id: '3', name: 'Masala potato chips', category: 'Snacks', price: 3.5, unit: '150 g pack', image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=700&q=85', color: 'red' },
  { _id: '4', name: 'Pure desi ghee', category: 'Cooking essentials', price: 12.75, unit: '500 g jar', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=700&q=85', color: 'cream' },
  { _id: '5', name: 'Fine iodized salt', category: 'Pantry staples', price: 2.2, unit: '1 kg pack', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85', color: 'cream' },
  { _id: '6', name: 'Long-grain rice', category: 'Pantry staples', price: 10.5, unit: '5 kg sack', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&q=85', color: 'cream' },
  { _id: '7', name: 'Red onions', category: 'Fresh produce', price: 2.8, unit: '1 kg bag', image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=700&q=85', color: 'red' },
  { _id: '8', name: 'Yellow lentils', category: 'Pantry staples', price: 5.75, unit: '1 kg bag', image: 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=700&q=85', color: 'yellow' },
  { _id: '9', name: 'All-purpose flour', category: 'Pantry staples', price: 4.25, unit: '2 kg bag', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85', color: 'cream' },
  { _id: '10', name: 'Granulated sugar', category: 'Pantry staples', price: 4.8, unit: '1 kg pack', image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=700&q=85', color: 'cream' },
  { _id: '11', name: 'Chili spice blend', category: 'Cooking essentials', price: 3.95, unit: '100 g jar', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=700&q=85', color: 'red' },
  { _id: '12', name: 'Classic salted crackers', category: 'Snacks', price: 3.25, unit: '250 g pack', image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=700&q=85', color: 'yellow' },
]
const categories = ['All items', 'Fresh produce', 'Cooking essentials', 'Snacks', 'Popular', 'Pantry staples']
// FIX: Local development calls the Express API on port 4000. Set VITE_API_URL for production.
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
const paymentMethods = [
  { id: 'bkash', name: 'bKash', note: 'Pay with your bKash account' },
  { id: 'nagad', name: 'Nagad', note: 'Pay with your Nagad account' },
  { id: 'rocket', name: 'Rocket', note: 'Pay with your Rocket account' },
  { id: 'sslcommerz', name: 'SSLCommerz', note: 'Cards, mobile banking & more' },
]

function App() {
  const [products, setProducts] = useState(fallbackProducts)
  const [activeCategory, setActiveCategory] = useState('All items')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [orderSent, setOrderSent] = useState(false)
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('ghran-bangla-user') || 'null'))
  const [showAuth, setShowAuth] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [authError, setAuthError] = useState('')
  const [favorites, setFavorites] = useState([])
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [location, setLocation] = useState('Dhaka')
  const [showLocation, setShowLocation] = useState(false)
  const [deliverySlot, setDeliverySlot] = useState('Today, 6:00 - 8:00 PM')
  const [coupon, setCoupon] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [orders, setOrders] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('bkash')
  const [orderEmail, setOrderEmail] = useState('')

  useEffect(() => {
    setOrderEmail(user?.email || '')
  }, [user])

  function handleLogout() {
    localStorage.removeItem('ghran-bangla-user')
    localStorage.removeItem('ghran-bangla-token')
    setUser(null)
    setOrders([])
    setShowProfile(false)
    setMenuOpen(false)
  }

  useEffect(() => {
    // FIX: Use the configured local/deployed API instead of a hard-coded website URL.
    fetch(`${apiUrl}/products`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => setProducts(data))
      .catch((error) => console.error('Unable to load products:', error))
  }, [])

  useEffect(() => {
    if (!showProfile || !user) return
    // FIX: Keep order-history requests on the same configured API.
    fetch(`${apiUrl}/orders/me`, { headers: { Authorization: `Bearer ${localStorage.getItem('ghran-bangla-token')}` } })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => setOrders(data))
      .catch(() => setOrders([]))
  }, [showProfile, user])

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = activeCategory === 'All items' || product.category === activeCategory
    const matchesQuery = product.name.toLowerCase().includes(query.toLowerCase())
    return matchesCategory && matchesQuery
  }), [activeCategory, products, query])
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryFee = cartTotal >= 50 ? 0 : 2.5
  const discount = couponApplied ? Math.min(cartTotal * 0.1, 10) : 0
  const grandTotal = Math.max(0, cartTotal + deliveryFee - discount)
  function addToCart(product) {
    setCart((current) => { const existing = current.find((item) => item._id === product._id); if (existing) return current.map((item) => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item); return [...current, { ...product, quantity: 1 }] })
  }
  function changeQuantity(id, amount) { setCart((current) => current.map((item) => item._id === id ? { ...item, quantity: item.quantity + amount } : item).filter((item) => item.quantity > 0)) }
  function toggleFavorite(id) { setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]) }
  // FIX: Send new orders to the configured API.
  async function placeOrder(event) { event.preventDefault(); if (!user) { setShowCart(false); setAuthMode('login'); setShowAuth(true); return } try { const response = await fetch(`${apiUrl}/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('ghran-bangla-token')}` }, body: JSON.stringify({ email: user.email || orderEmail, items: cart, total: grandTotal, deliverySlot, location, paymentMethod }) }); if (!response.ok) throw new Error('Unable to place order.') } catch { return }; setCart([]); setOrderSent(true) }
  async function submitAuth(event) {
    event.preventDefault()
    setAuthError('')
    try {
      const form = new FormData(event.currentTarget)
      const body = { email: form.get('email'), password: form.get('password') }
      if (authMode === 'register') body.name = form.get('name')
      // FIX: Send sign-in and registration requests to the configured API.
      const response = await fetch(`${apiUrl}/auth/${authMode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Authentication failed.')
      localStorage.setItem('ghran-bangla-user', JSON.stringify(data.user))
      localStorage.setItem('ghran-bangla-token', data.token)
      setUser(data.user)
      setShowAuth(false)
    } catch (error) {
      setAuthError(error.message)
    }
  }

  return (
    <main>
      <div className="announcement"><Truck size={15} /> Everyday groceries for every kitchen <span>•</span> Fresh vegetables, pantry staples and snacks</div>
      <header className="nav"><a className="brand" href="/"><span className="brand-mark">+<span>+</span></span><span>Ghran Bangla<span className="brand-dot">.</span></span></a><nav><a href="#shop">Shop</a><a href="#offers">Offers</a><a href="#how-it-works">How it works</a><a href="#about">Our story</a></nav><div className="nav-actions"><button className="location-button" onClick={() => setShowLocation(true)}><MapPin size={16} /> {location}<ChevronDown size={14} /></button><button className="icon-button" aria-label="Search" onClick={() => document.querySelector('.search-box input')?.focus()}><Search size={20} /></button>{user ? <button className="account-button" onClick={() => { localStorage.removeItem('ghran-bangla-user'); localStorage.removeItem('ghran-bangla-token'); setUser(null) }}><UserRound size={17} /> {user.name.split(' ')[0]}</button> : <button className="account-button" onClick={() => { setAuthMode('login'); setShowAuth(true) }}><LogIn size={17} /> Sign in</button>}<button className="cart-button" onClick={() => setShowCart(true)}><ShoppingBag size={18} /> Bag <b>{cartCount}</b></button><button className="menu-button" aria-label="Open menu" onClick={() => setMenuOpen((current) => !current)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button></div>{menuOpen && <div className="mobile-menu"><a href="#shop" onClick={() => setMenuOpen(false)}>Shop groceries</a><a href="#offers" onClick={() => setMenuOpen(false)}><Tag size={16} /> Offers and daily deals</a><a href="#how-it-works" onClick={() => setMenuOpen(false)}><Truck size={16} /> How delivery works</a><button onClick={() => { setMenuOpen(false); setShowLocation(true) }}><MapPin size={16} /> Deliver to {location}</button><button onClick={() => { setMenuOpen(false); setShowCart(true) }}><ShoppingBag size={16} /> Shopping bag ({cartCount})</button><button onClick={() => { setMenuOpen(false); setShowHelp(true) }}><HelpCircle size={16} /> Help and support</button>{user ? <button onClick={() => { localStorage.removeItem('ghran-bangla-user'); localStorage.removeItem('ghran-bangla-token'); setUser(null); setMenuOpen(false) }}><UserRound size={16} /> Sign out</button> : <button onClick={() => { setMenuOpen(false); setAuthMode('login'); setShowAuth(true) }}><LogIn size={16} /> Sign in or create account</button>}</div>}</header>
      <section className="hero"><div className="hero-copy"><p className="eyebrow"><Sparkles size={16} /> EVERYDAY GROCERY ESSENTIALS</p><h1>Your kitchen's<br /><em>good stuff.</em></h1><p className="hero-text">Fresh vegetables, cooking essentials and favorite snacks delivered to your door. Everything your kitchen needs, in one simple shop.</p><a className="primary-button" href="#shop">Shop groceries <ArrowRight size={18} /></a><div className="hero-note"><div className="avatar-stack"><span>J</span><span>M</span><span>A</span></div><span>Trusted by 12,000+ happy homes</span></div></div><div className="hero-photo"><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=90" alt="Beautiful fresh vegetables and groceries in a market display" /><div className="photo-tag">kitchen ready <span>✦</span></div></div></section>
      <section className="service-strip" id="offers"><div><Clock3 size={22} /><span><strong>Fast delivery</strong><small>Today or schedule ahead</small></span></div><div><Tag size={22} /><span><strong>Fresh deals daily</strong><small>Save on kitchen staples</small></span></div><div><Star size={22} /><span><strong>Quality checked</strong><small>Good food, guaranteed</small></span></div><div><Truck size={22} /><span><strong>Free over $50</strong><small>Easy doorstep delivery</small></span></div></section>
      <section className="trust-row" id="how-it-works"><div><span className="trust-icon">01</span><strong>Choose your good stuff</strong><small>From local favorites to pantry staples.</small></div><div><span className="trust-icon">02</span><strong>We pack it with care</strong><small>Freshness checked, plastic kept low.</small></div><div><span className="trust-icon">03</span><strong>At your door, right on time</strong><small>Easy delivery windows that fit your day.</small></div></section>
      <section className="shop-section" id="shop"><div className="section-heading"><div><p className="eyebrow">THE GOOD STUFF</p><h2>Stock up on <em>goodness.</em></h2></div><div className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search groceries" /></div></div><div className="category-row">{categories.map((category) => <button key={category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)}>{category}</button>)}<button className="filter-button"><SlidersHorizontal size={14} /> Filters</button></div><div className="deal-banner"><div><p className="eyebrow"><Tag size={14} /> DEAL OF THE DAY</p><strong>Save 10% on your kitchen basics</strong><small>Use code GOOD10 at checkout</small></div><button onClick={() => { setCoupon('GOOD10'); setCouponApplied(true); document.querySelector('.product-grid')?.scrollIntoView({ behavior: 'smooth' }) }}>Shop the deal <ArrowRight size={16} /></button></div><div className="product-grid">{visibleProducts.map((product) => <article className="product-card" key={product._id}><span className="product-badge">{product.category === 'Snacks' ? 'Popular' : 'Fresh pick'}</span><button className={`heart ${favorites.includes(product._id) ? 'saved' : ''}`} aria-label={`Save ${product.name}`} onClick={() => toggleFavorite(product._id)}><Heart size={18} fill={favorites.includes(product._id) ? 'currentColor' : 'none'} /></button><button className={`product-image ${product.color}`} onClick={() => setSelectedProduct(product)}><img src={product.image} alt={product.name} /></button><div className="product-info"><p className="product-category">{product.category}</p><h3>{product.name}</h3><div className="product-bottom"><span><strong>${product.price.toFixed(2)}</strong> / {product.unit}</span><button className="add-button" onClick={() => addToCart(product)}><Plus size={17} /> Add to cart</button></div></div></article>)}</div></section>
      <footer id="about"><div className="footer-brand"><a className="brand" href="/"><span className="brand-mark">+<span>+</span></span><span>Ghran Bangla<span className="brand-dot">.</span></span></a><p>Small choices. Better days.<br />Groceries for the way you live.</p></div><div><strong>Come say hi</strong><a href="mailto:hello@ghranbangla.com">hello@ghranbangla.com</a><a href="#about">Instagram</a></div><div><strong>Need a hand?</strong><a href="#about">Delivery & returns</a><a href="#about">Contact us</a></div><span className="copyright">© 2025 Ghran Bangla</span></footer>
      {showCart && <aside className="cart-drawer"><div className="drawer-header"><div><p className="eyebrow">YOUR ORDER</p><h2>Your bag <span>({cartCount})</span></h2></div><button className="close-button" aria-label="Close cart" onClick={() => setShowCart(false)}><X /></button></div>{orderSent ? <div className="order-success"><span><Check /></span><h3>You're all set.</h3><p>Your order is on its way to becoming a very good day.</p><button className="secondary-button" onClick={() => { setOrderSent(false); setShowCart(false) }}>Continue shopping</button></div> : cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={32} /><h3>Your bag is waiting.</h3><p>Add a few good things to get started.</p></div> : <><div className="cart-items">{cart.map((item) => <div className="cart-item" key={item._id}><img src={item.image} alt="" /><div><strong>{item.name}</strong><small>${item.price.toFixed(2)} / {item.unit}</small><div className="quantity"><button aria-label="Decrease quantity" onClick={() => changeQuantity(item._id, -1)}><Minus size={13} /></button><span>{item.quantity}</span><button aria-label="Increase quantity" onClick={() => changeQuantity(item._id, 1)}><Plus size={13} /></button></div></div></div>)}</div><label className="delivery-select"><span><Truck size={15} /> Delivery slot</span><select value={deliverySlot} onChange={(event) => setDeliverySlot(event.target.value)}><option>Today, 6:00 - 8:00 PM</option><option>Tomorrow, 9:00 - 11:00 AM</option><option>Tomorrow, 6:00 - 8:00 PM</option></select></label><div className="coupon-row"><input value={coupon} onChange={(event) => { setCoupon(event.target.value); setCouponApplied(false) }} placeholder="Promo code" aria-label="Promo code" /><button type="button" onClick={() => setCouponApplied(coupon.trim().toUpperCase() === 'GOOD10')}>Apply</button></div>{couponApplied && <p className="coupon-success">GOOD10 applied: 10% off</p>}<fieldset className="payment-methods"><legend><WalletCards size={15} /> Payment method</legend>{paymentMethods.map((method) => <label className={`payment-option ${paymentMethod === method.id ? 'selected' : ''}`} key={method.id}><input type="radio" name="paymentMethod" value={method.id} checked={paymentMethod === method.id} onChange={() => setPaymentMethod(method.id)} /><span className={`payment-logo ${method.id}`}>{method.name === 'SSLCommerz' ? 'SSLC' : method.name}</span><span><strong>{method.name}</strong><small>{method.note}</small></span><Check size={16} className="payment-check" /></label>)}</fieldset><div className="cart-total"><span>Subtotal</span><strong>${cartTotal.toFixed(2)}</strong></div><div className="cart-summary"><span>Delivery <b>{deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}</b></span>{discount > 0 && <span>Discount <b>-${discount.toFixed(2)}</b></span>}<span className="grand-total">Total <b>${grandTotal.toFixed(2)}</b></span></div><form onSubmit={placeOrder}><input required type="email" value={orderEmail} onChange={(event) => setOrderEmail(event.target.value)} placeholder="Email for order updates" aria-label="Email for order updates" readOnly={Boolean(user)} /><button className="primary-button" type="submit">{user ? `Pay with ${paymentMethods.find((method) => method.id === paymentMethod)?.name}` : 'Sign in to order'} <ArrowRight size={18} /></button></form></>}</aside>}
      {showAuth && <div className="auth-backdrop"><aside className="auth-panel"><button className="close-button auth-close" aria-label="Close sign in" onClick={() => setShowAuth(false)}><X /></button><div className="auth-icon"><LockKeyhole size={20} /></div><p className="eyebrow">WELCOME TO GHRAN BANGLA</p><h2>{authMode === 'login' ? 'Welcome back.' : 'Join the good stuff.'}</h2><p className="auth-intro">{authMode === 'login' ? 'Sign in to keep your favorites close.' : 'Create an account for a faster, happier shop.'}</p><form onSubmit={submitAuth}>{authMode === 'register' && <label>Full name<input name="name" required placeholder="Your name" /></label>}<label>Email address<input name="email" required type="email" placeholder="you@example.com" /></label><label>Password<input name="password" required type="password" minLength="8" placeholder="At least 8 characters" /></label><p className="auth-error" role="alert">{authError}</p><button className="primary-button auth-submit" type="submit">{authMode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={18} /></button></form><button className="auth-switch" onClick={() => { setAuthError(''); setAuthMode(authMode === 'login' ? 'register' : 'login') }}>{authMode === 'login' ? 'New to Ghran Bangla? Create an account' : 'Already have an account? Sign in'}</button></aside></div>}
      {selectedProduct && <div className="auth-backdrop"><aside className="product-modal"><button className="close-button" aria-label="Close product" onClick={() => setSelectedProduct(null)}><X /></button><img src={selectedProduct.image} alt={selectedProduct.name} /><div><p className="product-category">{selectedProduct.category}</p><h2>{selectedProduct.name}</h2><p className="modal-description">Carefully selected for your everyday kitchen. Fresh, useful, and ready to add to your next delivery.</p><strong className="modal-price">${selectedProduct.price.toFixed(2)} <small>/ {selectedProduct.unit}</small></strong><button className="primary-button" onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); setShowCart(true) }}>Add to bag <Plus size={18} /></button></div></aside></div>}
      {showLocation && <div className="auth-backdrop"><aside className="location-modal"><button className="close-button" aria-label="Close locations" onClick={() => setShowLocation(false)}><X /></button><p className="eyebrow"><MapPin size={14} /> DELIVERY LOCATION</p><h2>Where should we deliver?</h2><p>Choose your city to see the best delivery windows.</p>{['Dhaka', 'Chattogram', 'Jashore'].map((city) => <button key={city} className={`city-option ${location === city ? 'selected' : ''}`} onClick={() => { setLocation(city); setShowLocation(false) }}><span>{city}</span>{location === city && <Check size={17} />}</button>)}</aside></div>}
      <button className="help-button" onClick={() => setShowHelp((current) => !current)}><HelpCircle size={19} /> Help</button>{showHelp && <div className="help-popover"><strong>Need a hand?</strong><p>Chat with our grocery team about delivery, returns, or an order.</p><a href="mailto:hello@ghranbangla.com">hello@ghranbangla.com</a></div>}
      <button className="profile-fab" aria-label="Open profile" onClick={() => user ? setShowProfile(true) : (setAuthMode('login'), setShowAuth(true))}><UserRound size={17} /> {user ? 'Profile' : 'Sign in'}</button>
      {showProfile && user && <div className="auth-backdrop"><aside className="profile-panel"><button className="close-button auth-close" aria-label="Close profile" onClick={() => setShowProfile(false)}><X /></button><div className="profile-avatar"><UserRound size={25} /></div><p className="eyebrow">YOUR ACCOUNT</p><h2>{user.name}</h2><p className="profile-email">{user.email}</p><div className="profile-stat"><span>Delivery location</span><strong><MapPin size={14} /> {location}</strong></div><div className="profile-stat"><span>Saved favorites</span><strong><Heart size={14} /> {favorites.length} items</strong></div><div className="profile-orders"><div className="profile-orders-title"><strong>Order history</strong><span>{orders.length} orders</span></div>{orders.length === 0 ? <p className="profile-empty">Your completed orders will appear here.</p> : orders.map((order) => <div className="profile-order" key={order._id}><div><strong>Order #{order._id.slice(-6).toUpperCase()}</strong><small>{new Date(order.createdAt).toLocaleDateString()} · {order.location || 'Dhaka'}</small></div><div><strong>${order.total.toFixed(2)}</strong><small className="order-status">{order.status}</small></div></div>)}</div><button className="secondary-button" onClick={handleLogout}>Sign out</button></aside></div>}
    </main>
  )
}

export default App
