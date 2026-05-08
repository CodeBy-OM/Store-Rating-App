import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { validateName, validateEmail, validatePassword, validateAddress } from '../utils/validators';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      address: validateAddress(form.address),
    };
    setErrors(e);
    return !Object.values(e).some(Boolean);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      navigate('/login', { state: { success: 'Registration successful! Please login.' } });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type = 'text', placeholder = '') => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        className={`form-input${errors[name] ? ' error' : ''}`}
        type={type}
        name={name}
        placeholder={placeholder}
        value={form[name]}
        onChange={handleChange}
      />
      {errors[name] && <div className="form-error">{errors[name]}</div>}
    </div>
  );

  return (
    <div className="auth-page">
      <div className="auth-box">
        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Join StoreRate and start exploring stores</p>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit}>
          {field('name', 'Full Name', 'text', 'Min 20, Max 60 characters')}
          {field('email', 'Email', 'email', 'you@example.com')}
          {field('password', 'Password', 'password', '8–16 chars, uppercase + special char')}
          <div className="form-group">
            <label className="form-label">Address <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
            <textarea
              className={`form-input${errors.address ? ' error' : ''}`}
              name="address"
              placeholder="Your address (max 400 characters)"
              value={form.address}
              onChange={handleChange}
              rows={3}
              style={{ resize: 'vertical' }}
            />
            {errors.address && <div className="form-error">{errors.address}</div>}
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
