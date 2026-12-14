
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Home, Plus, MapPin, BedDouble, Trash2,
  LogOut, LoaderCircle, Building2, MessageSquare,
  User, Mail, Phone, RefreshCw
} from 'lucide-react'
import './OwnerDashboard.css'

const API = 'http://localhost:5000/api'

function OwnerDashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('rentease_token')

  let user = {}
  try {
    user = JSON.parse(localStorage.getItem('rentease_user') || '{}')
  } catch {
    user = {}
  }

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [enquiries, setEnquiries] = useState([])
  const [enquiryLoading, setEnquiryLoading] = useState(true)
  const [enquiryError, setEnquiryError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const fetchProperties = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API}/properties/owner/my-properties`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load your properties.')
      }

      setProperties(data.properties || data.data?.properties || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchEnquiries = async () => {
    try {
      setEnquiryLoading(true)
      setEnquiryError('')

      const response = await fetch(`${API}/enquiries/owner`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load enquiries.')
      }

      setEnquiries(data.enquiries || [])
    } catch (err) {
      setEnquiryError(err.message || 'Unable to load enquiries.')
    } finally {
      setEnquiryLoading(false)
    }
  }

  useEffect(() => {
    if (!token || user.role !== 'owner') {
      navigate('/login')
      return
    }

    fetchProperties()
    fetchEnquiries()
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return

    try {
      const response = await fetch(`${API}/properties/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete property.')
      }

      setProperties((current) => current.filter((item) => item._id !== id))
    } catch (err) {
      alert(err.message)
    }
  }

  const handleStatusChange = async (enquiryId, status) => {
    try {
      setUpdatingId(enquiryId)

      const response = await fetch(
        `${API}/enquiries/owner/${enquiryId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update enquiry status.')
      }

      setEnquiries((current) =>
        current.map((item) =>
          item._id === enquiryId
            ? { ...item, status: data.enquiry.status }
            : item
        )
      )
    } catch (err) {
      alert(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  const logout = () => {
    localStorage.removeItem('rentease_token')
    localStorage.removeItem('rentease_user')
    navigate('/login')
  }

  return (
    <div className="owner-dashboard">
      <header className="dashboard-navbar">
        <Link to="/" className="dashboard-brand">
          <span className="dashboard-brand-icon"><Home size={22} /></span>
          Rent<span>Ease</span>
        </Link>

        <div className="dashboard-nav-right">
          <span>Welcome, {user.name || 'Owner'}</span>
          <button onClick={logout} className="dashboard-logout">
            <LogOut size={17} /> Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="dashboard-heading">
          <div>
            <span className="dashboard-eyebrow">OWNER WORKSPACE</span>
            <h1>My Dashboard</h1>
            <p>Manage your rental properties in one place.</p>
          </div>

          <button
            className="dashboard-add-button"
            onClick={() => navigate('/owner/add-property')}
          >
            <Plus size={19} /> Add Property
          </button>
        </section>

        <section className="dashboard-stat">
          <span className="dashboard-stat-icon"><Building2 size={24} /></span>
          <div>
            <strong>{properties.length}</strong>
            <span>My Listed Properties</span>
          </div>
        </section>

        {/* My Properties */}
        <section className="dashboard-listings">
          <h2>My Properties</h2>

          {loading ? (
            <div className="dashboard-message">
              <LoaderCircle className="loading-spinner" size={28} />
              <p>Loading your properties...</p>
            </div>
          ) : error ? (
            <div className="dashboard-message error-message">
              <p>{error}</p>
              <button onClick={fetchProperties}>Try again</button>
            </div>
          ) : properties.length === 0 ? (
            <div className="dashboard-empty">
              <Building2 size={42} />
              <h3>No properties listed yet</h3>
              <p>Start by adding your first rental property.</p>
              <button
                className="dashboard-add-button"
                onClick={() => navigate('/owner/add-property')}
              >
                <Plus size={18} /> Add your first property
              </button>
            </div>
          ) : (
            <div className="dashboard-property-grid">
              {properties.map((property) => (
                <article className="dashboard-property-card" key={property._id}>
                  <img
                    src={property.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85'}
                    alt={property.title}
                  />

                  <div className="dashboard-property-info">
                    <span className="dashboard-status">
                      {property.availability || 'Available'}
                    </span>

                    <h3>{property.title}</h3>

                    <p>
                      <MapPin size={15} />
                      {property.locality}, {property.city}
                    </p>

                    <div className="dashboard-property-meta">
                      <span><BedDouble size={15} /> {property.bedrooms} BHK</span>
                      <span>{property.propertyType}</span>
                    </div>

                    <strong className="dashboard-rent">
                      ₹{Number(property.monthlyRent || 0).toLocaleString('en-IN')}
                      <small> / month</small>
                    </strong>

                    <button
                      className="dashboard-delete-button"
                      onClick={() => handleDelete(property._id)}
                    >
                      <Trash2 size={16} /> Delete Property
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Received Enquiries */}
        <section className="dashboard-listings" style={{ marginTop: 45 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 20,
          }}>
            <div>
              <h2>
                <MessageSquare
                  size={22}
                  style={{ verticalAlign: 'middle', marginRight: 9 }}
                />
                Received Enquiries
              </h2>
              <p style={{ color: '#777', marginTop: 7 }}>
                View and manage enquiries from interested tenants.
              </p>
            </div>

            <button
              onClick={fetchEnquiries}
              disabled={enquiryLoading}
              style={{
                padding: '10px 15px',
                border: '1px solid #ddd',
                borderRadius: 8,
                background: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 7,
              }}
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          <div className="dashboard-stat" style={{ marginBottom: 22 }}>
            <span className="dashboard-stat-icon">
              <MessageSquare size={24} />
            </span>
            <div>
              <strong>{enquiries.length}</strong>
              <span>Total Received Enquiries</span>
            </div>
          </div>

          {enquiryLoading ? (
            <div className="dashboard-message">
              <LoaderCircle className="loading-spinner" size={28} />
              <p>Loading received enquiries...</p>
            </div>
          ) : enquiryError ? (
            <div className="dashboard-message error-message">
              <p>{enquiryError}</p>
              <button onClick={fetchEnquiries}>Try again</button>
            </div>
          ) : enquiries.length === 0 ? (
            <div className="dashboard-empty">
              <MessageSquare size={42} />
              <h3>No enquiries received yet</h3>
              <p>Tenant enquiries about your properties will appear here.</p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 20,
            }}>
              {enquiries.map((enquiry) => (
                <article
                  key={enquiry._id}
                  style={{
                    padding: 22,
                    border: '1px solid #e5e7eb',
                    borderRadius: 14,
                    background: '#fff',
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}>
                    <span style={{
                      padding: '6px 11px',
                      borderRadius: 20,
                      background:
                        enquiry.status === 'Pending'
                          ? '#fff4d6'
                          : enquiry.status === 'Responded'
                            ? '#e2f5e9'
                            : '#eeeeee',
                      color:
                        enquiry.status === 'Pending'
                          ? '#986b00'
                          : enquiry.status === 'Responded'
                            ? '#23865b'
                            : '#555',
                      fontSize: 12,
                      fontWeight: 600,
                    }}>
                      {enquiry.status}
                    </span>

                    <span style={{ fontSize: 12, color: '#888' }}>
                      {enquiry.createdAt
                        ? new Date(enquiry.createdAt).toLocaleDateString('en-IN')
                        : ''}
                    </span>
                  </div>

                  <h3 style={{ marginTop: 18 }}>
                    {enquiry.property?.title || 'Property'}
                  </h3>

                  <p style={{ color: '#777', marginTop: 5 }}>
                    <MapPin size={14} style={{ verticalAlign: 'middle' }} />
                    {' '}{enquiry.property?.locality}, {enquiry.property?.city}
                  </p>

                  <p style={{ marginTop: 8, color: '#23865b', fontWeight: 600 }}>
                    ₹{Number(enquiry.property?.monthlyRent || 0).toLocaleString('en-IN')}
                    {' / month'}
                  </p>

                  <div style={{
                    borderTop: '1px solid #eee',
                    marginTop: 17,
                    paddingTop: 15,
                  }}>
                    <p style={{ fontWeight: 600, marginBottom: 10 }}>
                      Tenant Details
                    </p>

                    <p style={{ marginBottom: 8 }}>
                      <User size={15} style={{ verticalAlign: 'middle' }} />
                      {' '}{enquiry.tenant?.name || 'Unknown tenant'}
                    </p>

                    <p style={{ marginBottom: 8, wordBreak: 'break-word' }}>
                      <Mail size={15} style={{ verticalAlign: 'middle' }} />
                      {' '}{enquiry.tenant?.email || 'Not available'}
                    </p>

                    <p>
                      <Phone size={15} style={{ verticalAlign: 'middle' }} />
                      {' '}{enquiry.tenant?.phone || 'Not available'}
                    </p>
                  </div>

                  <div style={{
                    marginTop: 17,
                    padding: 14,
                    background: '#f8f9fa',
                    borderRadius: 9,
                    lineHeight: 1.6,
                    wordBreak: 'break-word',
                  }}>
                    <strong>Tenant Message</strong>
                    <p style={{ marginTop: 7 }}>{enquiry.message}</p>
                  </div>

                  <label
                    htmlFor={`status-${enquiry._id}`}
                    style={{
                      display: 'block',
                      marginTop: 18,
                      marginBottom: 7,
                      fontWeight: 600,
                      fontSize: 13,
                    }}
                  >
                    Update Enquiry Status
                  </label>

                  <select
                    id={`status-${enquiry._id}`}
                    value={enquiry.status}
                    disabled={updatingId === enquiry._id}
                    onChange={(e) =>
                      handleStatusChange(enquiry._id, e.target.value)
                    }
                    style={{
                      width: '100%',
                      padding: 11,
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      background: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Responded">Responded</option>
                    <option value="Closed">Closed</option>
                  </select>

                  {updatingId === enquiry._id && (
                    <p style={{ fontSize: 12, marginTop: 8, color: '#777' }}>
                      Updating status...
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default OwnerDashboard
