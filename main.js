class FoodOrderingSystem {
  constructor() {
    this.isAuthenticated = false
    this.currentUser = null
    this.companyData = this.initializeCompanyData()
    this.menuItems = this.initializeMenuItems()
    this.cart = []
    this.orders = []
    this.currentCategory = "all"

    this.init()
  }

  initializeCompanyData() {
    return {
      RC1: {
        name: "Billion Limited",
        address: "No 5 Air force Base, Port Harcourt Rivers state",
        employees: {
          "001": { position: "President", name: "Adebayo Johnson", credits: 100000 },
          "002": { position: "Vice President", name: "Chioma Okafor", credits: 90000 },
          "003": { position: "Director of Finance", name: "Ibrahim Musa", credits: 80000 },
          "004": { position: "Director of Marketing", name: "Funmi Adebayo", credits: 75000 },
          "005": { position: "Director of Information Technology", name: "Emeka Nwosu", credits: 75000 },
          "006": { position: "Director of Human Resources and Public Relations", name: "Aisha Bello", credits: 70000 },
          "007": { position: "Director of Audit", name: "Tunde Olawale", credits: 65000 },
          "008": { position: "Director of Security", name: "Kemi Ogundipe", credits: 60000 },
          "009": { position: "Attorney General of the Company", name: "Chidi Okwu", credits: 55000 },
          "010": { position: "Chief Secretary of the Company", name: "Fatima Aliyu", credits: 50000 },
          "011": { position: "Director of Project Management", name: "Segun Afolabi", credits: 45000 },
        },
      },
      RC2: {
        name: "Morningstar Gadgets",
        address: "Shop 20 Everyday supermarket District, Uniport choba, Port Harcourt Rivers state",
        employees: {
          "001": { position: "President", name: "Ngozi Eze", credits: 100000 },
          "002": { position: "Vice President", name: "Yakubu Hassan", credits: 90000 },
          "003": { position: "Director of Finance", name: "Blessing Okoro", credits: 80000 },
          "004": { position: "Director of Marketing", name: "Ahmed Suleiman", credits: 75000 },
          "005": { position: "Director of Information Technology", name: "Grace Udoh", credits: 75000 },
          "006": { position: "Director of Human Resources and Public Relations", name: "Musa Garba", credits: 70000 },
          "007": { position: "Director of Audit", name: "Folake Adeyemi", credits: 65000 },
          "008": { position: "Director of Security", name: "Uche Okonkwo", credits: 60000 },
          "009": { position: "Attorney General of the Company", name: "Halima Yusuf", credits: 55000 },
          "010": { position: "Chief Secretary of the Company", name: "Biodun Ajayi", credits: 50000 },
          "011": { position: "Director of Project Management", name: "Amina Abdullahi", credits: 45000 },
        },
      },
      RC3: {
        name: "Swiftswap Limited",
        address: "Shop 30 Everyday supermarket District, Uniport choba, Port Harcourt Rivers state",
        employees: {
          "001": { position: "President", name: "Olumide Adebisi", credits: 100000 },
          "002": { position: "Vice President", name: "Zainab Mohammed", credits: 90000 },
          "003": { position: "Director of Finance", name: "Chinedu Obi", credits: 80000 },
          "004": { position: "Director of Marketing", name: "Rashida Ibrahim", credits: 75000 },
          "005": { position: "Director of Information Technology", name: "Kingsley Udo", credits: 75000 },
          "006": { position: "Director of Human Resources and Public Relations", name: "Hauwa Lawal", credits: 70000 },
          "007": { position: "Director of Audit", name: "Osas Ighalo", credits: 65000 },
          "008": { position: "Director of Security", name: "Sadiq Usman", credits: 60000 },
          "009": { position: "Attorney General of the Company", name: "Ifeoma Nnamdi", credits: 55000 },
          "010": { position: "Chief Secretary of the Company", name: "Bashir Danjuma", credits: 50000 },
          "011": { position: "Director of Project Management", name: "Stella Okafor", credits: 45000 },
        },
      },
    }
  }

  init() {
    // Check if user is already logged in
    const savedSession = localStorage.getItem("foodOrderingSession")
    if (savedSession) {
      const session = JSON.parse(savedSession)
      if (this.validateSession(session)) {
        this.currentUser = session.user
        this.isAuthenticated = true
        this.orders = this.loadOrders()
        this.showMainApp()
      } else {
        this.showHomepage()
      }
    } else {
      this.showHomepage()
    }

    this.setupEventListeners()
  }

  showHomepage() {
    document.getElementById("homepage").style.display = "flex"
    document.getElementById("loginScreen").style.display = "none"
    document.getElementById("mainApp").style.display = "none"
  }

  loadRegisteredUsers() {
    const users = localStorage.getItem("foodOrderingUsers")
    return users ? JSON.parse(users) : []
  }

  saveRegisteredUsers() {
    localStorage.setItem("foodOrderingUsers", JSON.stringify(this.registeredUsers))
  }

  validateSession(session) {
    const now = new Date().getTime()
    return session && session.expires > now && session.user
  }

  showLogin() {
    document.getElementById("homepage").style.display = "none"
    document.getElementById("loginScreen").style.display = "flex"
    document.getElementById("mainApp").style.display = "none"
  }

  showMainApp() {
    document.getElementById("homepage").style.display = "none"
    document.getElementById("loginScreen").style.display = "none"
    document.getElementById("mainApp").style.display = "block"

    if (this.isAuthenticated) {
      this.updateUI()
      this.renderMenu()
      this.updateCartDisplay()
      this.updateOrdersDisplay()
    }
  }

  handleLogin(employeeId, password) {
    // Validate format: RC[1-3]/[001-011]
    const idPattern = /^RC([1-3])\/(\d{3})$/
    const match = employeeId.match(idPattern)

    if (!match) {
      this.showNotification("Invalid Employee ID format! Use format: RC1/001", "error")
      return
    }

    // Check if password matches employee ID
    if (employeeId !== password) {
      this.showNotification("Password must be the same as Employee ID!", "error")
      return
    }

    const companyCode = match[1]
    const employeeCode = match[2]
    const company = this.companyData[`RC${companyCode}`]

    if (!company || !company.employees[employeeCode]) {
      this.showNotification("Employee ID not found!", "error")
      return
    }

    const employee = company.employees[employeeCode]

    // Create user object with position-based credits
    this.currentUser = {
      employeeId: employeeId,
      name: employee.name,
      position: employee.position,
      companyName: company.name,
      companyRegNo: `RC${companyCode}`,
      companyAddress: company.address,
      credits: employee.credits,
    }

    this.isAuthenticated = true
    this.orders = this.loadOrders()

    // Save session
    const session = {
      user: this.currentUser,
      expires: new Date().getTime() + 24 * 60 * 60 * 1000, // 24 hours
    }
    localStorage.setItem("foodOrderingSession", JSON.stringify(session))

    this.showMainApp()
    this.showNotification(`Welcome, ${employee.name}!`)
  }

  logout() {
    this.isAuthenticated = false
    this.currentUser = null
    this.cart = []
    localStorage.removeItem("foodOrderingSession")
    this.showHomepage()
    this.showNotification("Logged out successfully!")
  }

  setupEventListeners() {
    // Login form
    const loginForm = document.getElementById("loginForm")
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault()
        const employeeId = document.getElementById("loginEmployeeId").value.trim().toUpperCase()
        const password = document.getElementById("loginPassword").value.trim()
        this.handleLogin(employeeId, password)
      })
    }
  }

  loadOrders() {
    if (!this.currentUser) return []

    const orders = localStorage.getItem(`foodOrderingOrders_${this.currentUser.employeeId}`)
    return orders ? JSON.parse(orders) : []
  }

  saveOrders() {
    if (!this.currentUser) return

    localStorage.setItem(`foodOrderingOrders_${this.currentUser.employeeId}`, JSON.stringify(this.orders))
  }

  saveUserData() {
    if (!this.currentUser) return

    // Update session
    const session = {
      user: this.currentUser,
      expires: new Date().getTime() + 24 * 60 * 60 * 1000,
    }
    localStorage.setItem("foodOrderingSession", JSON.stringify(session))
  }

  updateUI() {
    if (!this.currentUser) return

    document.getElementById("userName").textContent = this.currentUser.name
    document.getElementById("creditAmount").textContent = `₦${this.currentUser.credits.toLocaleString()}.00`

    // Update profile modal
    document.getElementById("profileEmployeeId").textContent = this.currentUser.employeeId
    document.getElementById("profilePosition").textContent = this.currentUser.position
    document.getElementById("profileCompany").textContent = this.currentUser.companyName
    document.getElementById("profileRegNo").textContent = this.currentUser.companyRegNo
    document.getElementById("profileAddress").textContent = this.currentUser.companyAddress
  }

  addCredits() {
    const creditAmount = Number.parseFloat(document.getElementById("creditInput").value)

    if (creditAmount && creditAmount > 0) {
      this.currentUser.credits += creditAmount
      this.saveUserData()
      this.updateUI()
      document.getElementById("creditInput").value = ""
      this.showNotification(`₦${creditAmount.toLocaleString()} credits added successfully!`)
    } else {
      this.showNotification("Please enter a valid amount!", "error")
    }
  }

  initializeMenuItems() {
    return [
      // Breakfast Items - Nigerian dishes with realistic 2024/2025 prices
      {
        id: 1,
        name: "Nigerian Breakfast Combo",
        description: "Akara (bean cakes), bread, fried plantain, and fresh orange juice",
        price: 250000, // ₦2,500.00
        category: "breakfast",
        image: "assets/images/image1.jpg",
      },
      {
        id: 2,
        name: "Yam and Egg Sauce",
        description: "Boiled yam served with scrambled eggs, tomatoes, and peppers",
        price: 200000, // ₦2,000.00
        category: "breakfast",
        image: "assets/images/image2.webp",
      },
      {
        id: 3,
        name: "Pancakes Nigerian Style",
        description: "Fluffy pancakes with honey, butter, and fresh tropical fruits",
        price: 180000, // ₦1,800.00
        category: "breakfast",
        image: "assets/images/image3.jpg",
      },
      {
        id: 4,
        name: "Moi Moi and Pap",
        description: "Steamed bean pudding with corn pap (ogi) and sugar",
        price: 150000, // ₦1,500.00
        category: "breakfast",
        image: "assets/images/image4.jpg",
      },

      // Lunch Items - Nigerian cuisine with realistic 2024/2025 prices
      {
        id: 5,
        name: "Jollof Rice with Chicken",
        description: "Nigerian jollof rice with grilled chicken, plantain, and coleslaw",
        price: 850000, // ₦8,500.00 (based on current Lagos restaurant prices)
        category: "lunch",
        image: "assets/images/image5.jpg",
      },
      {
        id: 6,
        name: "Pounded Yam and Egusi",
        description: "Fresh pounded yam with egusi soup, assorted meat, and fish",
        price: 750000, // ₦7,500.00
        category: "lunch",
        image: "assets/images/image6.jpg",
      },
      {
        id: 7,
        name: "Fried Rice and Chicken Special",
        description: "Nigerian fried rice with chicken, beef, shrimp, and vegetables",
        price: 900000, // ₦9,000.00 (premium dish with multiple proteins)
        category: "lunch",
        image: "assets/images/image7.jpg",
      },
      {
        id: 8,
        name: "Amala and Ewedu",
        description: "Yam flour (amala) with ewedu soup, gbegiri, and assorted meat",
        price: 650000, // ₦6,500.00
        category: "lunch",
        image: "assets/images/image8.jpg",
      },
      {
        id: 9,
        name: "Rice and Stew with Fish",
        description: "White rice with Nigerian tomato stew and fried fish",
        price: 700000, // ₦7,000.00
        category: "lunch",
        image: "assets/images/image9.jpg",
      },

      // Dinner Items - Nigerian evening meals
      {
        id: 10,
        name: "Pepper Soup with Catfish",
        description: "Spicy Nigerian pepper soup with fresh catfish and yam",
        price: 800000, // ₦8,000.00
        category: "dinner",
        image: "assets/images/image10.jpg",
      },
      {
        id: 11,
        name: "Suya Platter",
        description: "Grilled beef suya with onions, tomatoes, and yaji spice",
        price: 600000, // ₦6,000.00
        category: "dinner",
        image: "assets/images/image11.jpg",
      },
      {
        id: 12,
        name: "Ofada Rice and Stew",
        description: "Local ofada rice with designer stew, assorted meat, and plantain",
        price: 750000, // ₦7,500.00
        category: "dinner",
        image: "assets/images/image12.jpg",
      },
      {
        id: 13,
        name: "Vegetable Soup and Fufu",
        description: "Nigerian vegetable soup with fufu, fish, and meat",
        price: 650000, // ₦6,500.00
        category: "dinner",
        image: "assets/images/image13.jpg",
      },
      {
        id: 14,
        name: "Banga Soup and Starch",
        description: "Palm nut soup with starch, fresh fish, and assorted meat",
        price: 700000, // ₦7,000.00
        category: "dinner",
        image: "assets/images/image14.jpg",
      },

      // Beverages - Nigerian drinks with current market prices
      {
        id: 15,
        name: "Fresh Zobo Drink",
        description: "Hibiscus drink with ginger, cucumber, and pineapple",
        price: 80000, // ₦800.00
        category: "beverages",
        image: "assets/images/image15.jpg",
      },
      {
        id: 16,
        name: "Nigerian Coffee",
        description: "Locally roasted coffee blend",
        price: 70000, // ₦700.00
        category: "beverages",
        image: "assets/images/image16.jpg",
      },
      {
        id: 17,
        name: "Chapman Cocktail",
        description: "Non-alcoholic Nigerian cocktail with fruits and spices",
        price: 120000, // ₦1,200.00
        category: "beverages",
        image: "assets/images/image17.jpg",
      },
      {
        id: 18,
        name: "Bottle of Coke",
        description: "Chilled Coca-Cola 50cl bottle",
        price: 100000, // ₦1,000.00 (as specified by user)
        category: "beverages",
        image: "assets/images/image18.jpg",
      },
      {
        id: 19,
        name: "Fresh Palm Wine",
        description: "Traditional palm wine served fresh",
        price: 150000, // ₦1,500.00
        category: "beverages",
        image: "assets/images/image19.jpg",
      },
      {
        id: 20,
        name: "Tiger Nut Drink (Kunun Aya)",
        description: "Refreshing tiger nut milk with dates and coconut",
        price: 90000, // ₦900.00
        category: "beverages",
        image: "assets/images/image20.jpg",
      },

      // Snacks - Nigerian snacks with realistic prices
      {
        id: 21,
        name: "Chin Chin",
        description: "Crunchy Nigerian fried pastry snack",
        price: 100000, // ₦1,000.00
        category: "snacks",
        image: "assets/images/image21.jpg",
      },
      {
        id: 22,
        name: "Fresh Fruit Salad",
        description: "Mixed tropical fruits - pineapple, watermelon, orange, banana",
        price: 120000, // ₦1,200.00
        category: "snacks",
        image: "assets/images/image22.jpg",
      },
      {
        id: 23,
        name: "Puff Puff (6 pieces)",
        description: "Sweet Nigerian doughnuts",
        price: 80000, // ₦800.00
        category: "snacks",
        image: "assets/images/image23.jpg",
      },
      {
        id: 24,
        name: "Plantain Chips",
        description: "Crispy plantain chips with pepper sauce",
        price: 100000, // ₦1,000.00
        category: "snacks",
        image: "assets/images/image24.jpg",
      },
      {
        id: 25,
        name: "Roasted Groundnuts",
        description: "Fresh roasted peanuts with salt",
        price: 60000, // ₦600.00
        category: "snacks",
        image: "assets/images/image25.jpg",
      },
      {
        id: 26,
        name: "Boli (Roasted Plantain)",
        description: "Roasted plantain with groundnut sauce",
        price: 80000, // ₦800.00
        category: "snacks",
        image: "assets/images/boli.jpg",
      },
    ]
  }
  renderMenu() {
    const menuGrid = document.getElementById("menuGrid")
    const filteredItems =
      this.currentCategory === "all"
        ? this.menuItems
        : this.menuItems.filter((item) => item.category === this.currentCategory)

    menuGrid.innerHTML = filteredItems
      .map(
        (item) => `
            <div class="menu-item" data-category="${item.category}">
                <div class="item-image" style="width: 100%; height: 200px; overflow: hidden; border-radius: 8px; margin-bottom: 1rem;">
                    <img src="${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <div class="item-price">₦${(item.price / 100).toFixed(2)}</div>
                <button class="add-to-cart" onclick="foodSystem.addToCart(${item.id})">
                    Add to Cart
                </button>
            </div>
        `,
      )
      .join("")
  }

  filterCategory(category) {
    this.currentCategory = category

    // Update filter buttons
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.classList.remove("active")
    })
    event.target.classList.add("active")

    this.renderMenu()
  }

  addToCart(itemId) {
    const item = this.menuItems.find((item) => item.id === itemId)
    if (!item) return

    const existingItem = this.cart.find((cartItem) => cartItem.id === itemId)

    if (existingItem) {
      existingItem.quantity += 1
    } else {
      this.cart.push({
        ...item,
        quantity: 1,
      })
    }

    this.updateCartDisplay()
    this.showNotification(`${item.name} added to cart!`)
  }

  removeFromCart(itemId) {
    this.cart = this.cart.filter((item) => item.id !== itemId)
    this.updateCartDisplay()
  }

  updateQuantity(itemId, change) {
    const item = this.cart.find((cartItem) => cartItem.id === itemId)
    if (!item) return

    item.quantity += change

    if (item.quantity <= 0) {
      this.removeFromCart(itemId)
    } else {
      this.updateCartDisplay()
    }
  }

  updateCartDisplay() {
    const cartItems = document.getElementById("cartItems")
    const cartSummary = document.getElementById("cartSummary")
    const cartCount = document.getElementById("cartCount")

    // Update cart count
    const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0)
    cartCount.textContent = totalItems

    if (this.cart.length === 0) {
      cartItems.innerHTML = `
                <div class="empty-cart">
                    <p>Your cart is empty</p>
                    <button onclick="showSection('menu')" class="continue-shopping">Continue Shopping</button>
                </div>
            `
      cartSummary.style.display = "none"
      return
    }

    // Render cart items
    cartItems.innerHTML = this.cart
      .map(
        (item) => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>₦${(item.price / 100).toFixed(2)} each</p>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="foodSystem.updateQuantity(${item.id}, -1)">-</button>
                        <span style="margin: 0 1rem; font-weight: bold;">${item.quantity}</span>
                        <button class="quantity-btn" onclick="foodSystem.updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <div style="margin-left: 1rem; font-weight: bold; color: #2d4a22;">
                        ₦${((item.price * item.quantity) / 100).toFixed(2)}
                    </div>
                    <button class="remove-btn" onclick="foodSystem.removeFromCart(${item.id})">Remove</button>
                </div>
            </div>
        `,
      )
      .join("")

    // Calculate totals
    const subtotal = this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const tax = subtotal * 0.075
    const total = subtotal + tax

    // Update summary
    document.getElementById("subtotal").textContent = `₦${(subtotal / 100).toFixed(2)}`
    document.getElementById("tax").textContent = `₦${(tax / 100).toFixed(2)}`
    document.getElementById("total").textContent = `₦${(total / 100).toFixed(2)}`

    cartSummary.style.display = "block"
  }

  checkout() {
    if (this.cart.length === 0) {
      this.showNotification("Your cart is empty!", "error")
      return
    }

    const total = this.calculateTotal()

    if (this.currentUser.credits < total) {
      this.showNotification("Insufficient credits! Please add more credits to your account.", "error")
      return
    }

    // Deduct credits
    this.currentUser.credits -= total

    // Create order
    const order = {
      id: "ORD" + Date.now(),
      items: [...this.cart],
      total: total,
      date: new Date().toISOString(),
      status: "Confirmed",
    }

    this.orders.unshift(order)

    // Clear cart
    this.cart = []

    // Save data
    this.saveUserData()
    this.saveOrders()

    // Update displays
    this.updateUI()
    this.updateCartDisplay()
    this.updateOrdersDisplay()

    // Show success modal
    document.getElementById("orderIdDisplay").textContent = order.id
    document.getElementById("successModal").style.display = "block"
  }

  calculateTotal() {
    const subtotal = this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const tax = subtotal * 0.075
    return (subtotal + tax) / 100 // Convert from kobo to naira
  }

  updateOrdersDisplay() {
    const ordersList = document.getElementById("ordersList")

    if (this.orders.length === 0) {
      ordersList.innerHTML = `
                <div class="empty-orders">
                    <p>No orders yet</p>
                </div>
            `
      return
    }

    ordersList.innerHTML = this.orders
      .map(
        (order) => `
            <div class="order-item">
                <div class="order-header">
                    <div class="order-id">Order #${order.id}</div>
                    <div class="order-status">${order.status}</div>
                </div>
                <div class="order-items">
                    ${order.items
                      .map(
                        (item) => `
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span>${item.name} x${item.quantity}</span>
                            <span>₦${((item.price * item.quantity) / 100).toFixed(2)}</span>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div style="color: #6b7280;">
                        ${new Date(order.date).toLocaleDateString()} at ${new Date(order.date).toLocaleTimeString()}
                    </div>
                    <div class="order-total">Total: ₦${order.total.toFixed(2)}</div>
                </div>
            </div>
        `,
      )
      .join("")
  }

  showNotification(message, type = "success") {
    // Create notification element
    const notification = document.createElement("div")
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === "error" ? "linear-gradient(135deg, #ef4444, #dc2626)" : "linear-gradient(135deg, #10b981, #059669)"};
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            font-weight: bold;
            animation: slideIn 0.3s ease-out;
        `
    notification.textContent = message

    // Add animation styles
    const style = document.createElement("style")
    style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `
    document.head.appendChild(style)

    document.body.appendChild(notification)

    // Remove notification after 3 seconds
    setTimeout(() => {
      notification.remove()
      style.remove()
    }, 3000)
  }
}

function showLogin() {
  if (foodSystem) {
    foodSystem.showLogin()
  }
}

function logout() {
  if (foodSystem) {
    foodSystem.logout()
  }
}

function showSection(sectionName) {
  // Hide all sections
  document.querySelectorAll(".section").forEach((section) => {
    section.classList.remove("active")
  })

  // Show selected section
  document.getElementById(sectionName + "Section").classList.add("active")

  // Update navigation buttons
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.remove("active")
  })
  event.target.classList.add("active")
}

function filterCategory(category) {
  foodSystem.filterCategory(category)
}

function toggleProfile() {
  const modal = document.getElementById("profileModal")
  modal.style.display = modal.style.display === "block" ? "none" : "block"
}

function updateProfile() {
  foodSystem.updateProfile()
}

function addCredits() {
  foodSystem.addCredits()
}

function checkout() {
  foodSystem.checkout()
}

function closeSuccessModal() {
  document.getElementById("successModal").style.display = "none"
  showSection("orders")
}

let foodSystem
document.addEventListener("DOMContentLoaded", () => {
  foodSystem = new FoodOrderingSystem()
})

window.onclick = (event) => {
  const profileModal = document.getElementById("profileModal")
  const successModal = document.getElementById("successModal")

  if (event.target === profileModal) {
    profileModal.style.display = "none"
  }
  if (event.target === successModal) {
    successModal.style.display = "none"
  }
}
