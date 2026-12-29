import { useEffect, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { Table } from '../../components/ui/Table';
import { useToast } from '../../context/ToastContext';
import { formatDate, getErrorMessage } from '../../utils/format';

export function AdminReviewsPage() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reviews');
      setReviews(data.reviews || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleFeatured = async (rev) => {
    try {
      await api.patch(`/admin/reviews/${rev._id}`, { isFeaturedOnHome: !rev.isFeaturedOnHome });
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const remove = async (rev) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/admin/reviews/${rev._id}`);
      showToast('Review removed.', 'info');
      load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const columns = [
    {
      key: 'user',
      label: 'Customer',
      render: (r) => (
        <div>
          <p className="font-medium text-charcoal">{r.user?.name || 'Guest'}</p>
          <p className="text-xs text-muted">{formatDate(r.createdAt)}</p>
        </div>
      ),
    },
    { key: 'food', label: 'Dish', render: (r) => r.food?.name || '—' },
    {
      key: 'rating',
      label: 'Rating',
      render: (r) => (
        <span className="inline-flex items-center gap-1 font-medium">
          <Star className="h-3.5 w-3.5 fill-terracotta text-terracotta" />
          {r.rating}
        </span>
      ),
    },
    {
      key: 'comment',
      label: 'Comment',
      render: (r) => <p className="max-w-xs text-xs text-muted">{r.comment}</p>,
    },
    {
      key: 'featured',
      label: 'Homepage',
      render: (r) => (
        <button
          type="button"
          onClick={() => toggleFeatured(r)}
          className={`rounded border px-2.5 py-1 text-xs font-medium ${
            r.isFeaturedOnHome
              ? 'border-forest/25 bg-forest/10 text-forest'
              : 'border-border bg-ivory text-muted'
          }`}
        >
          {r.isFeaturedOnHome ? 'Featured' : 'Hidden'}
        </button>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (r) => (
        <button
          type="button"
          onClick={() => remove(r)}
          className="rounded border border-border p-1.5 text-muted hover:text-[#8E3B2B]"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Feedback</p>
        <h1 className="editorial-heading mt-1 text-3xl">Customer Reviews</h1>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted">Loading reviews...</div>
      ) : (
        <Table columns={columns} rows={reviews} emptyMessage="No customer reviews yet." />
      )}
    </div>
  );
}
