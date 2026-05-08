import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { validateName, validateEmail, validatePassword, validateAddress } from '../../utils/validators';

export default function AdminAddUser() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      address: validateAddress(form.address),
      role: !form.role ? 'Role is required.' : '',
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
      await api.post('/admin/users', form);
      setSuccess('User created successfully!');
      setForm({ name: '', email: '', password: '', address: '', role: 'user' });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to create user.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <div className="page-header">
        <h1>Add New User</h1>
        <p>Create admin, normal user, or store owner accounts</p>
      </div>

      <div className="card">
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          {[
            { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Min 20, Max 60 characters' },
            { name: 'email', label: 'Email', type: 'email', placeholder: 'user@example.com' },
            { name: 'password', label: 'Password', type: 'password', placeholder: '8–16 chars, uppercase + special char' },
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
            <label className="form-label">Role</label>
            <select className="form-select" name="role" value={form.role} onChange={handleChange}>
              <option value="user">Normal User</option>
              <option value="owner">Store Owner</option>
              <option value="admin">Administrator</option>
            </select>
            {errors.role && <div className="form-error">{errors.role}</div>}
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create User'}</button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/admin/users')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
