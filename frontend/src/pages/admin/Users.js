import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import SortableTable from '../../components/SortableTable';
import StarRating from '../../components/StarRating';

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'address', label: 'Address' },
  { key: 'role', label: 'Role' },
  { key: 'avgRating', label: 'Avg Rating', sortable: false },
];

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState({ by: 'name', order: 'ASC' });
  const [selected, setSelected] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy: sort.by, sortOrder: sort.order };
      const res = await api.get('/admin/users', { params });
      setUsers(res.data);
    } catch { } finally { setLoading(false); }
  }, [filters, sort]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleSort = (key) => {
    setSort(s => ({ by: key, order: s.by === key && s.order === 'ASC' ? 'DESC' : 'ASC' }));
  };

  const handleFilterChange = (e) => setFilters(f => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Users</h1>
          <p>Manage all platform users</p>
        </div>
        <Link to="/admin/users/add" className="btn btn-primary">➕ Add User</Link>
      </div>

      <div className="filter-bar">
        {['name', 'email', 'address'].map(f => (
          <input key={f} className="form-input" name={f} placeholder={`Filter by ${f}`}
            value={filters[f]} onChange={handleFilterChange} style={{ maxWidth: 200 }} />
        ))}
        <select className="form-select" name="role" value={filters.role} onChange={handleFilterChange} style={{ maxWidth: 160 }}>
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="owner">Store Owner</option>
        </select>
        <button className="btn btn-outline btn-sm" onClick={fetchUsers}>Search</button>
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> : (
        <SortableTable
          columns={COLUMNS}
          data={users}
          sortBy={sort.by}
          sortOrder={sort.order}
          onSort={handleSort}
          renderRow={(user) => (
            <tr key={user.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(user)}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.address || '—'}</td>
              <td><span className={`badge badge-${user.role}`}>{user.role}</span></td>
              <td>{user.role === 'owner' && user.avgRating ? <span style={{ color: 'var(--gold)' }}>★ {user.avgRating}</span> : '—'}</td>
            </tr>
          )}
        />
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">User Details</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setSelected(null)}>✕</button>
            </div>
            {[
              ['Name', selected.name],
              ['Email', selected.email],
              ['Address', selected.address || 'N/A'],
              ['Role', selected.role],
              ...(selected.role === 'owner' ? [['Avg Store Rating', selected.avgRating ? `★ ${selected.avgRating}` : 'No ratings yet']] : []),
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', gap: 16, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ width: 120, color: 'var(--text-3)', fontSize: '0.85rem', flexShrink: 0 }}>{label}</span>
                <span style={{ fontWeight: 500 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
