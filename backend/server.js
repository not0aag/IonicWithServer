const express = require("express");
const app = express();
const port = 8887;
const cors = require("cors");

// Enable CORS for all routes
app.use(cors());

// Parse JSON and URL-encoded data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// In-memory storage for store items
let products = [
  {
    id: 1,
    name: "Product 1",
    price: 19.99,
    description: "Description for product 1",
    quantity: 10,
  },
  {
    id: 2,
    name: "Product 2",
    price: 29.99,
    description: "Description for product 2",
    quantity: 5,
  },
  {
    id: 3,
    name: "Product 3",
    price: 39.99,
    description: "Description for product 3",
    quantity: 8,
  },
];

// In-memory storage for users
let users = [];

// GET all products
app.get("/api/products", (req, res) => {
  res.json(products);
});

// GET single product by ID
app.get("/api/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const product = products.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.json(product);
});

// CREATE new product
app.post("/api/products", (req, res) => {
  const { name, price, description, quantity } = req.body;

  // Validate required fields
  if (!name || !price) {
    return res.status(400).json({ message: "Name and price are required" });
  }

  // Create a new product
  const newProduct = {
    id: products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1,
    name,
    price: parseFloat(price),
    description,
    quantity: parseInt(quantity) || 0,
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
});

// UPDATE product
app.put("/api/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, description, quantity } = req.body;

  // Find product index
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  // Update product
  products[index] = {
    ...products[index],
    name: name || products[index].name,
    price: parseFloat(price) || products[index].price,
    description: description || products[index].description,
    quantity: parseInt(quantity) || products[index].quantity,
  };

  res.json(products[index]);
});

// DELETE product
app.delete("/api/products/:id", (req, res) => {
  const id = parseInt(req.params.id);

  // Find product index
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  // Remove product
  const deletedProduct = products.splice(index, 1)[0];

  res.json(deletedProduct);
});

// User signup
app.post("/api/signup", (req, res) => {
  const { username, password } = req.body;

  // Validate required fields
  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required" });
  }

  // Check if username already exists
  if (users.find((u) => u.username === username)) {
    return res.status(400).json({ message: "Username already exists" });
  }

  // Create new user
  users.push({ username, password });

  res.status(201).json({ message: "User created successfully" });
});

// User login
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  // Validate required fields
  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required" });
  }

  // Find user
  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  res.json({ message: "Login successful" });
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

// Root path handler
app.get("/", (req, res) => {
  res.send("Store API server is running. Use /api/products to access the API.");
});
