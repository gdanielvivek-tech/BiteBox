import { Category } from '../models/Category.js';
import { Food } from '../models/Food.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === 'true' && req.user?.role === 'admin';
  const filter = includeInactive ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 });

  const counts = await Food.aggregate([
    { $match: { isAvailable: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  const data = categories.map((cat) => ({
    ...cat.toJSON(),
    itemCount: countMap.get(cat._id.toString()) || 0,
  }));

  res.json({ success: true, categories: data });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description = '', image = '', displayOrder = 0 } = req.body;
  if (!name?.trim()) {
    return res.status(400).json({ success: false, message: 'Category name is required.' });
  }
  const category = await Category.create({
    name: name.trim(),
    description: description.trim(),
    image,
    displayOrder: Number(displayOrder) || 0,
  });
  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found.' });
  }
  res.json({ success: true, category });
});
