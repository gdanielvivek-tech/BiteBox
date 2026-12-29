import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload } from 'lucide-react';
import api from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { Modal } from '../../components/ui/Modal';
import { Table } from '../../components/ui/Table';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { SearchInput } from '../../components/ui/SearchInput';
import { VegIndicator } from '../../components/food/VegIndicator';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, getErrorMessage } from '../../utils/format';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '',
  isVeg: true,
  isAvailable: true,
  isFeatured: false,
  isSeasonal: false,
  preparationTime: 25,
  servingSize: 'Serves 1',
  spiceLevel: 'Mild',
};

export function AdminFoodsPage() {
  const { showToast } = useToast();
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [foodRes, catRes] = await Promise.all([
        api.get(`/foods?limit=100${search ? `&search=${encodeURIComponent(search)}` : ''}`),
        api.get('/categories?all=true'),
      ]);
      setFoods(foodRes.data.foods || []);
      setCategories(catRes.data.categories || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadData, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (food) => {
    setEditing(food);
    setForm({
      name: food.name,
      description: food.description,
      price: food.price,
      category: food.category?._id || food.category || '',
      image: food.image,
      isVeg: food.isVeg,
      isAvailable: food.isAvailable,
      isFeatured: food.isFeatured,
      isSeasonal: food.isSeasonal,
      preparationTime: food.preparationTime || 25,
      servingSize: food.servingSize || 'Serves 1',
      spiceLevel: food.spiceLevel || 'Mild',
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (imageFile) fd.append('image', imageFile);

      if (editing) {
        await api.put(`/foods/${editing._id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Dish updated.');
      } else {
        await api.post('/foods', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Dish added to menu.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (food) => {
    try {
      await api.put(`/foods/${food._id}`, { isAvailable: !food.isAvailable });
      showToast(`${food.name} marked ${!food.isAvailable ? 'available' : 'unavailable'}.`);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (food) => {
    if (!window.confirm(`Delete "${food.name}" permanently?`)) return;
    try {
      await api.delete(`/foods/${food._id}`);
      showToast('Dish deleted.', 'info');
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Dish',
      render: (f) => (
        <div className="flex items-center gap-3">
          <img
            src={f.image}
            alt={f.name}
            className="h-11 w-14 rounded-[5px] border border-border object-cover"
          />
          <div>
            <div className="flex items-center gap-2">
              <VegIndicator isVeg={f.isVeg} />
              <span className="font-medium text-charcoal">{f.name}</span>
            </div>
            <p className="text-xs text-muted">{f.category?.name}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      render: (f) => <span className="font-medium">{formatCurrency(f.price)}</span>,
    },
    {
      key: 'flags',
      label: 'Highlights',
      render: (f) => (
        <div className="flex flex-wrap gap-1">
          {f.isFeatured && (
            <span className="rounded bg-forest/10 px-2 py-0.5 text-[11px] text-forest">Featured</span>
          )}
          {f.isSeasonal && (
            <span className="rounded bg-terracotta/12 px-2 py-0.5 text-[11px] text-terracotta-dark">
              Seasonal
            </span>
          )}
          {!f.isFeatured && !f.isSeasonal && <span className="text-xs text-muted">—</span>}
        </div>
      ),
    },
    {
      key: 'availability',
      label: 'Status',
      render: (f) => (
        <button type="button" onClick={() => toggleAvailability(f)} title="Click to toggle">
          <StatusBadge status={f.isAvailable ? 'Available' : 'Unavailable'} />
        </button>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (f) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEdit(f)}
            aria-label="Edit dish"
            className="rounded border border-border p-1.5 text-muted hover:bg-ivory hover:text-charcoal"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(f)}
            aria-label="Delete dish"
            className="rounded border border-border p-1.5 text-muted hover:bg-[#FAF1EE] hover:text-[#8E3B2B]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Menu Management</p>
          <h1 className="editorial-heading mt-1 text-3xl">Food Items</h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add New Dish
        </Button>
      </div>

      <SearchInput
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onClear={() => setSearch('')}
        placeholder="Search menu items..."
        className="max-w-sm"
      />

      {loading ? (
        <div className="py-12 text-center text-sm text-muted">Loading dishes...</div>
      ) : (
        <Table columns={columns} rows={foods} emptyMessage="No dishes found." />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Dish' : 'Add New Dish'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Dish Name"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <Select
              label="Category"
              required
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <Textarea
            label="Description"
            required
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Price (₹)"
              type="number"
              min="1"
              required
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            />
            <Input
              label="Prep Time (mins)"
              type="number"
              min="5"
              value={form.preparationTime}
              onChange={(e) => setForm((f) => ({ ...f, preparationTime: e.target.value }))}
            />
            <Select
              label="Spice Level"
              value={form.spiceLevel}
              onChange={(e) => setForm((f) => ({ ...f, spiceLevel: e.target.value }))}
            >
              <option value="None">None</option>
              <option value="Mild">Mild</option>
              <option value="Medium">Medium</option>
              <option value="Hot">Hot</option>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Image URL (or upload below)"
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              placeholder="/images/biryani.jpg or https://..."
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-charcoal">
                Upload Image (Cloudinary / Local)
              </label>
              <label className="flex h-11 cursor-pointer items-center gap-2 rounded-control border border-dashed border-border bg-ivory px-3.5 text-xs text-muted hover:border-forest">
                <Upload className="h-4 w-4 text-forest" />
                <span className="truncate">{imageFile ? imageFile.name : 'Choose JPG, PNG, WebP'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-2 text-sm">
            {[
              ['isVeg', 'Vegetarian'],
              ['isAvailable', 'Available'],
              ['isFeatured', 'Customer Favourite'],
              ['isSeasonal', 'Seasonal Special'],
            ].map(([key, label]) => (
              <label key={key} className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(form[key])}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.checked }))}
                  className="accent-forest"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Update Dish' : 'Create Dish'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
