import React, { useState, useEffect } from 'react';
import './App.css';

// ✅ SESUAIKAN dengan backend Anda (port 8081)
const API_BASE = 'http://localhost:8081/api';

function App() {
  const [page, setPage] = useState('login');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [activeTab, setActiveTab] = useState('services');
  
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  
  const [formData, setFormData] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [modalType, setModalType] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setPage('dashboard');
    }
  }, []);

  useEffect(() => {
    if (token && page === 'dashboard') {
      loadServices();
      loadOrders();
    }
  }, [token, page]);

  const notify = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 3000);
  };

  // ✅ API Call Helper dengan error handling yang lebih baik
  const apiCall = async (endpoint, method = 'GET', body = null) => {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    
    if (token) {
      options.headers.Authorization = `Bearer ${token}`;
    }
    
    if (body) {
      options.body = JSON.stringify(body);
    }

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, options);
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || `HTTP ${res.status}`);
      }
      
      return res.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  };

  // ===== AUTH FUNCTIONS =====
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // ✅ Gunakan endpoint /auth/login
      const data = await apiCall('/login', 'POST', formData);
      
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setPage('dashboard');
      notify('Login berhasil!');
      setFormData({});
    } catch (err) {
      notify('Login gagal! ' + err.message);
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiCall('/register', 'POST', formData);
      notify('Daftar berhasil! Silakan login.');
      setPage('login');
      setFormData({});
    } catch (err) {
      notify('Registrasi gagal! ' + err.message);
    }
    setLoading(false);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.clear();
    setPage('login');
    notify('Logout berhasil');
  };

  // ===== LOAD DATA =====
  const loadServices = async () => {
    try {
      const data = await apiCall('/services');
      setServices(data || []);
    } catch (err) {
      console.error('Error loading services:', err);
      notify('Gagal memuat layanan');
    }
  };

  const loadOrders = async () => {
    try {
      const data = await apiCall('/orders');
      setOrders(data || []);
    } catch (err) {
      console.error('Error loading orders:', err);
      notify('Gagal memuat pesanan');
    }
  };

  // ===== SERVICE FUNCTIONS =====
  const handleSaveService = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editItem) {
        await apiCall(`/services/${editItem.id}`, 'PUT', formData);
        notify('Layanan berhasil diupdate');
      } else {
        await apiCall('/services', 'POST', formData);
        notify('Layanan berhasil ditambahkan');
      }
      closeModal();
      loadServices();
    } catch (err) {
      notify('Gagal menyimpan layanan');
    }
    setLoading(false);
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Yakin hapus layanan ini?')) return;
    try {
      await apiCall(`/services/${id}`, 'DELETE');
      notify('Layanan berhasil dihapus');
      loadServices();
    } catch (err) {
      notify('Gagal menghapus layanan');
    }
  };

  // ===== ORDER FUNCTIONS =====
  const handleSaveOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editItem) {
        await apiCall(`/orders/${editItem.id}`, 'PUT', formData);
        notify('Pesanan berhasil diupdate');
      } else {
        await apiCall('/orders', 'POST', formData);
        notify('Pesanan berhasil dibuat');
      }
      closeModal();
      loadOrders();
    } catch (err) {
      notify('Gagal menyimpan pesanan');
    }
    setLoading(false);
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm('Yakin hapus pesanan ini?')) return;
    try {
      await apiCall(`/orders/${id}`, 'DELETE');
      notify('Pesanan berhasil dihapus');
      loadOrders();
    } catch (err) {
      notify('Gagal menghapus pesanan');
    }
  };

  // ===== MODAL FUNCTIONS =====
  const openModal = (type, item = null) => {
    setModalType(type);
    setEditItem(item);
    setFormData(item || {});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditItem(null);
    setFormData({});
  };

  // ===== RENDER AUTH PAGE =====
  if (page !== 'dashboard') {
    return (
      <div className="auth-page">
        {notification && <div className="notification">{notification}</div>}
        
        <div className="auth-box">
          <div className="auth-logo">🧺</div>
          <h1>{page === 'login' ? 'Login' : 'Daftar'}</h1>
          <p>Laundry Management System</p>

          <form onSubmit={page === 'login' ? handleLogin : handleRegister}>
            {page === 'register' && (
              
              <><div className="input-box">
                <label>Username *</label>
                <input
                  type="text"
                  value={formData.username || ''}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                  placeholder="Masukkan username" />
              </div>
              <div className="input-box">
                  <label>Nama Lengkap *</label>
                  <input
                    type="text"
                    value={formData.full_name || ''}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    required
                    placeholder="Masukkan nama lengkap" />

                </div></>
            )}

            <div className="input-box">
              <label>Email *</label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
                placeholder="email@example.com"
              />
            </div>

            <div className="input-box">
              <label>Password *</label>
              <div className="password-input">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password || ''}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  required
                  placeholder="Minimal 6 karakter"
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="toggle-password"
                  title={showPassword ? 'Sembunyikan' : 'Tampilkan'}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Loading...' : (page === 'login' ? 'Login' : 'Daftar')}
            </button>
          </form>

          <p className="switch-page">
            {page === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
            <button 
              type="button"
              onClick={() => {
                setPage(page === 'login' ? 'register' : 'login');
                setFormData({});
              }}
            >
              {page === 'login' ? 'Daftar di sini' : 'Login di sini'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // ===== RENDER DASHBOARD =====
  return (
    <div className="dashboard">
      {notification && <div className="notification">{notification}</div>}

      <div className="sidebar">
        <div className="sidebar-header">
          <div className="logo">🧺 LaundryApp</div>
        </div>

        <nav>
          <button
            className={activeTab === 'services' ? 'active' : ''}
            onClick={() => setActiveTab('services')}
          >
            📦 Layanan
          </button>
          <button
            className={activeTab === 'orders' ? 'active' : ''}
            onClick={() => setActiveTab('orders')}
          >
            🛒 Pesanan
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div>
              <div className="name">{user?.name}</div>
              <div className="email">{user?.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </div>

      <div className="main-content">
        <div className="page-header">
          <div>
            <h1>{activeTab === 'services' ? 'Layanan' : 'Pesanan'}</h1>
            <p>Kelola {activeTab === 'services' ? 'layanan laundry' : 'pesanan pelanggan'}</p>
          </div>
          <button 
            className="btn-add"
            onClick={() => openModal(activeTab === 'services' ? 'service' : 'order')}
          >
            + Tambah
          </button>
        </div>

        {activeTab === 'services' && (
          <div className="grid">
            {services.map(service => (
              <div key={service.id} className="card">
                <h3>{service.name}</h3>
                <p>{service.description || '-'}</p>
                <div className="card-footer">
                  <span className="price">Rp {service.price?.toLocaleString()}</span>
                  <span className="duration">{service.duration} hari</span>
                </div>
                <div className="card-actions">
                  <button onClick={() => openModal('service', service)}>Edit</button>
                  <button onClick={() => handleDeleteService(service.id)} className="danger">
                    Hapus
                  </button>
                </div>
              </div>
            ))}
            {services.length === 0 && (
              <p className="empty">Belum ada layanan. Klik tombol "+ Tambah" untuk menambahkan.</p>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Layanan</th>
                  <th>Jumlah</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(orders) && orders.map(order => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.service_name}</td>
                    <td>{order.quantity}x</td>
                    <td>Rp {order.total_price?.toLocaleString()}</td>
                    <td><span className={`badge ${order.status}`}>{order.status}</span></td>
                    <td>{new Date(order.created_at).toLocaleDateString('id-ID')}</td>
                    <td>
                      <button onClick={() => openModal('order', order)} className="btn-sm">
                        Edit
                      </button>
                      <button onClick={() => handleDeleteOrder(order.id)} className="btn-sm danger">
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
              <p className="empty">Belum ada pesanan. Klik tombol "+ Tambah" untuk membuat pesanan.</p>
            )}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editItem ? 'Edit' : 'Tambah'} {modalType === 'service' ? 'Layanan' : 'Pesanan'}</h2>
              <button onClick={closeModal}>×</button>
            </div>

            <form onSubmit={modalType === 'service' ? handleSaveService : handleSaveOrder}>
              {modalType === 'service' ? (
                <>
                  <div className="input-box">
                    <label>Nama Layanan *</label>
                    <input
                      type="text"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                      placeholder="Contoh: Cuci Kering"
                    />
                  </div>
                  <div className="input-box">
                    <label>Deskripsi</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      rows={3}
                      placeholder="Deskripsi layanan (opsional)"
                    />
                  </div>
                  <div className="input-row">
                    <div className="input-box">
                      <label>Harga (Rp) *</label>
                      <input
                        type="number"
                        value={formData.price || ''}
                        onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                        required
                        min="0"
                        placeholder="50000"
                      />
                    </div>
                    <div className="input-box">
                      <label>Durasi (hari) *</label>
                      <input
                        type="number"
                        value={formData.duration || ''}
                        onChange={(e) => setFormData({...formData, duration: Number(e.target.value)})}
                        required
                        min="1"
                        placeholder="3"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {!editItem ? (
                    <>
                      <div className="input-box">
                        <label>Layanan *</label>
                        <select
                          value={formData.service_id || ''}
                          onChange={(e) => setFormData({...formData, service_id: Number(e.target.value)})}
                          required
                        >
                          <option value="">Pilih Layanan</option>
                          {services.map(s => (
                            <option key={s.id} value={s.id}>
                              {s.name} - Rp {s.price?.toLocaleString()}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="input-box">
                        <label>Jumlah *</label>
                        <input
                          type="number"
                          value={formData.quantity || ''}
                          onChange={(e) => setFormData({...formData, quantity: Number(e.target.value)})}
                          min="1"
                          required
                          placeholder="1"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="input-box">
                      <label>Status *</label>
                      <select
                        value={formData.status || ''}
                        onChange={(e) => setFormData({...formData, status: e.target.value})}
                        required
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  )}
                </>
              )}

              <div className="modal-actions">
                <button type="button" onClick={closeModal} className="btn-secondary">
                  Batal
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;