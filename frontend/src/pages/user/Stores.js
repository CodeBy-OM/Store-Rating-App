import React, { useEffect, useState, useCallback } from 'react';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ by: 'name', order: 'ASC' });
  const [ratingModal, setRatingModal] = useState(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy: sort.by, sortOrder: sort.order };
      const res = await api.get('/stores', { params });
      setStores(res.data);
    } catch { } finally { setLoading(false); }
  }, [filters, sort]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const openRatingModal = (store) => {
    setRatingModal(store);
    setRatingValue(store.user_rating || 0);
    setMessage('');
  };

  const submitRating = async () => {
    if (!ratingValue) return;
    setSubmitting(true);
    try {
      await api.post(`/stores/${ratingModal.id}/rating`, { rating: ratingValue });
      setMessage('Rating submitted!');
      await fetchStores();
      setTimeout(() => setRatingModal(null), 1000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to submit rating.');
    } finally { setSubmitting(false); }
  };

  const handleSort = (key) => {
    setSort(s => ({ by: key, order: s.by === key && s.order === 'ASC' ? 'DESC' : 'ASC' }));
  };

  return (
    <div>
      <div className="page-header">
        <h1>Browse Stores</h1>
        <p>Discover and rate stores on the platform</p>
      </div>

      <div className="filter-bar">
        <input className="form-input" placeholder="Search by name..." value={filters.name}
          onChange={e => setFilters(f => ({ ...f, name: e.target.value }))} style={{ maxWidth: 220 }} />
        <input className="form-input" placeholder="Search by address..." value={filters.address}
          onChange={e => setFilters(f => ({ ...f, address: e.target.value }))} style={{ maxWidth: 220 }} />
        <select className="form-select" value={sort.by} onChange={e => setSort(s => ({ ...s, by: e.target.value }))} style={{ maxWidth: 180 }}>
          <option value="name">Sort by Name</option>
          <option value="address">Sort by Address</option>
          <option value="avg_rating">Sort by Rating</option>
        </select>
        <button className="btn btn-outline btn-sm" onClick={() => setSort(s => ({ ...s, order: s.order === 'ASC' ? 'DESC' : 'ASC' }))}>
          {sort.order === 'ASC' ? '↑ ASC' : '↓ DESC'}
        </button>
        <button className="btn btn-primary btn-sm" onClick={fetchStores}>Search</button>
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div>
        : stores.length === 0 ? (
          <div className="empty-state">
            <h3>No stores found</h3>
            <p>Try adjusting your search filters</p>
          </div>
        ) : (
          <div className="store-grid">
            {stores.map(store => (
              <div key={store.id} className="store-card">
                <div className="store-name">{store.name}</div>
                <div className="store-address">📍 {store.address || 'Address not available'}</div>

                <div className="store-ratings">
                  <div className="avg-rating">
                    <span>★</span>
                    <span style={{ fontWeight: 700 }}>{store.avg_rating || 'N/A'}</span>
                    <span style={{ color: 'var(--text-3)', fontSize: '0.8rem' }}>({store.total_ratings || 0} ratings)</span>
                  </div>
                  {store.user_rating && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>
                      Your rating: <span style={{ color: 'var(--gold)', fontWeight: 600 }}>★ {store.user_rating}</span>
                    </div>
                  )}
                </div>

                <button className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={() => openRatingModal(store)}>
                  {store.user_rating ? '✏️ Modify Rating' : '⭐ Rate Store'}
                </button>
              </div>
            ))}
          </div>
        )
      }

      {ratingModal && (
        <div className="modal-overlay" onClick={() => setRatingModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{ratingModal.user_rating ? 'Update Rating' : 'Rate Store'}</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setRatingModal(null)}>✕</button>
            </div>
            <p style={{ marginBottom: 20, color: 'var(--text-2)' }}>{ratingModal.name}</p>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
              <StarRating value={ratingValue} onChange={setRatingValue} size="2.5rem" />
            </div>
            {message && <div className={`alert ${message.includes('submitted') ? 'alert-success' : 'alert-error'}`}>{message}</div>}
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" onClick={submitRating} disabled={!ratingValue || submitting} style={{ flex: 1, justifyContent: 'center' }}>
                {submitting ? 'Submitting...' : 'Submit Rating'}
              </button>
              <button className="btn btn-outline" onClick={() => setRatingModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
