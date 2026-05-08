import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import SortableTable from '../../components/SortableTable';

const COLUMNS = [
  { key: 'name', label: 'Store Name' },
  { key: 'email', label: 'Email' },
  { key: 'address', label: 'Address' },
  { key: 'avg_rating', label: 'Avg Rating' },
  { key: 'owner_name', label: 'Owner', sortable: false },
];

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sort, setSort] = useState({ by: 'name', order: 'ASC' });

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy: sort.by, sortOrder: sort.order };
      const res = await api.get('/admin/stores', { params });
      setStores(res.data);
    } catch { } finally { setLoading(false); }
  }, [filters, sort]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const handleSort = (key) => {
    setSort(s => ({ by: key, order: s.by === key && s.order === 'ASC' ? 'DESC' : 'ASC' }));
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Stores</h1>
          <p>All registered stores on the platform</p>
        </div>
        <Link to="/admin/stores/add" className="btn btn-primary">🏬 Add Store</Link>
      </div>

      <div className="filter-bar">
        {['name', 'email', 'address'].map(f => (
          <input key={f} className="form-input" name={f} placeholder={`Filter by ${f}`}
            value={filters[f]} onChange={(e) => setFilters(p => ({ ...p, [e.target.name]: e.target.value }))}
            style={{ maxWidth: 200 }} />
        ))}
        <button className="btn btn-outline btn-sm" onClick={fetchStores}>Search</button>
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> : (
        <SortableTable
          columns={COLUMNS}
          data={stores}
          sortBy={sort.by}
          sortOrder={sort.order}
          onSort={handleSort}
          renderRow={(store) => (
            <tr key={store.id}>
              <td style={{ fontWeight: 600 }}>{store.name}</td>
              <td>{store.email}</td>
              <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{store.address || '—'}</td>
              <td>
                {store.avg_rating
                  ? <span style={{ color: 'var(--gold)', fontWeight: 600 }}>★ {store.avg_rating} <span style={{ color: 'var(--text-3)', fontWeight: 400, fontSize: '0.8rem' }}>({store.total_ratings})</span></span>
                  : <span style={{ color: 'var(--text-3)' }}>No ratings</span>
                }
              </td>
              <td>{store.owner_name || <span style={{ color: 'var(--text-3)' }}>Unassigned</span>}</td>
            </tr>
          )}
        />
      )}
    </div>
  );
}
