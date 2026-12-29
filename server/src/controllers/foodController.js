import { Food } from '../models/Food.js';
import { Category } from '../models/Category.js';
import { Review } from '../models/Review.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { saveUploadedImage } from '../middleware/upload.js';

export const getFoods = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    isVeg,
    minPrice,
    maxPrice,
    available,
    featured,
    seasonal,
    sort = 'popular',
    page = 1,
    limit = 50,
  } = req.query;

  const filter = {};

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
    ];
  }

  if (category && category !== 'all') {
    const catDoc = await Category.findOne({
      $or: [{ slug: category }, ...(category.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: category }] : [])],
    });
    if (catDoc) {
      filter.category = catDoc._id;
    } else {
      return res.json({ success: true, foods: [], total: 0, page: 1, totalPages: 0 });
    }
  }

  if (isVeg === 'true') filter.isVeg = true;
  if (isVeg === 'false') filter.isVeg = false;
  if (available === 'true') filter.isAvailable = true;
  if (available === 'false') filter.isAvailable = false;
  if (featured === 'true') filter.isFeatured = true;
  if (seasonal === 'true') filter.isSeasonal = true;

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== '' && minPrice !== undefined) filter.price.$gte = Number(minPrice);
    if (maxPrice !== '' && maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
    if (Object.keys(filter.price).length === 0) delete filter.price;
  }

  let sortOption = { orderCount: -1, ratingAverage: -1, createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  else if (sort === 'price_desc') sortOption = { price: -1 };
  else if (sort === 'rating') sortOption = { ratingAverage: -1, ratingCount: -1 };
  else if (sort === 'newest') sortOption = { createdAt: -1 };
  else if (sort === 'name') sortOption = { name: 1 };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));

  const [foods, total] = await Promise.all([
    Food.find(filter)
      .populate('category', 'name slug')
      .sort(sortOption)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Food.countDocuments(filter),
  ]);

  res.json({
    success: true,
    foods,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum),
  });
});

export const getFoodByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? { _id: idOrSlug } : { slug: idOrSlug };

  const food = await Food.findOne(query).populate('category', 'name slug description');
  if (!food) {
    return res.status(404).json({ success: false, message: 'Dish not found.' });
  }

  const [relatedFoods, reviews] = await Promise.all([
    Food.find({
      category: food.category._id,
      _id: { $ne: food._id },
      isAvailable: true,
    })
      .populate('category', 'name slug')
      .sort({ orderCount: -1 })
      .limit(4),
    Review.find({ food: food._id, isApproved: true })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(12),
  ]);

  res.json({ success: true, food, relatedFoods, reviews });
});

export const uploadFoodImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please select an image file to upload.' });
  }
  const uploaded = await saveUploadedImage(req.file, req);
  res.json({ success: true, image: uploaded });
});

export const createFood = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    category,
    image,
    isVeg = true,
    isAvailable = true,
    isFeatured = false,
    isSeasonal = false,
    preparationTime = 25,
    servingSize = 'Serves 1',
    spiceLevel = 'Mild',
    customizations = [],
    addOns = [],
  } = req.body;

  let finalImage = image;
  let imagePublicId = '';

  if (req.file) {
    const uploaded = await saveUploadedImage(req.file, req);
    finalImage = uploaded.url;
    imagePublicId = uploaded.publicId;
  }

  if (!finalImage) {
    return res.status(400).json({ success: false, message: 'Food image URL or upload is required.' });
  }

  const food = await Food.create({
    name,
    description,
    price: Number(price),
    category,
    image: finalImage,
    imagePublicId,
    isVeg: isVeg === true || isVeg === 'true',
    isAvailable: isAvailable === true || isAvailable === 'true',
    isFeatured: isFeatured === true || isFeatured === 'true',
    isSeasonal: isSeasonal === true || isSeasonal === 'true',
    preparationTime: Number(preparationTime) || 25,
    servingSize,
    spiceLevel,
    customizations: typeof customizations === 'string' ? JSON.parse(customizations) : customizations,
    addOns: typeof addOns === 'string' ? JSON.parse(addOns) : addOns,
  });

  await food.populate('category', 'name slug');
  res.status(201).json({ success: true, message: 'Dish created successfully.', food });
});

export const updateFood = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) {
    return res.status(404).json({ success: false, message: 'Dish not found.' });
  }

  const updatable = [
    'name',
    'description',
    'price',
    'category',
    'image',
    'isVeg',
    'isAvailable',
    'isFeatured',
    'isSeasonal',
    'preparationTime',
    'servingSize',
    'spiceLevel',
    'customizations',
    'addOns',
  ];

  updatable.forEach((field) => {
    if (req.body[field] !== undefined) {
      if (field === 'price' || field === 'preparationTime') {
        food[field] = Number(req.body[field]);
      } else if (['isVeg', 'isAvailable', 'isFeatured', 'isSeasonal'].includes(field)) {
        food[field] = req.body[field] === true || req.body[field] === 'true';
      } else if (['customizations', 'addOns'].includes(field) && typeof req.body[field] === 'string') {
        food[field] = JSON.parse(req.body[field]);
      } else {
        food[field] = req.body[field];
      }
    }
  });

  if (req.file) {
    const uploaded = await saveUploadedImage(req.file, req);
    food.image = uploaded.url;
    food.imagePublicId = uploaded.publicId;
  }

  await food.save();
  await food.populate('category', 'name slug');
  res.json({ success: true, message: 'Dish updated.', food });
});

export const deleteFood = asyncHandler(async (req, res) => {
  const food = await Food.findByIdAndDelete(req.params.id);
  if (!food) {
    return res.status(404).json({ success: false, message: 'Dish not found.' });
  }
  res.json({ success: true, message: 'Dish deleted successfully.' });
});
