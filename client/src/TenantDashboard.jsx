
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Home,
  LogOut,
  LoaderCircle,
  MessageSquare,
  MapPin,
  CalendarDays,
  RefreshCw,
  Search,
  Heart,
  Trash2,
  ExternalLink,
  User,
  Phone,
  Mail,
} from 'lucide-react'

const API = 'http://localhost:5000/api'
const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'

function getFavoriteStorageKey(user) {
  const userId = user?._id || user?.id
  return `rentease_favorites_${userId || 'guest'}`
}

function readFavorites(user) {
  if (!user || user.role !== 'tenant') return []

  try {
    const saved = JSON.parse(
      localStorage.getItem(getFavoriteStorageKey(user)) || '[]'
    )
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function getPropertyImage(property) {
  const image = property?.images?.[0]

  if (!image) return FALLBACK_IMAGE
  if (image.startsWith('http')) return image

  return `http://localhost:5000${image.startsWith('/') ? '' : '/'}${image}`
}

function formatDate(date) {
  if (!date) return 'Date unavailable'

  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function TenantDashboard() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [enquiries, setEnquiries] = useState([])
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('rentease_token')
    const savedUser = localStorage.getItem('rentease_user')

    if (!token || !savedUser) {
      navigate('/login')
      return
    }

    try {
      const parsedUser = JSON.parse(savedUser)

      if (parsedUser.role !== 'tenant') {
        navigate('/login')
        return
      }

      setUser(parsedUser)
      setFavorites(readFavorites(parsedUser))
      fetchEnquiries(token)
    } catch {
      navigate('/login')
    }
  }, [navigate])

  const fetchEnquiries = async (token) => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API}/enquiries/tenant`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load enquiries')
      }

      setEnquiries(data.enquiries || [])
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    const token = localStorage.getItem('rentease_token')
    if (token) fetchEnquiries(token)
  }

  const handleRemoveFavorite = (propertyId) => {
    const updatedFavorites = favorites.filter(
      (property) => String(property._id || property.id) !== String(propertyId)
    )

    setFavorites(updatedFavorites)

    if (user) {
      localStorage.setItem(
        getFavoriteStorageKey(user),
        JSON.stringify(updatedFavorites)
      )
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('rentease_token')
    localStorage.removeItem('rentease_user')
    navigate('/login')
  }

  const statusStyle = (status) => {
    const styles = {
      Pending: {
        background: '#fff7e6',
        color: '#b7791f',
      },
      Responded: {
        background: '#e6f7ed',
        color: '#16804a',
      },
      Closed: {
        background: '#f1f2f4',
        color: '#667085',
      },
    }

    return styles[status] || styles.Pending
  }

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#f4f8f5',
      padding: '32px 5%',
      color: '#172b35',
    },
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '16px',
      marginBottom: '28px',
    },
    button: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      padding: '11px 16px',
      borderRadius: '9px',
      border: 'none',
      background: '#087f70',
      color: '#fff',
      fontWeight: 600,
      cursor: 'pointer',
      textDecoration: 'none',
    },
    card: {
      background: '#fff',
      border: '1px solid #e3ece6',
      borderRadius: '14px',
      padding: '20px',
      marginBottom: '16px',
    },
    sectionTitle: {
      fontSize: '21px',
      fontWeight: 700,
      margin: '0 0 18px',
    },
    muted: {
      color: '#74838b',
      fontSize: '14px',
    },
  }

  if (!user) {
    return (
      <div style={{ ...styles.page, display: 'grid', placeItems: 'center' }}>
        <LoaderCircle size={30} color="#087f70" />
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <div>
            <Link
              to="/"
              style={{
                color: '#087f70',
                textDecoration: 'none',
                fontWeight: 800,
                fontSize: '22px',
              }}
            >
              RentEase
            </Link>

            <h1 style={{ margin: '12px 0 4px', fontSize: '28px' }}>
              Tenant Dashboard
            </h1>

            <p style={styles.muted}>
              Welcome back, {user.name || 'Tenant'}!
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/properties" style={styles.button}>
              <Search size={17} />
              Browse Properties
            </Link>

            <button
              onClick={handleLogout}
              style={{
                ...styles.button,
                background: '#fff',
                color: '#d14343',
                border: '1px solid #f0dada',
              }}
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </header>

        {/* Dashboard Summary */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '16px',
            marginBottom: '30px',
          }}
        >
          <div style={styles.card}>
            <MessageSquare color="#087f70" size={25} />
            <h2 style={{ margin: '12px 0 4px' }}>{enquiries.length}</h2>
            <p style={styles.muted}>My Enquiries</p>
          </div>

          <div style={styles.card}>
            <Heart color="#e05270" size={25} />
            <h2 style={{ margin: '12px 0 4px' }}>{favorites.length}</h2>
            <p style={styles.muted}>Saved Properties</p>
          </div>
        </div>

        {/* Saved Properties */}
        <section style={{ marginBottom: '35px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <h2 style={styles.sectionTitle}>
              <Heart
                size={21}
                color="#e05270"
                style={{ verticalAlign: 'middle', marginRight: '8px' }}
              />
              Saved Properties
            </h2>

            <Link
              to="/properties"
              style={{
                color: '#087f70',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              Explore More →
            </Link>
          </div>

          {favorites.length === 0 ? (
            <div style={{ ...styles.card, textAlign: 'center', padding: '35px 20px' }}>
              <Heart size={38} color="#c4cfca" />
              <h3>No saved properties yet</h3>
              <p style={styles.muted}>
                Save properties using the heart icon while browsing.
              </p>
              <Link to="/properties" style={styles.button}>
                <Search size={17} />
                Find Properties
              </Link>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '18px',
              }}
            >
              {favorites.map((property) => {
                const propertyId = property._id || property.id

                return (
                  <div
                    key={propertyId}
                    style={{
                      ...styles.card,
                      padding: 0,
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={getPropertyImage(property)}
                      alt={property.title || 'Saved property'}
                      onError={(event) => {
                        event.currentTarget.src = FALLBACK_IMAGE
                      }}
                      style={{
                        width: '100%',
                        height: '180px',
                        objectFit: 'cover',
                      }}
                    />

                    <div style={{ padding: '17px' }}>
                      <h3 style={{ margin: '0 0 8px', fontSize: '18px' }}>
                        {property.title || 'Rental Property'}
                      </h3>

                      <p style={{ ...styles.muted, margin: '0 0 10px' }}>
                        <MapPin
                          size={14}
                          style={{ verticalAlign: 'middle', marginRight: '4px' }}
                        />
                        {[property.locality, property.city]
                          .filter(Boolean)
                          .join(', ') || 'Location unavailable'}
                      </p>

                      <h3 style={{ color: '#087f70', margin: '0 0 15px' }}>
                        ₹{Number(property.monthlyRent || 0).toLocaleString('en-IN')}
                        <span style={styles.muted}> / month</span>
                      </h3>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Link
                          to={`/properties/${propertyId}`}
                          style={{ ...styles.button, flex: 1 }}
                        >
                          View Details
                          <ExternalLink size={15} />
                        </Link>

                        <button
                          onClick={() => handleRemoveFavorite(propertyId)}
                          title="Remove from saved properties"
                          style={{
                            ...styles.button,
                            background: '#fff0f1',
                            color: '#d14343',
                            padding: '10px 13px',
                          }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* My Enquiries */}
        <section>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '18px',
            }}
          >
            <h2 style={styles.sectionTitle}>
              <MessageSquare
                size={21}
                color="#087f70"
                style={{ verticalAlign: 'middle', marginRight: '8px' }}
              />
              My Enquiries
            </h2>

            <button
              onClick={handleRefresh}
              disabled={loading}
              style={{
                ...styles.button,
                opacity: loading ? 0.65 : 1,
              }}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div style={{ ...styles.card, textAlign: 'center', padding: '35px' }}>
              <LoaderCircle
                size={28}
                color="#087f70"
                style={{ animation: 'spin 1s linear infinite' }}
              />
              <p style={styles.muted}>Loading your enquiries...</p>
            </div>
          ) : error ? (
            <div style={styles.card}>
              <p style={{ color: '#d14343' }}>{error}</p>
              <button onClick={handleRefresh} style={styles.button}>
                Try Again
              </button>
            </div>
          ) : enquiries.length === 0 ? (
            <div style={{ ...styles.card, textAlign: 'center', padding: '35px 20px' }}>
              <MessageSquare size={38} color="#c4cfca" />
              <h3>No enquiries yet</h3>
              <p style={styles.muted}>
                Browse properties and contact owners to see your enquiries here.
              </p>
              <Link to="/properties" style={styles.button}>
                <Search size={17} />
                Browse Properties
              </Link>
            </div>
          ) : (
            enquiries.map((enquiry) => {
              const property = enquiry.property
              const owner = enquiry.owner

              return (
                <div key={enquiry._id} style={styles.card}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '14px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <h3 style={{ margin: '0 0 8px' }}>
                        {property?.title || 'Property'}
                      </h3>

                      <p style={{ ...styles.muted, margin: '0 0 8px' }}>
                        <MapPin
                          size={14}
                          style={{ verticalAlign: 'middle', marginRight: '4px' }}
                        />
                        {[property?.locality, property?.city]
                          .filter(Boolean)
                          .join(', ') || 'Location unavailable'}
                      </p>

                      {property?.monthlyRent != null && (
                        <p style={{ color: '#087f70', fontWeight: 700 }}>
                          ₹{Number(property.monthlyRent).toLocaleString('en-IN')} / month
                        </p>
                      )}
                    </div>

                    <span
                      style={{
                        ...statusStyle(enquiry.status),
                        padding: '7px 12px',
                        borderRadius: '20px',
                        fontSize: '13px',
                        fontWeight: 700,
                      }}
                    >
                      {enquiry.status || 'Pending'}
                    </span>
                  </div>

                  <div
                    style={{
                      background: '#f6f9f7',
                      borderRadius: '10px',
                      padding: '14px',
                      margin: '14px 0',
                    }}
                  >
                    <p style={{ margin: '0 0 7px', fontWeight: 700 }}>
                      Your Message
                    </p>
                    <p style={{ margin: 0, color: '#52636a', lineHeight: 1.6 }}>
                      {enquiry.message}
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      color: '#74838b',
                      fontSize: '13px',
                      marginBottom: '14px',
                    }}
                  >
                    <CalendarDays size={15} />
                    Submitted: {formatDate(enquiry.createdAt)}
                  </div>

                  {owner && (
                    <div
                      style={{
                        borderTop: '1px solid #e9eeec',
                        paddingTop: '14px',
                      }}
                    >
                      <p style={{ fontWeight: 700, margin: '0 0 10px' }}>
                        Owner Contact Details
                      </p>

                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '14px',
                          color: '#52636a',
                          fontSize: '14px',
                        }}
                      >
                        {owner.name && (
                          <span>
                            <User
                              size={14}
                              style={{ verticalAlign: 'middle', marginRight: '5px' }}
                            />
                            {owner.name}
                          </span>
                        )}

                        {owner.email && (
                          <a
                            href={`mailto:${owner.email}`}
                            style={{ color: '#087f70', textDecoration: 'none' }}
                          >
                            <Mail
                              size={14}
                              style={{ verticalAlign: 'middle', marginRight: '5px' }}
                            />
                            {owner.email}
                          </a>
                        )}

                        {owner.phone && (
                          <a
                            href={`tel:${owner.phone}`}
                            style={{ color: '#087f70', textDecoration: 'none' }}
                          >
                            <Phone
                              size={14}
                              style={{ verticalAlign: 'middle', marginRight: '5px' }}
                            />
                            {owner.phone}
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {property?._id && (
                    <div style={{ marginTop: '15px' }}>
                      <Link
                        to={`/properties/${property._id}`}
                        style={{
                          color: '#087f70',
                          textDecoration: 'none',
                          fontWeight: 700,
                        }}
                      >
                        View Property →
                      </Link>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </section>
      </div>
    </div>
  )
}

export default TenantDashboard
