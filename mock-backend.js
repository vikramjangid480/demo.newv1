const express = require('express')
const cors = require('cors')
const session = require('express-session')
const app = express()
const port = 8000

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5173', 
    'http://localhost:3000',
    'https://5173-idkhdug2ubsxh6uluk208-6532622b.e2b.dev',
    /https:\/\/\d+-.*\.e2b\.dev$/
  ],
  credentials: true
}))
app.use(express.json())
app.use(session({
  secret: 'boganto-blog-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}))

// Mock data
const mockBlogs = [
  {
    id: 1,
    title: "Getting Started with Modern JavaScript",
    slug: "getting-started-modern-javascript",
    excerpt: "Learn the fundamentals of modern JavaScript development including ES6+ features and best practices.",
    content: "JavaScript has evolved significantly over the years...",
    featured_image: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800",
    is_featured: true,
    view_count: 1250,
    created_at: "2024-01-15T10:00:00Z",
    category: { name: "Programming", slug: "programming" },
    tags: ["javascript", "programming", "web-development"]
  },
  {
    id: 2,
    title: "The Art of Effective Communication",
    slug: "art-effective-communication",
    excerpt: "Discover techniques for better communication in both personal and professional settings.",
    content: "Communication is the cornerstone of human interaction...",
    featured_image: "https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800",
    is_featured: false,
    view_count: 890,
    created_at: "2024-01-14T14:30:00Z",
    category: { name: "Self Help", slug: "self-help" },
    tags: ["communication", "skills", "personal-development"]
  },
  {
    id: 3,
    title: "Building Responsive Web Applications",
    slug: "building-responsive-web-applications",
    excerpt: "Learn how to create web applications that work seamlessly across all device sizes.",
    content: "Responsive design is essential in today's multi-device world...",
    featured_image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
    is_featured: true,
    view_count: 2100,
    created_at: "2024-01-13T09:15:00Z",
    category: { name: "Web Development", slug: "web-development" },
    tags: ["responsive", "css", "web-design"]
  },
  {
    id: 4,
    title: "Introduction to Machine Learning",
    slug: "introduction-machine-learning",
    excerpt: "A beginner's guide to understanding machine learning concepts and applications.",
    content: "Machine learning is transforming how we solve problems...",
    featured_image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800",
    is_featured: false,
    view_count: 1750,
    created_at: "2024-01-12T16:45:00Z",
    category: { name: "Technology", slug: "technology" },
    tags: ["machine-learning", "ai", "data-science"]
  },
  {
    id: 5,
    title: "Mastering Time Management",
    slug: "mastering-time-management",
    excerpt: "Proven strategies to boost productivity and achieve better work-life balance.",
    content: "Time management is crucial for success in any field...",
    featured_image: "https://images.unsplash.com/photo-1506784926709-22f1ec395907?w=800",
    is_featured: true,
    view_count: 1450,
    created_at: "2024-01-11T11:20:00Z",
    category: { name: "Productivity", slug: "productivity" },
    tags: ["time-management", "productivity", "efficiency"]
  }
]

const mockCategories = [
  { id: 1, name: "Programming", slug: "programming", count: 15 },
  { id: 2, name: "Web Development", slug: "web-development", count: 12 },
  { id: 3, name: "Self Help", slug: "self-help", count: 8 },
  { id: 4, name: "Technology", slug: "technology", count: 10 },
  { id: 5, name: "Productivity", slug: "productivity", count: 6 }
]

const mockBanners = [
  {
    id: 1,
    title: "Welcome to Boganto Blog",
    image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200",
    link: "/blog/getting-started-modern-javascript"
  },
  {
    id: 2,
    title: "Latest Technology Trends",
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=1200",
    link: "/blog/introduction-machine-learning"
  }
]

// Mock admin user
const adminUser = {
  id: 1,
  username: 'admin',
  password: 'admin123', // In real app, this would be hashed
  name: 'Admin User',
  email: 'admin@boganto.com',
  role: 'admin'
}

// API Routes
app.get('/api/blogs', (req, res) => {
  let blogs = [...mockBlogs]
  
  // Filter by featured
  if (req.query.featured === 'true') {
    blogs = blogs.filter(blog => blog.is_featured)
  }
  
  // Filter by category
  if (req.query.category) {
    blogs = blogs.filter(blog => blog.category.slug === req.query.category)
  }
  
  // Filter by tag
  if (req.query.tag) {
    blogs = blogs.filter(blog => blog.tags.includes(req.query.tag))
  }
  
  // Search
  if (req.query.search) {
    const searchTerm = req.query.search.toLowerCase()
    blogs = blogs.filter(blog => 
      blog.title.toLowerCase().includes(searchTerm) ||
      blog.excerpt.toLowerCase().includes(searchTerm) ||
      blog.content.toLowerCase().includes(searchTerm)
    )
  }
  
  // Limit results
  if (req.query.limit) {
    blogs = blogs.slice(0, parseInt(req.query.limit))
  }
  
  res.json({ success: true, blogs, total: blogs.length })
})

app.get('/api/blogs/slug/:slug', (req, res) => {
  const blog = mockBlogs.find(b => b.slug === req.params.slug)
  if (blog) {
    res.json({ success: true, blog })
  } else {
    res.status(404).json({ success: false, message: 'Blog not found' })
  }
})

app.get('/api/blogs/:id', (req, res) => {
  const blog = mockBlogs.find(b => b.id === parseInt(req.params.id))
  if (blog) {
    res.json({ success: true, blog })
  } else {
    res.status(404).json({ success: false, message: 'Blog not found' })
  }
})

app.get('/api/categories', (req, res) => {
  let categories = [...mockCategories]
  
  if (req.query.limit) {
    categories = categories.slice(0, parseInt(req.query.limit))
  }
  
  res.json({ success: true, categories })
})

app.get('/api/banner', (req, res) => {
  res.json({ success: true, banners: mockBanners })
})

// Auth endpoints
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body
  
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' })
  }
  
  if (username === adminUser.username && password === adminUser.password) {
    req.session.admin_logged_in = true
    req.session.admin_username = username
    req.session.login_time = Date.now()
    
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: adminUser.id,
        username: adminUser.username,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role,
        login_time: new Date().toISOString()
      }
    })
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' })
  }
})

app.get('/api/auth/login', (req, res) => {
  if (req.session.admin_logged_in) {
    res.json({
      success: true,
      logged_in: true,
      user: {
        username: req.session.admin_username,
        login_time: new Date(req.session.login_time).toISOString()
      }
    })
  } else {
    res.json({ success: true, logged_in: false, message: 'Not logged in' })
  }
})

app.delete('/api/auth/login', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ success: false, message: 'Logout failed' })
    } else {
      res.json({ success: true, message: 'Logout successful' })
    }
  })
})

// Admin blog management endpoints
app.post('/api/admin/blogs', (req, res) => {
  if (!req.session.admin_logged_in) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }
  
  // Mock blog creation
  res.json({ success: true, message: 'Blog created successfully' })
})

app.put('/api/admin/blogs', (req, res) => {
  if (!req.session.admin_logged_in) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }
  
  // Mock blog update
  res.json({ success: true, message: 'Blog updated successfully' })
})

app.delete('/api/admin/blogs/:id', (req, res) => {
  if (!req.session.admin_logged_in) {
    return res.status(401).json({ success: false, message: 'Authentication required' })
  }
  
  // Mock blog deletion
  res.json({ success: true, message: 'Blog deleted successfully' })
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(port, '0.0.0.0', () => {
  console.log(`Mock Boganto Backend API running on http://localhost:${port}`)
  console.log('Available endpoints:')
  console.log('  GET /api/blogs - List all blogs')
  console.log('  GET /api/blogs/slug/:slug - Get blog by slug')
  console.log('  GET /api/blogs/:id - Get blog by ID')
  console.log('  GET /api/categories - List categories')
  console.log('  GET /api/banner - Get banner images')
  console.log('  POST /api/auth/login - Admin login')
  console.log('  GET /api/auth/login - Check login status')
  console.log('  DELETE /api/auth/login - Admin logout')
  console.log('  GET /health - Health check')
})