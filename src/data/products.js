
const products = [
  // ELECTRONICS
  {
    id: 1,
    name: "Wireless Headphones",
    brand: "SoundPro",
    category: "Electronics",
    price: 1499,
    discount: 10,
    stock: 10,
    rating: 4.5,
    reviews: 120,
    featured: true,
    description: "Enjoy high-quality sound with comfortable wireless headphones. Perfect for music, gaming and online meetings.",
    specifications: {
      Brand: "SoundPro",
      Connectivity: "Bluetooth 5.0",
      Battery: "Up to 20 Hours",
      Color: "Black",
      Warranty: "1 Year"
    },
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
  },
  {
    id: 2,
    name: "Smart Watch",
    brand: "TechFit",
    category: "Accessories",
    price: 2499,
    discount: 15,
    stock: 8,
    rating: 4.2,
    reviews: 95,
    featured: true,
    description: "Track your daily activity and stay connected with this stylish smartwatch.",
    specifications: {
      Brand: "TechFit",
      Display: "AMOLED",
      Battery: "Up to 7 Days",
      Connectivity: "Bluetooth",
      Warranty: "1 Year"
    },
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
  },
  {
    id: 3,
    name: "Bluetooth Speaker",
    brand: "AudioMax",
    category: "Electronics",
    price: 999,
    discount: 5,
    stock: 15,
    rating: 4.0,
    reviews: 80,
    featured: true,
    description: "Enjoy powerful sound in a compact portable speaker.",
    specifications: {
      Brand: "AudioMax",
      Connectivity: "Bluetooth",
      Battery: "Up to 10 Hours",
      Color: "Black",
      Warranty: "1 Year"
    },
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500"
  },
  {
    id: 4,
    name: "Mechanical Keyboard",
    brand: "KeyMaster",
    category: "Gaming",
    price: 799,
    discount: 0,
    stock: 0,
    rating: 4.3,
    reviews: 65,
    featured: false,
    description: "A comfortable mechanical keyboard designed for typing and gaming.",
    specifications: {
      Brand: "KeyMaster",
      Type: "Mechanical",
      Connectivity: "Wired USB",
      Color: "Black",
      Warranty: "1 Year"
    },
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500"
  },
  {
    id: 5,
    name: "Gaming Mouse",
    brand: "GamePro",
    category: "Gaming",
    price: 599,
    discount: 10,
    stock: 12,
    rating: 4.1,
    reviews: 70,
    featured: false,
    description: "A comfortable gaming mouse designed for precision and control.",
    specifications: {
      Brand: "GamePro",
      DPI: "6400",
      Connectivity: "Wired USB",
      Color: "Black",
      Buttons: "6",
      Warranty: "1 Year"
    },
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500"
  },

  // FASHION PRODUCTS
  {
    id: 6,
    name: "Casual Cotton T-Shirt",
    brand: "StyleWear",
    category: "Fashion",
    price: 499,
    discount: 10,
    stock: 20,
    rating: 4.3,
    reviews: 45,
    featured: true,
    description: "Comfortable cotton T-shirt suitable for everyday casual wear.",
    specifications: {
      Brand: "StyleWear",
      Material: "Cotton",
      Color: "White",
      Fit: "Regular",
      Size: "S, M, L, XL"
    },
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"
  },
  {
    id: 7,
    name: "Classic Blue Jeans",
    brand: "DenimZone",
    category: "Fashion",
    price: 1299,
    discount: 15,
    stock: 15,
    rating: 4.4,
    reviews: 60,
    featured: true,
    description: "Stylish blue denim jeans designed for comfortable everyday wear.",
    specifications: {
      Brand: "DenimZone",
      Material: "Denim",
      Color: "Blue",
      Fit: "Slim Fit",
      Size: "30, 32, 34, 36"
    },
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500"
  },
  {
    id: 8,
    name: "Casual Hoodie",
    brand: "UrbanStyle",
    category: "Fashion",
    price: 999,
    discount: 10,
    stock: 18,
    rating: 4.5,
    reviews: 52,
    featured: true,
    description: "Soft and comfortable hoodie perfect for casual outings and winter wear.",
    specifications: {
      Brand: "UrbanStyle",
      Material: "Cotton Blend",
      Color: "Purple",
      Fit: "Regular",
      Size: "S, M, L, XL"
    },
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500"
  },

  // HOME PRODUCTS
  {
    id: 9,
    name: "Indoor Decorative Plant",
    brand: "GreenLiving",
    category: "Home",
    price: 399,
    discount: 5,
    stock: 20,
    rating: 4.4,
    reviews: 38,
    featured: true,
    description: "Beautiful indoor plant to add freshness and greenery to your home.",
    specifications: {
      Brand: "GreenLiving",
      Type: "Indoor Plant",
      Pot: "Decorative Pot",
      Usage: "Home Decoration"
    },
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500"
  },
  {
    id: 10,
    name: "Modern Wall Clock",
    brand: "TimeDecor",
    category: "Home",
    price: 799,
    discount: 10,
    stock: 12,
    rating: 4.2,
    reviews: 30,
    featured: true,
    description: "Modern wall clock designed to enhance your home interior.",
    specifications: {
      Brand: "TimeDecor",
      Type: "Wall Clock",
      Display: "Analog",
      Color: "Black",
      Usage: "Indoor"
    },
    image: "https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=500"
  },
  {
    id: 11,
    name: "Decorative Table Lamp",
    brand: "GlowHome",
    category: "Home",
    price: 1199,
    discount: 15,
    stock: 10,
    rating: 4.5,
    reviews: 42,
    featured: true,
    description: "Elegant table lamp that creates a warm and comfortable atmosphere.",
    specifications: {
      Brand: "GlowHome",
      Type: "Table Lamp",
      Color: "White",
      Usage: "Indoor Decoration"
    },
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500"
  }
  
];

export default products;
