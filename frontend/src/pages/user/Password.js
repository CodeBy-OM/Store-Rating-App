import React, { useState } from 'react';
import api from '../../utils/api';
import { validatePassword } from '../../utils/validators';

export default function UserPassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.currentPassword) e.currentPassword = 'Current password is required.';
    const pwErr = validatePassword(form.newPassword);
    if (pwErr) e.newPassword = pwErr;
    if (form.newPassword !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!validate()) return;
    setLoading(true);
    try {
      await api.put('/auth/password', { currentPassword: form.currentPassword, password: form.newPassword });
      setMessage('success:Password updated successfully!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMessage('error:' + (err.response?.data?.message || 'Failed to update password.'));
    } finally { setLoading(false); }
  };

  const isSuccess = message.startsWith('success:');
  const msg = message.replace(/^(success|error):/, '');

  return (
    <div style={{ maxWidth: 480 }}>
      <div className="page-header">
        <h1>Change Password</h1>
        <p>Update your account password</p>
      </div>

      <div className="card">
        {message && <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        <form onSubmit={handleSubmit}>
          {[
            { name: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
            { name: 'newPassword', label: 'New Password', placeholder: '8–16 chars, uppercase + special char' },
            { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Repeat new password' },
          ].map(({ name, label, placeholder }) => (
            <div className="form-group" key={name}>
              <label className="form-label">{label}</label>
              <input className={`form-input${errors[name] ? ' error' : ''}`} type="password"
                name={name} placeholder={placeholder} value={form[name]}
                onChange={e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))} />
              {errors[name] && <div className="form-error">{errors[name]}</div>}
            </div>
          ))}

          <div style={{ marginTop: 8, padding: 12, background: 'var(--bg-3)', borderRadius: 8, fontSize: '0.8rem', color: 'var(--text-3)', marginBottom: 16 }}>
            Password must be 8–16 characters, include at least one uppercase letter and one special character.
          </div>

          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
