import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Food } from '../models/Food.js';
import { Coupon } from '../models/Coupon.js';
import { Review } from '../models/Review.js';
import { Order } from '../models/Order.js';
import { Setting } from '../models/Setting.js';

dotenv.config();

const categoriesData = [
  {
    name: 'Biryani',
    slug: 'biryani',
    description: 'Slow-cooked saffron basmati layered with aromatic whole spices.',
    image: '/images/biryani.jpg',
    displayOrder: 1,
  },
  {
    name: 'Pizza',
    slug: 'pizza',
    description: 'Naturally leavened sourdough crusts blistered in a stone oven.',
    image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=1000&q=80',
    displayOrder: 2,
  },
  {
    name: 'Burgers',
    slug: 'burgers',
    description: 'Toasted brioche buns stacked with charred patties and house relishes.',
    image: 'https://images.unsplash.com/photo-1545823140-2b6f44dd8ddb?auto=format&fit=crop&w=1000&q=80',
    displayOrder: 3,
  },
  {
    name: 'South Indian',
    slug: 'south-indian',
    description: 'Fermented golden crepes, heirloom spices and freshly ground chutneys.',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1000&q=80',
    displayOrder: 4,
  },
  {
    name: 'North Indian',
    slug: 'north-indian',
    description: 'Silky slow-simmered gravies finished with charred tandoor breads.',
    image: 'https://images.unsplash.com/photo-1742599361498-79824d24e355?auto=format&fit=crop&w=1000&q=80',
    displayOrder: 5,
  },
  {
    name: 'Chinese',
    slug: 'chinese',
    description: 'High-flame wok noodles, delicate dim sum and balanced umami sauces.',
    image: '/images/chinese.jpg',
    displayOrder: 6,
  },
  {
    name: 'Snacks',
    slug: 'snacks',
    description: 'Crisp small plates crafted for sharing over evening chai.',
    image: '/images/snacks.jpg',
    displayOrder: 7,
  },
  {
    name: 'Desserts',
    slug: 'desserts',
    description: 'Warm cardamom classics and dark chocolate finishes.',
    image: '/images/desserts.jpg',
    displayOrder: 8,
  },
  {
    name: 'Beverages',
    slug: 'beverages',
    description: 'Small-batch cold brews, orchard lassis and botanical coolers.',
    image: 'https://images.unsplash.com/photo-1558622150-d091e6659711?auto=format&fit=crop&w=1000&q=80',
    displayOrder: 9,
  },
];

function buildFoods(catMap) {
  return [
    {
      name: 'Hyderabadi Chicken Dum Biryani',
      slug: 'hyderabadi-chicken-dum-biryani',
      description:
        'Aged basmati rice steamed under sealed pastry with marinated free-range chicken, saffron milk, fried shallots, and garden mint.',
      price: 380,
      category: catMap.biryani,
      image: '/images/biryani.jpg',
      isVeg: false,
      isFeatured: true,
      isSeasonal: false,
      preparationTime: 30,
      servingSize: 'Serves 1–2',
      spiceLevel: 'Medium',
      orderCount: 142,
      customizations: [
        {
          title: 'Portion Size',
          required: true,
          options: [
            { name: 'Regular (550g)', priceDelta: 0 },
            { name: 'Sharing Handi (950g)', priceDelta: 240 },
          ],
        },
        {
          title: 'Spice Level',
          required: true,
          options: [
            { name: 'Mild', priceDelta: 0 },
            { name: 'Classic Medium', priceDelta: 0 },
            { name: 'Hyderabadi Hot', priceDelta: 0 },
          ],
        },
      ],
      addOns: [
        { name: 'Burhani Garlic Raita', price: 45 },
        { name: 'Mirchi Ka Salan', price: 55 },
        { name: 'Roasted Egg (2 pcs)', price: 50 },
      ],
    },
    {
      name: 'Awadhi Subz Jackfruit Biryani',
      slug: 'awadhi-subz-jackfruit-biryani',
      description:
        'Tender young jackfruit and seasonal vegetables slow-cooked with rose water, green cardamom, and fragrant saffron rice.',
      price: 320,
      category: catMap.biryani,
      image: '/images/biryani.jpg',
      isVeg: true,
      isFeatured: false,
      isSeasonal: true,
      preparationTime: 28,
      servingSize: 'Serves 1–2',
      spiceLevel: 'Mild',
      orderCount: 68,
      customizations: [
        {
          title: 'Portion Size',
          required: true,
          options: [
            { name: 'Regular (500g)', priceDelta: 0 },
            { name: 'Family Handi (900g)', priceDelta: 210 },
          ],
        },
      ],
      addOns: [
        { name: 'Cucumber Mint Raita', price: 40 },
        { name: 'Caramelized Onion Garnish', price: 30 },
      ],
    },
    {
      name: 'Wood-Fired Margherita Classica',
      slug: 'wood-fired-margherita-classica',
      description:
        '48-hour fermented sourdough crust topped with crushed San Marzano tomatoes, fior di latte mozzarella, cold-pressed olive oil, and torn basil.',
      price: 420,
      category: catMap.pizza,
      image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=1000&q=80',
      isVeg: true,
      isFeatured: true,
      isSeasonal: false,
      preparationTime: 20,
      servingSize: '11-inch Pie',
      spiceLevel: 'None',
      orderCount: 118,
      customizations: [
        {
          title: 'Crust Style',
          required: true,
          options: [
            { name: 'Classic Sourdough', priceDelta: 0 },
            { name: 'Whole Wheat Artisan', priceDelta: 40 },
          ],
        },
      ],
      addOns: [
        { name: 'Extra Fior di Latte', price: 85 },
        { name: 'Chilli Honey Drizzle', price: 45 },
        { name: 'Roasted Garlic Oil Dip', price: 40 },
      ],
    },
    {
      name: 'Charred Basil & Heirloom Tomato Pizza',
      slug: 'charred-basil-heirloom-tomato-pizza',
      description:
        'Blistered sourdough pizza layered with heirloom cherry tomatoes, aged parmesan shavings, pesto drizzle, and sweet fresh basil.',
      price: 460,
      category: catMap.pizza,
      image: 'https://images.unsplash.com/photo-1598023696416-0193a0bcd302?auto=format&fit=crop&w=1000&q=80',
      isVeg: true,
      isFeatured: false,
      isSeasonal: true,
      preparationTime: 22,
      servingSize: '11-inch Pie',
      spiceLevel: 'Mild',
      orderCount: 74,
      customizations: [
        {
          title: 'Size',
          required: true,
          options: [
            { name: 'Medium (11")', priceDelta: 0 },
            { name: 'Large (14")', priceDelta: 170 },
          ],
        },
      ],
      addOns: [
        { name: 'Burrata Ball', price: 140 },
        { name: 'Pickled Jalapeños', price: 35 },
      ],
    },
    {
      name: 'Brioche Cheddar Smash Burger',
      slug: 'brioche-cheddar-smash-burger',
      description:
        'Double seared herb-seasoned patty, aged cheddar, caramelized shallots, crisp lettuce, and smoky house aioli inside a buttered brioche bun.',
      price: 295,
      category: catMap.burgers,
      image: 'https://images.unsplash.com/photo-1545823140-2b6f44dd8ddb?auto=format&fit=crop&w=1000&q=80',
      isVeg: false,
      isFeatured: true,
      isSeasonal: false,
      preparationTime: 18,
      servingSize: '1 Burger',
      spiceLevel: 'Mild',
      orderCount: 96,
      customizations: [
        {
          title: 'Patty Option',
          required: true,
          options: [
            { name: 'Double Smash Chicken', priceDelta: 0 },
            { name: 'Single Patty', priceDelta: -50 },
          ],
        },
      ],
      addOns: [
        { name: 'Salted Skin-On Fries', price: 90 },
        { name: 'Extra Aged Cheddar', price: 45 },
        { name: 'Truffle Mayo Dip', price: 50 },
      ],
    },
    {
      name: 'Crispy Roasted Mushroom Burger',
      slug: 'crispy-roasted-mushroom-burger',
      description:
        'Golden panko-crusted portobello mushroom, melted Gruyère, pickled cucumber ribbons, arugula, and roasted garlic dressing.',
      price: 265,
      category: catMap.burgers,
      image: 'https://images.unsplash.com/photo-1545823140-2b6f44dd8ddb?auto=format&fit=crop&w=1000&q=80',
      isVeg: true,
      isFeatured: false,
      isSeasonal: false,
      preparationTime: 18,
      servingSize: '1 Burger',
      spiceLevel: 'None',
      orderCount: 54,
      addOns: [
        { name: 'Masala Fries', price: 95 },
        { name: 'Caramelized Onions', price: 30 },
      ],
    },
    {
      name: 'Mysore Ghee Roast Masala Dosa',
      slug: 'mysore-ghee-roast-masala-dosa',
      description:
        'Crisp golden rice-lentil crepe brushed with cultured cow ghee, filled with spiced potato masala, served with coconut chutney and aromatic sambar.',
      price: 195,
      category: catMap['south-indian'],
      image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1000&q=80',
      isVeg: true,
      isFeatured: true,
      isSeasonal: false,
      preparationTime: 15,
      servingSize: 'Serves 1',
      spiceLevel: 'Medium',
      orderCount: 129,
      customizations: [
        {
          title: 'Roast Style',
          required: true,
          options: [
            { name: 'Classic Ghee Roast', priceDelta: 0 },
            { name: 'Extra Crisp Paper Roast', priceDelta: 25 },
          ],
        },
      ],
      addOns: [
        { name: 'Extra Filter Sambar', price: 35 },
        { name: 'Roasted Garlic Red Chutney', price: 30 },
        { name: 'Gunpowder Podi Sprinkle', price: 25 },
      ],
    },
    {
      name: 'Old Delhi Butter Chicken & Naan',
      slug: 'old-delhi-butter-chicken-naan',
      description:
        'Tandoor-charred chicken simmered in a velvety heirloom tomato and cashew gravy scented with kasuri methi, served with flaky butter naan.',
      price: 390,
      category: catMap['north-indian'],
      image: 'https://images.unsplash.com/photo-1742599361498-79824d24e355?auto=format&fit=crop&w=1000&q=80',
      isVeg: false,
      isFeatured: true,
      isSeasonal: false,
      preparationTime: 25,
      servingSize: 'Serves 1–2',
      spiceLevel: 'Mild',
      orderCount: 134,
      customizations: [
        {
          title: 'Accompaniment',
          required: true,
          options: [
            { name: 'Butter Naan (2 pcs)', priceDelta: 0 },
            { name: 'Garlic Coriander Naan (2 pcs)', priceDelta: 35 },
            { name: 'Steamed Jeera Rice', priceDelta: 0 },
          ],
        },
      ],
      addOns: [
        { name: 'Extra Butter Naan', price: 55 },
        { name: 'Pickled Pearl Onions', price: 25 },
      ],
    },
    {
      name: 'Smoked Chicken Tikka Masala Bowl',
      slug: 'smoked-chicken-tikka-masala-bowl',
      description:
        'Charcoal-kissed chicken tikka folded into spiced roasted onion-tomato masala with saffron basmati and crisp papad.',
      price: 365,
      category: catMap['north-indian'],
      image: 'https://images.unsplash.com/photo-1742599361574-6fb156181466?auto=format&fit=crop&w=1000&q=80',
      isVeg: false,
      isFeatured: false,
      isSeasonal: true,
      preparationTime: 24,
      servingSize: 'Serves 1',
      spiceLevel: 'Medium',
      orderCount: 82,
      addOns: [
        { name: 'Mint Coriander Chutney', price: 30 },
        { name: 'Lachha Paratha', price: 65 },
      ],
    },
    {
      name: 'Wok Chilli Garlic Noodles & Dim Sum',
      slug: 'wok-chilli-garlic-noodles-dim-sum',
      description:
        'Hand-pulled noodles tossed over high flame with toasted garlic, crisp scallions, and sesame oil, paired with steamed vegetable dumplings.',
      price: 310,
      category: catMap.chinese,
      image: '/images/chinese.jpg',
      isVeg: true,
      isFeatured: true,
      isSeasonal: false,
      preparationTime: 20,
      servingSize: 'Serves 1',
      spiceLevel: 'Hot',
      orderCount: 91,
      customizations: [
        {
          title: 'Heat Level',
          required: true,
          options: [
            { name: 'Gentle', priceDelta: 0 },
            { name: 'Fiery Wok', priceDelta: 0 },
          ],
        },
      ],
      addOns: [
        { name: 'Extra Steamed Dim Sum (4 pcs)', price: 110 },
        { name: 'House Chilli Crisp', price: 40 },
      ],
    },
    {
      name: 'Flaky Punjabi Potato Samosas (4 pcs)',
      slug: 'flaky-punjabi-potato-samosas',
      description:
        'Hand-folded pastry pockets filled with crushed coriander, roasted cumin, green peas, and spiced heirloom potatoes. Served with mint & date tamarind chutneys.',
      price: 160,
      category: catMap.snacks,
      image: '/images/snacks.jpg',
      isVeg: true,
      isFeatured: false,
      isSeasonal: false,
      preparationTime: 14,
      servingSize: '4 Pieces',
      spiceLevel: 'Medium',
      orderCount: 105,
      addOns: [
        { name: 'Extra Mint Chutney', price: 25 },
        { name: 'Masala Chai Cup', price: 65 },
      ],
    },
    {
      name: 'Saffron Gulab Jamun & Dark Tart Duo',
      slug: 'saffron-gulab-jamun-dark-tart-duo',
      description:
        'Warm khoya dumplings steeped in rose-cardamom syrup with pistachios alongside a silky 70% dark chocolate ganache tart slice.',
      price: 240,
      category: catMap.desserts,
      image: '/images/desserts.jpg',
      isVeg: true,
      isFeatured: false,
      isSeasonal: true,
      preparationTime: 12,
      servingSize: 'Serves 1–2',
      spiceLevel: 'None',
      orderCount: 88,
      addOns: [
        { name: 'Vanilla Bean Gelato Scoop', price: 75 },
        { name: 'Extra Roasted Pistachios', price: 30 },
      ],
    },
    {
      name: 'Cardamom Iced Cold Brew Coffee',
      slug: 'cardamom-iced-cold-brew-coffee',
      description:
        '18-hour slow-steeped Chikmagalur Arabica infused with lightly crushed green cardamom pods and chilled oat milk over crystal ice.',
      price: 185,
      category: catMap.beverages,
      image: 'https://images.unsplash.com/photo-1558622150-d091e6659711?auto=format&fit=crop&w=1000&q=80',
      isVeg: true,
      isFeatured: false,
      isSeasonal: true,
      preparationTime: 8,
      servingSize: '320 ml',
      spiceLevel: 'None',
      orderCount: 79,
      customizations: [
        {
          title: 'Milk Choice',
          required: true,
          options: [
            { name: 'Fresh Whole Milk', priceDelta: 0 },
            { name: 'Oat Milk', priceDelta: 35 },
            { name: 'Black (No Milk)', priceDelta: 0 },
          ],
        },
      ],
      addOns: [{ name: 'Jaggery Simple Syrup', price: 20 }],
    },
    {
      name: 'Alphonso Saffron Mango Lassi',
      slug: 'alphonso-saffron-mango-lassi',
      description:
        'Velvety cultured yogurt churned with ripe Ratnagiri Alphonso mangoes, Kashmiri saffron strands, and toasted pistachio dust.',
      price: 165,
      category: catMap.beverages,
      image: 'https://images.unsplash.com/photo-1558622150-d091e6659711?auto=format&fit=crop&w=1000&q=80',
      isVeg: true,
      isFeatured: false,
      isSeasonal: true,
      preparationTime: 6,
      servingSize: '300 ml',
      spiceLevel: 'None',
      orderCount: 64,
    },
  ];
}

async function seed() {
  await connectDB();
  console.log('Seeding BiteBox database...');

  // Settings
  await Setting.findOneAndUpdate(
    { key: 'store_settings' },
    {
      key: 'store_settings',
      restaurantName: 'BiteBox',
      tagline: 'Good food, made memorable.',
      contactEmail: 'hello@bitebox.in',
      contactPhone: '+91 80 4512 8890',
      address: '42 Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038',
      openingHours: 'Daily, 11:00 AM – 11:00 PM',
      deliveryFee: 40,
      freeDeliveryThreshold: 599,
      taxRatePercent: 5,
      estimatedDeliveryMinutes: 35,
      deliveryRadiusKm: 12,
      announcementText: 'Complimentary delivery on orders above ₹599.',
      isOpen: true,
    },
    { upsert: true }
  );

  // Admin & Demo Customer
  let admin = await User.findOne({ email: env.seedAdmin.email });
  if (!admin) {
    admin = await User.create({
      name: 'BiteBox Manager',
      email: env.seedAdmin.email,
      password: env.seedAdmin.password,
      phone: '+91 98450 00001',
      role: 'admin',
    });
  }

  let customer = await User.findOne({ email: 'ananya@example.com' });
  if (!customer) {
    customer = await User.create({
      name: 'Ananya Rao',
      email: 'ananya@example.com',
      password: 'Password@123',
      phone: '+91 98450 22310',
      role: 'customer',
      addresses: [
        {
          label: 'Home',
          fullName: 'Ananya Rao',
          phone: '+91 98450 22310',
          street: '18 Defence Colony, 2nd Cross',
          landmark: 'Near Banyan Park',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560038',
          isDefault: true,
        },
      ],
    });
  }

  let customer2 = await User.findOne({ email: 'rohan@example.com' });
  if (!customer2) {
    customer2 = await User.create({
      name: 'Rohan Mehta',
      email: 'rohan@example.com',
      password: 'Password@123',
      phone: '+91 98450 55421',
      role: 'customer',
      addresses: [
        {
          label: 'Studio',
          fullName: 'Rohan Mehta',
          phone: '+91 98450 55421',
          street: '74 Koramangala 4th Block',
          landmark: 'Opposite Artisan Bakery',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560034',
          isDefault: true,
        },
      ],
    });
  }

  // Categories
  const catMap = {};
  for (const cat of categoriesData) {
    const doc = await Category.findOneAndUpdate({ slug: cat.slug }, cat, {
      upsert: true,
      new: true,
    });
    catMap[doc.slug] = doc._id;
  }

  // Foods
  const foodsPayload = buildFoods(catMap);
  const foodDocs = {};
  for (const item of foodsPayload) {
    const doc = await Food.findOneAndUpdate({ slug: item.slug }, item, {
      upsert: true,
      new: true,
    });
    foodDocs[doc.slug] = doc;
  }

  // Coupons
  const nextQuarter = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  const coupons = [
    {
      code: 'WELCOME15',
      description: '15% off your first BiteBox order',
      discountType: 'percentage',
      discountValue: 15,
      minOrderValue: 300,
      maxDiscountAmount: 150,
      expiryDate: nextQuarter,
      usageLimit: 500,
      usedCount: 24,
      isActive: true,
    },
    {
      code: 'FEAST100',
      description: 'Flat ₹100 off on orders above ₹750',
      discountType: 'flat',
      discountValue: 100,
      minOrderValue: 750,
      maxDiscountAmount: 100,
      expiryDate: nextQuarter,
      usageLimit: 250,
      usedCount: 18,
      isActive: true,
    },
    {
      code: 'LUNCH10',
      description: '10% off weekday midday orders',
      discountType: 'percentage',
      discountValue: 10,
      minOrderValue: 250,
      maxDiscountAmount: 80,
      expiryDate: nextQuarter,
      usageLimit: 300,
      usedCount: 12,
      isActive: true,
    },
  ];
  for (const c of coupons) {
    await Coupon.findOneAndUpdate({ code: c.code }, c, { upsert: true });
  }

  // Reviews (real DB-backed reviews)
  const sampleReviews = [
    {
      user: customer._id,
      food: foodDocs['hyderabadi-chicken-dum-biryani']._id,
      rating: 5,
      comment:
        'The saffron aroma hits the moment you lift the lid. Easily the most balanced dum biryani delivered in Indiranagar.',
      isFeaturedOnHome: true,
      isApproved: true,
    },
    {
      user: customer2._id,
      food: foodDocs['wood-fired-margherita-classica']._id,
      rating: 5,
      comment:
        'Properly blistered sourdough crust that stayed crisp even after a 25-minute ride. Simple ingredients done with real care.',
      isFeaturedOnHome: true,
      isApproved: true,
    },
    {
      user: customer._id,
      food: foodDocs['mysore-ghee-roast-masala-dosa']._id,
      rating: 4,
      comment:
        'Authentic red chutney and wonderfully rich sambar. Felt like a calm Sunday breakfast straight from a neighborhood classic.',
      isFeaturedOnHome: true,
      isApproved: true,
    },
    {
      user: customer2._id,
      food: foodDocs['old-delhi-butter-chicken-naan']._id,
      rating: 5,
      comment:
        'Silky gravy without being overly sweet, and the flaky butter naan arrived warm. Our go-to Friday dinner.',
      isFeaturedOnHome: true,
      isApproved: true,
    },
  ];

  for (const rev of sampleReviews) {
    await Review.findOneAndUpdate(
      { user: rev.user, food: rev.food },
      rev,
      { upsert: true, new: true }
    );
  }

  // Recompute food ratings from reviews
  for (const slug of Object.keys(foodDocs)) {
    const f = foodDocs[slug];
    const revs = await Review.find({ food: f._id, isApproved: true });
    if (revs.length > 0) {
      const avg = revs.reduce((s, r) => s + r.rating, 0) / revs.length;
      await Food.findByIdAndUpdate(f._id, {
        ratingAverage: Math.round(avg * 10) / 10,
        ratingCount: revs.length,
      });
    }
  }

  // Seed historical sample orders if none exist (for analytics & tracking demos)
  const existingOrders = await Order.countDocuments();
  if (existingOrders === 0) {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const sampleOrders = [
      {
        orderNumber: 'BB-261229-1041',
        user: customer._id,
        items: [
          {
            food: foodDocs['hyderabadi-chicken-dum-biryani']._id,
            name: foodDocs['hyderabadi-chicken-dum-biryani'].name,
            image: foodDocs['hyderabadi-chicken-dum-biryani'].image,
            isVeg: false,
            basePrice: 380,
            unitPrice: 425,
            quantity: 1,
            lineTotal: 425,
            selectedOptions: [{ group: 'Portion Size', choice: 'Regular (550g)', priceDelta: 0 }],
            selectedAddOns: [{ name: 'Burhani Garlic Raita', price: 45 }],
          },
          {
            food: foodDocs['flaky-punjabi-potato-samosas']._id,
            name: foodDocs['flaky-punjabi-potato-samosas'].name,
            image: foodDocs['flaky-punjabi-potato-samosas'].image,
            isVeg: true,
            basePrice: 160,
            unitPrice: 160,
            quantity: 1,
            lineTotal: 160,
          },
        ],
        customerDetails: { name: customer.name, email: customer.email, phone: customer.phone },
        deliveryAddress: customer.addresses[0],
        pricing: { subtotal: 585, deliveryFee: 40, tax: 29.25, discount: 0, total: 654.25 },
        payment: { method: 'COD', status: 'Pending' },
        status: 'Preparing food',
        statusHistory: [
          { status: 'Order placed', note: 'Order received by BiteBox kitchen.', updatedAt: new Date(now - 30 * 60 * 1000) },
          { status: 'Order confirmed', note: 'Kitchen accepted your order.', updatedAt: new Date(now - 22 * 60 * 1000) },
          { status: 'Preparing food', note: 'Chef is freshly preparing your dishes.', updatedAt: new Date(now - 10 * 60 * 1000) },
        ],
        createdAt: new Date(now - 30 * 60 * 1000),
      },
      {
        orderNumber: 'BB-261228-2092',
        user: customer2._id,
        items: [
          {
            food: foodDocs['wood-fired-margherita-classica']._id,
            name: foodDocs['wood-fired-margherita-classica'].name,
            image: foodDocs['wood-fired-margherita-classica'].image,
            isVeg: true,
            basePrice: 420,
            unitPrice: 420,
            quantity: 2,
            lineTotal: 840,
          },
        ],
        customerDetails: { name: customer2.name, email: customer2.email, phone: customer2.phone },
        deliveryAddress: customer2.addresses[0],
        pricing: { subtotal: 840, deliveryFee: 0, tax: 37, discount: 100, total: 777 },
        couponCode: 'FEAST100',
        payment: { method: 'RAZORPAY', status: 'Paid', paidAt: new Date(now - 1 * day) },
        status: 'Delivered',
        statusHistory: [
          { status: 'Order placed', note: 'Order received.', updatedAt: new Date(now - 1 * day - 50 * 60 * 1000) },
          { status: 'Order confirmed', note: 'Confirmed.', updatedAt: new Date(now - 1 * day - 40 * 60 * 1000) },
          { status: 'Preparing food', note: 'Baking sourdough crust.', updatedAt: new Date(now - 1 * day - 25 * 60 * 1000) },
          { status: 'Out for delivery', note: 'Rider picked up your order.', updatedAt: new Date(now - 1 * day - 12 * 60 * 1000) },
          { status: 'Delivered', note: 'Delivered safely.', updatedAt: new Date(now - 1 * day) },
        ],
        createdAt: new Date(now - 1 * day),
      },
      {
        orderNumber: 'BB-261226-3180',
        user: customer._id,
        items: [
          {
            food: foodDocs['old-delhi-butter-chicken-naan']._id,
            name: foodDocs['old-delhi-butter-chicken-naan'].name,
            image: foodDocs['old-delhi-butter-chicken-naan'].image,
            isVeg: false,
            basePrice: 390,
            unitPrice: 390,
            quantity: 2,
            lineTotal: 780,
          },
          {
            food: foodDocs['saffron-gulab-jamun-dark-tart-duo']._id,
            name: foodDocs['saffron-gulab-jamun-dark-tart-duo'].name,
            image: foodDocs['saffron-gulab-jamun-dark-tart-duo'].image,
            isVeg: true,
            basePrice: 240,
            unitPrice: 240,
            quantity: 1,
            lineTotal: 240,
          },
        ],
        customerDetails: { name: customer.name, email: customer.email, phone: customer.phone },
        deliveryAddress: customer.addresses[0],
        pricing: { subtotal: 1020, deliveryFee: 0, tax: 46, discount: 100, total: 966 },
        couponCode: 'FEAST100',
        payment: { method: 'COD', status: 'Paid', paidAt: new Date(now - 3 * day) },
        status: 'Delivered',
        statusHistory: [
          { status: 'Order placed', updatedAt: new Date(now - 3 * day - 45 * 60 * 1000) },
          { status: 'Delivered', note: 'Completed.', updatedAt: new Date(now - 3 * day) },
        ],
        createdAt: new Date(now - 3 * day),
      },
      {
        orderNumber: 'BB-261224-4412',
        user: customer2._id,
        items: [
          {
            food: foodDocs['wok-chilli-garlic-noodles-dim-sum']._id,
            name: foodDocs['wok-chilli-garlic-noodles-dim-sum'].name,
            image: foodDocs['wok-chilli-garlic-noodles-dim-sum'].image,
            isVeg: true,
            basePrice: 310,
            unitPrice: 310,
            quantity: 2,
            lineTotal: 620,
          },
        ],
        customerDetails: { name: customer2.name, email: customer2.email, phone: customer2.phone },
        deliveryAddress: customer2.addresses[0],
        pricing: { subtotal: 620, deliveryFee: 0, tax: 31, discount: 0, total: 651 },
        payment: { method: 'COD', status: 'Paid', paidAt: new Date(now - 5 * day) },
        status: 'Delivered',
        statusHistory: [{ status: 'Delivered', note: 'Delivered.', updatedAt: new Date(now - 5 * day) }],
        createdAt: new Date(now - 5 * day),
      },
      {
        orderNumber: 'BB-261221-5108',
        user: customer._id,
        items: [
          {
            food: foodDocs['brioche-cheddar-smash-burger']._id,
            name: foodDocs['brioche-cheddar-smash-burger'].name,
            image: foodDocs['brioche-cheddar-smash-burger'].image,
            isVeg: false,
            basePrice: 295,
            unitPrice: 385,
            quantity: 2,
            lineTotal: 770,
          },
        ],
        customerDetails: { name: customer.name, email: customer.email, phone: customer.phone },
        deliveryAddress: customer.addresses[0],
        pricing: { subtotal: 770, deliveryFee: 0, tax: 38.5, discount: 0, total: 808.5 },
        payment: { method: 'COD', status: 'Paid', paidAt: new Date(now - 8 * day) },
        status: 'Delivered',
        statusHistory: [{ status: 'Delivered', note: 'Delivered.', updatedAt: new Date(now - 8 * day) }],
        createdAt: new Date(now - 8 * day),
      },
    ];
    await Order.insertMany(sampleOrders);
  }

  console.log('BiteBox seed complete!');
  console.log(`Admin login:    ${env.seedAdmin.email} / ${env.seedAdmin.password}`);
  console.log('Customer login: ananya@example.com / Password@123');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
