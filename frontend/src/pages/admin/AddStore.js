import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { validateName, validateEmail, validateAddress } from '../../utils/validators';

export default function AdminAddStore() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [owners, setOwners] = useState([]);

  useEffect(() => {
    api.get('/admin/users', { params: { role: 'owner' } }).then(r => setOwners(r.data)).catch(() => {});
  }, []);

  const validate = () => {
    const e = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
    };
    setErrors(e);
    return !Object.values(e).some(Boolean);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(''); setSuccess('');
    if (!validate()) return;
    setLoading(true);
    try {
      await api.post('/admin/stores', { ...form, owner_id: form.owner_id || null });
      setSuccess('Store created successfully!');
      setForm({ name: '', email: '', address: '', owner_id: '' });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to create store.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <div className="page-header">
        <h1>Add New Store</h1>
        <p>Register a new store on the platform</p>
      </div>

      <div className="card">
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          {[
            { name: 'name', label: 'Store Name', type: 'text', placeholder: 'Min 20, Max 60 characters' },
            { name: 'email', label: 'Store Email', type: 'email', placeholder: 'store@example.com' },
          ].map(({ name, label, type, placeholder }) => (
            <div className="form-group" key={name}>
              <label className="form-label">{label}</label>
              <input className={`form-input${errors[name] ? ' error' : ''}`} type={type}
                name={name} placeholder={placeholder} value={form[name]} onChange={handleChange} />
              {errors[name] && <div className="form-error">{errors[name]}</div>}
            </div>
          ))}

          <div className="form-group">
            <label className="form-label">Address <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
            <textarea className={`form-input${errors.address ? ' error' : ''}`} name="address"
              placeholder="Max 400 characters" value={form.address} onChange={handleChange} rows={3} style={{ resize: 'vertical' }} />
            {errors.address && <div className="form-error">{errors.address}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Store Owner <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
            <select className="form-select" name="owner_id" value={form.owner_id} onChange={handleChange}>
              <option value="">No owner assigned</option>
              {owners.map(o => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Store'}</button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/admin/stores')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
