import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';
import SortableTable from '../../components/SortableTable';

const COLUMNS = [
  { key: 'name', label: 'User Name' },
  { key: 'email', label: 'Email' },
  { key: 'rating', label: 'Rating' },
  { key: 'updated_at', label: 'Rated On', sortable: false },
];

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ by: 'name', order: 'ASC' });

  useEffect(() => {
    api.get('/stores/owner/dashboard').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  const handleSort = (key) => {
    setSort(s => ({ by: key, order: s.by === key && s.order === 'ASC' ? 'DESC' : 'ASC' }));
  };

  const sortedRaters = data?.raters ? [...data.raters].sort((a, b) => {
    const v = (x) => x[sort.by] ?? '';
    return sort.order === 'ASC' ? (v(a) > v(b) ? 1 : -1) : (v(a) < v(b) ? 1 : -1);
  }) : [];

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  if (!data?.store) return (
    <div>
      <div className="page-header"><h1>My Store Dashboard</h1></div>
      <div className="empty-state">
        <h3>No store assigned</h3>
        <p>Contact the administrator to assign a store to your account.</p>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>My Store Dashboard</h1>
        <p>Overview of ratings for your store</p>
      </div>

      <div className="stats-grid" style={{ marginBottom: 32 }}>
        <div className="stat-card">
          <div className="stat-label">Average Rating</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
            <div className="stat-value">{data.avgRating ?? 'N/A'}</div>
            {data.avgRating && <StarRating value={Math.round(data.avgRating)} readonly size="1.5rem" />}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Ratings</div>
          <div className="stat-value">{data.raters.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Store Name</div>
          <div style={{ fontFamily: 'Syne', fontSize: '1.1rem', fontWeight: 700, marginTop: 8, color: 'var(--accent-2)' }}>
            {data.store.name}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Users Who Rated Your Store</h3>
        </div>
        {data.raters.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <h3>No ratings yet</h3>
            <p>Your store hasn't received any ratings yet.</p>
          </div>
        ) : (
          <SortableTable
            columns={COLUMNS}
            data={sortedRaters}
            sortBy={sort.by}
            sortOrder={sort.order}
            onSort={handleSort}
            renderRow={(rater) => (
              <tr key={rater.id}>
                <td style={{ fontWeight: 600 }}>{rater.name}</td>
                <td>{rater.email}</td>
                <td><StarRating value={rater.rating} readonly size="1rem" /> <span style={{ marginLeft: 4, color: 'var(--gold)', fontWeight: 600 }}>{rater.rating}/5</span></td>
                <td style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>{new Date(rater.updated_at).toLocaleDateString()}</td>
              </tr>
            )}
          />
        )}
      </div>
    </div>
  );
}
