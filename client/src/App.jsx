
import TenantDashboard from './TenantDashboard'
import OwnerDashboard from './OwnerDashboard'
import AddProperty from './AddProperty'
import { useEffect, useState } from 'react'
import {
  Search, MapPin, Home, BedDouble, Heart, ArrowRight,
  ShieldCheck, KeyRound, Users, Menu, X, Building2,
  LoaderCircle, CheckCircle2, Compass, Handshake,
  MessageCircle, HousePlus, WalletCards, ArrowUpRight
} from 'lucide-react'
import {
  BrowserRouter, Routes, Route, Link,
  useNavigate, useLocation, useParams
} from 'react-router-dom'
import AuthPage from './AuthPage'
import './App.css'

const API = 'http://localhost:5000/api'

const fallbackImage =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85'

function getProperties(data) {
  if (Array.isArray(data)) return data
  return data?.properties || data?.data?.properties || data?.data || []
}

function propertyImage(property) {
  return Array.isArray(property.images) && property.images.length
    ? property.images[0]
    : fallbackImage
}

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

function PropertyGrid({ items, favoriteIds = [], onToggleFavorite }) {
  return (
    <div className="property-grid">
      {items.map((property) => {
        const id = property._id || property.id

        return (
          <article className="property-card" key={id}>
            <div className="property-image-wrap" style={{ position: 'relative' }}>
              <img
                src={propertyImage(property)}
                alt={property.title}
                onError={(e) => {
                  e.currentTarget.src = fallbackImage
                }}
              />

              <span className="property-tag">Available</span>

              <button
                type="button"
                aria-label={
                  favoriteIds.includes(String(id))
                    ? 'Remove from saved properties'
                    : 'Save property'
                }
                title={
                  favoriteIds.includes(String(id))
                    ? 'Remove from saved properties'
                    : 'Save property'
                }
                onClick={() => onToggleFavorite?.(property)}
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 14,
                  width: 42,
                  height: 42,
                  border: 'none',
                  borderRadius: '50%',
                  background: '#ffffff',
                  color: favoriteIds.includes(String(id))
                    ? '#e5484d'
                    : '#52645d',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 3px 12px rgba(0,0,0,0.16)',
                  zIndex: 2,
                }}
              >
                <Heart
                  size={21}
                  fill={
                    favoriteIds.includes(String(id))
                      ? 'currentColor'
                      : 'none'
                  }
                />
              </button>
            </div>

            <div className="property-info">
              <div className="property-price">
                <strong>
                  ₹{Number(property.monthlyRent || 0).toLocaleString('en-IN')}
                </strong>
                <span>/ month</span>
              </div>

              <h3>{property.title}</h3>

              <p className="property-location">
                <MapPin size={15} />
                {property.locality}, {property.city}
              </p>

              <div className="property-meta">
                <span><BedDouble size={16} /> {property.bedrooms} BHK</span>
                <span>{property.propertyType || 'Home'}</span>
                <span>{property.furnishing || 'Unfurnished'}</span>
              </div>

              <Link to={`/properties/${id}`} className="property-link">
                View details <ArrowRight size={16} />
              </Link>
            </div>
          </article>
        )
      })}
    </div>
  )
}

function LoadingMessage() {
  return (
    <div style={{ textAlign: 'center', padding: '45px 15px' }}>
      <LoaderCircle size={30} className="loading-spinner" />
      <p>Finding your next home...</p>
    </div>
  )
}

function ErrorMessage({ message }) {
  return (
    <div style={{ textAlign: 'center', padding: '30px 15px' }}>
      <p>{message}</p>
      <button
        className="button button-primary"
        onClick={() => window.location.reload()}
      >
        Try again
      </button>
    </div>
  )
}

function PublicHeader({ currentUser, onLogout }) {
  const navigate = useNavigate()
  const [storedUser, setStoredUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('rentease_user') || 'null')
    } catch {
      return null
    }
  })
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const user = currentUser === undefined ? storedUser : currentUser

  const handleLogout = () => {
    if (onLogout) {
      onLogout()
      return
    }
    localStorage.removeItem('rentease_token')
    localStorage.removeItem('rentease_user')
    setStoredUser(null)
    navigate('/login')
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-icon"><Home size={22} /></span>
        <span>Rent<span className="brand-accent">Ease</span></span>
      </Link>

      <button
        className="mobile-menu-button"
        onClick={() => setMobileMenuOpen((open) => !open)}
        aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={mobileMenuOpen}
      >
        {mobileMenuOpen ? <X /> : <Menu />}
      </button>

      <nav className={`nav-links ${mobileMenuOpen ? 'nav-open' : ''}`}>
        <Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
        <Link to="/properties" onClick={() => setMobileMenuOpen(false)}>Explore Homes</Link>
        <Link to="/why-rentease" onClick={() => setMobileMenuOpen(false)}>Why RentEase</Link>
        <Link to="/about" onClick={() => setMobileMenuOpen(false)}>About Us</Link>
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <Link
              to={user.role === 'owner' ? '/owner/dashboard' : '/tenant/dashboard'}
              className="login-link"
            >
              My Dashboard
            </Link>
            <button type="button" onClick={handleLogout} className="button button-primary nav-cta">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-link">Log in</Link>
            <Link to="/register" className="button button-primary nav-cta">
              List your property
            </Link>
          </>
        )}
      </div>
    </header>
  )
}

function PublicFooter() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-about">
          <Link to="/" className="brand footer-brand">
            <span className="brand-icon"><Home size={21} /></span>
            <span>Rent<span className="brand-accent">Ease</span></span>
          </Link>
          <p>Thoughtful rental discovery for Chennai. Find a place that fits, and connect directly with its owner.</p>
        </div>
        <div className="footer-links">
          <strong>Explore</strong>
          <Link to="/">Home</Link>
          <Link to="/properties">Explore Homes</Link>
          <Link to="/why-rentease">Why RentEase</Link>
          <Link to="/about">About Us</Link>
        </div>
        <div className="footer-links">
          <strong>Get started</strong>
          <Link to="/login">Log in</Link>
          <Link to="/register">Create an account</Link>
          <Link to="/properties">Browse rentals <ArrowUpRight size={14} /></Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} RentEase. All rights reserved.</span>
        <span>Made for finding your next place in Chennai.</span>
      </div>
    </footer>
  )
}

function HomePage() {
  const navigate = useNavigate()

  const [searchLocation, setSearchLocation] = useState('')
  const [maxRent, setMaxRent] = useState('')
  const [bhk, setBhk] = useState('')
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('rentease_user') || 'null')
    } catch {
      return null
    }
  })

  const [favorites, setFavorites] = useState(() => readFavorites(currentUser))

  const handleToggleFavorite = (property) => {
    if (currentUser?.role !== 'tenant') {
      navigate('/login')
      return
    }

    const propertyId = String(property._id || property.id)

    setFavorites((previous) => {
      const alreadySaved = previous.some(
        (item) => String(item._id || item.id) === propertyId
      )

      const updated = alreadySaved
        ? previous.filter((item) => String(item._id || item.id) !== propertyId)
        : [...previous, property]

      localStorage.setItem(
        getFavoriteStorageKey(currentUser),
        JSON.stringify(updated)
      )

      return updated
    })
  }

  const handleLogout = () => {
    localStorage.removeItem('rentease_token')
    localStorage.removeItem('rentease_user')
    setCurrentUser(null)
    navigate('/login')
  }

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true)

        const response = await fetch(`${API}/properties`)
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.message || 'Unable to load properties.')
        }

        setProperties(getProperties(result).slice(0, 3))
      } catch (err) {
        setError(err.message || 'Unable to connect to the server.')
      } finally {
        setLoading(false)
      }
    }

    fetchProperties()
  }, [])

  const handleSearch = (event) => {
    event.preventDefault()

    const params = new URLSearchParams()

    if (searchLocation.trim()) {
      params.set('locality', searchLocation.trim())
    }

    if (maxRent) params.set('maxRent', maxRent)
    if (bhk) params.set('bedrooms', bhk)

    navigate(`/properties?${params.toString()}`)
  }

  return (
    <div className="app">
      <PublicHeader currentUser={currentUser} onLogout={handleLogout} />

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <div className="hero-label">
              <span className="hero-label-dot" />
              FIND YOUR PLACE IN CHENNAI
            </div>

            <h1>
              Find a place<br />
              you'll <span className="highlight-text">love</span> to call home.
            </h1>

            <p className="hero-description">
              Discover homes that fit your lifestyle and budget.
              Connect directly with owners and rent with confidence.
            </p>

            <form className="search-panel" onSubmit={handleSearch}>
              <div className="search-field location-field">
                <MapPin size={19} />

                <div className="field-content">
                  <label htmlFor="location">Location</label>

                  <input
                    id="location"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    placeholder="Which area in Chennai?"
                  />
                </div>
              </div>

              <div className="search-divider" />

              <div className="search-field">
                <Building2 size={19} />

                <div className="field-content">
                  <label htmlFor="rent">Max. monthly rent</label>

                  <select
                    id="rent"
                    value={maxRent}
                    onChange={(e) => setMaxRent(e.target.value)}
                  >
                    <option value="">Any budget</option>
                    <option value="10000">Up to ₹10,000</option>
                    <option value="15000">Up to ₹15,000</option>
                    <option value="20000">Up to ₹20,000</option>
                    <option value="30000">Up to ₹30,000</option>
                    <option value="50000">Up to ₹50,000</option>
                  </select>
                </div>
              </div>

              <div className="search-divider" />

              <div className="search-field">
                <BedDouble size={19} />

                <div className="field-content">
                  <label htmlFor="bhk">Bedrooms</label>

                  <select
                    id="bhk"
                    value={bhk}
                    onChange={(e) => setBhk(e.target.value)}
                  >
                    <option value="">Any BHK</option>
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4">4+ BHK</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="button search-button">
                <Search size={19} /> Search
              </button>
            </form>

            <div className="hero-note">
              <ShieldCheck size={17} />
              <span>Direct owner connections. No brokerage.</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=90"
                alt="Beautiful modern home interior"
                className="hero-image"
              />

              <div className="image-caption">
                <div>
                  <span className="caption-label">YOUR NEXT CHAPTER</span>
                  <strong>Starts right here.</strong>
                </div>

                <span className="caption-icon">
                  <ArrowRight size={20} />
                </span>
              </div>
            </div>

            <div className="floating-card">
              <span className="floating-icon">
                <KeyRound size={20} />
              </span>

              <div>
                <strong>Zero brokerage</strong>
                <span>Connect with owners</span>
              </div>
            </div>
          </div>
        </section>

        <section className="stats-strip">
          <div><strong>Direct</strong><span>Owner connections</span></div>
          <div><strong>Thoughtful</strong><span>Property discovery</span></div>
          <div><strong>Clear</strong><span>Useful listing details</span></div>
        </section>

        <section className="properties-section" id="properties">
          <div className="section-heading">
            <div>
              <span className="eyebrow">HANDPICKED FOR YOU</span>
              <h2>Explore popular homes</h2>
              <p>Discover places worth coming home to.</p>
            </div>

            <Link to="/properties" className="view-all-link">
              View all properties <ArrowRight size={17} />
            </Link>
          </div>

          {loading ? (
            <LoadingMessage />
          ) : error ? (
            <ErrorMessage message={error} />
          ) : properties.length ? (
            <PropertyGrid
              items={properties}
              favoriteIds={favorites.map((item) => String(item._id || item.id))}
              onToggleFavorite={handleToggleFavorite}
            />
          ) : (
            <p style={{ textAlign: 'center', padding: 30 }}>
              No properties listed yet. Check back soon!
            </p>
          )}
        </section>

        <section className="locations-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A CITY OF MANY NEIGHBOURHOODS</span>
              <h2>Explore Chennai by area</h2>
              <p>These are familiar Chennai localities to help you start your search. Listings and availability can change.</p>
            </div>
            <Link to="/properties" className="view-all-link">See available homes <ArrowRight size={17} /></Link>
          </div>
          <div className="location-grid">
            {[
              ['Adyar', 'Coastal calm and leafy streets'],
              ['Anna Nagar', 'A connected, established neighbourhood'],
              ['Velachery', 'Everyday conveniences close by'],
              ['Porur', 'Room to settle in the west'],
              ['Thoraipakkam', 'A convenient OMR address'],
              ['Mylapore', 'Historic streets and city life'],
            ].map(([name, description]) => (
              <Link
                to={`/properties?locality=${encodeURIComponent(name)}`}
                className="location-card"
                key={name}
              >
                <span className="location-icon"><MapPin size={19} /></span>
                <span><strong>{name}</strong><small>{description}</small></span>
                <ArrowUpRight size={18} />
              </Link>
            ))}
          </div>
        </section>

        <section className="steps-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A CLEARER WAY FORWARD</span>
              <h2>From search to conversation</h2>
              <p>RentEase helps tenants and owners take the next step with confidence.</p>
            </div>
          </div>
          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">01</span>
              <Compass size={25} />
              <h3>Explore as a tenant</h3>
              <p>Filter homes by area, budget, and bedrooms. Compare the details that matter to your move.</p>
            </article>
            <article className="step-card">
              <span className="step-number">02</span>
              <MessageCircle size={25} />
              <h3>Start a conversation</h3>
              <p>Open a listing and send a direct enquiry to its owner when it feels like a good fit.</p>
            </article>
            <article className="step-card">
              <span className="step-number">03</span>
              <HousePlus size={25} />
              <h3>List as an owner</h3>
              <p>Share your property details and images, then manage enquiries from your owner dashboard.</p>
            </article>
          </div>
        </section>

        <section className="home-highlights">
          <div className="highlight-copy">
            <span className="eyebrow">LESS GUESSWORK, MORE CLARITY</span>
            <h2>Good rental decisions start with useful details.</h2>
            <p>See the rent, location, room count, furnishing, and amenities in one place. Save the homes you want to revisit, then reach out when you’re ready.</p>
            <Link to="/why-rentease" className="text-link">See how RentEase helps <ArrowRight size={17} /></Link>
          </div>
          <div className="highlight-list">
            <div><CheckCircle2 /><span><strong>Search around your priorities</strong><small>Use location, rent, and bedroom filters to narrow the field.</small></span></div>
            <div><Heart /><span><strong>Keep promising options close</strong><small>Save favourite listings to return to them later.</small></span></div>
            <div><Handshake /><span><strong>Connect with the property owner</strong><small>Send an enquiry from the listing detail page.</small></span></div>
          </div>
        </section>

        <section className="owner-banner">
          <div>
            <span className="eyebrow">FOR PROPERTY OWNERS</span>
            <h2>Put your rental listing in front of the right people.</h2>
            <p>Present your home clearly, respond to tenant enquiries, and manage listings from your dashboard.</p>
          </div>
          <Link to="/register" className="button owner-button">Get started as an owner <ArrowRight size={18} /></Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}

function PropertiesPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('rentease_user') || 'null')
    } catch {
      return null
    }
  })

  const [favorites, setFavorites] = useState(() => readFavorites(currentUser))

  const handleToggleFavorite = (property) => {
    if (currentUser?.role !== 'tenant') {
      navigate('/login')
      return
    }

    const propertyId = String(property._id || property.id)

    setFavorites((previous) => {
      const alreadySaved = previous.some(
        (item) => String(item._id || item.id) === propertyId
      )

      const updated = alreadySaved
        ? previous.filter((item) => String(item._id || item.id) !== propertyId)
        : [...previous, property]

      localStorage.setItem(
        getFavoriteStorageKey(currentUser),
        JSON.stringify(updated)
      )

      return updated
    })
  }

  const handleLogout = () => {
    localStorage.removeItem('rentease_token')
    localStorage.removeItem('rentease_user')
    setCurrentUser(null)
    navigate('/login')
  }

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [locationFilter, setLocationFilter] = useState(
    new URLSearchParams(location.search).get('locality') || ''
  )
  const [maxRentFilter, setMaxRentFilter] = useState(
    new URLSearchParams(location.search).get('maxRent') || ''
  )
  const [bedroomFilter, setBedroomFilter] = useState(
    new URLSearchParams(location.search).get('bedrooms') || ''
  )

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setLocationFilter(params.get('locality') || '')
    setMaxRentFilter(params.get('maxRent') || '')
    setBedroomFilter(params.get('bedrooms') || '')

    const fetchProperties = async () => {
      try {
        setLoading(true)
        setError('')

        const query = location.search
        const response = await fetch(`${API}/properties${query}`)
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.message || 'Unable to load properties.')
        }

        setProperties(getProperties(result))
      } catch (err) {
        setError(err.message || 'Unable to connect to the server.')
      } finally {
        setLoading(false)
      }
    }

    fetchProperties()
  }, [location.search])

  const handleFilterSubmit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (locationFilter.trim()) params.set('locality', locationFilter.trim())
    if (maxRentFilter) params.set('maxRent', maxRentFilter)
    if (bedroomFilter) params.set('bedrooms', bedroomFilter)
    navigate(`/properties${params.toString() ? `?${params.toString()}` : ''}`)
  }

  return (
    <div className="app">
      <PublicHeader currentUser={currentUser} onLogout={handleLogout} />
      <main>
        <section className="explore-hero">
          <div className="wide-container explore-heading">
            <div>
              <span className="eyebrow">A PLACE THAT FITS YOUR LIFE</span>
              <h1>Explore homes in Chennai</h1>
              <p>Search rental listings by the details that matter to your next move.</p>
            </div>
            <div className="explore-aside"><Building2 size={26} /><span>Compare spaces, neighbourhoods, and monthly rents in one place.</span></div>
          </div>
          <form className="filter-panel wide-container" onSubmit={handleFilterSubmit}>
            <label className="filter-field">
              <MapPin size={19} />
              <span><small>Area or locality</small><input value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)} placeholder="e.g. Adyar, Velachery" /></span>
            </label>
            <label className="filter-field">
              <WalletCards size={19} />
              <span><small>Maximum monthly rent</small>
                <select value={maxRentFilter} onChange={(event) => setMaxRentFilter(event.target.value)}>
                  <option value="">Any budget</option>
                  <option value="10000">Up to ₹10,000</option>
                  <option value="15000">Up to ₹15,000</option>
                  <option value="20000">Up to ₹20,000</option>
                  <option value="30000">Up to ₹30,000</option>
                  <option value="50000">Up to ₹50,000</option>
                </select>
              </span>
            </label>
            <label className="filter-field">
              <BedDouble size={19} />
              <span><small>Bedrooms</small>
                <select value={bedroomFilter} onChange={(event) => setBedroomFilter(event.target.value)}>
                  <option value="">Any</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4 BHK</option>
                </select>
              </span>
            </label>
            <button type="submit" className="button button-primary filter-submit"><Search size={18} /> Find homes</button>
          </form>
        </section>

        <section className="properties-section explore-results">
          <div className="section-heading">
            <div>
              <span className="eyebrow">RENTAL LISTINGS</span>
              <h2>Homes to explore</h2>
              <p>{loading ? 'Loading matching homes…' : `${properties.length} ${properties.length === 1 ? 'home' : 'homes'} found`}</p>
            </div>
            {location.search && <button className="clear-filters" type="button" onClick={() => {
              setLocationFilter('')
              setMaxRentFilter('')
              setBedroomFilter('')
              navigate('/properties')
            }}>Clear filters</button>}
          </div>
          {loading ? (
            <LoadingMessage />
          ) : error ? (
            <ErrorMessage message={error} />
          ) : properties.length ? (
            <PropertyGrid
              items={properties}
              favoriteIds={favorites.map((item) => String(item._id || item.id))}
              onToggleFavorite={handleToggleFavorite}
            />
          ) : (
            <div className="empty-results">
              <Search size={30} />
              <h3>No matching homes found</h3>
              <p>Try a nearby locality or broaden your budget and bedroom filters.</p>
            </div>
          )}
        </section>
      </main>
      <PublicFooter />
    </div>
  )
}

/* Why RentEase page */
function WhyRentEasePage() {
  const whySteps = [
    ['Discover', 'Search listings by neighbourhood, rent, and bedroom count.'],
    ['Compare', 'Review the practical details for each home and save options you want to revisit.'],
    ['Connect', 'Send an enquiry to the owner directly from the property page.'],
  ]

  return (
    <div className="app">
      <PublicHeader />
      <main className="longform-page">
        <section className="story-hero why-hero">
          <div className="wide-container story-hero-grid">
            <div>
              <span className="eyebrow">A BETTER RENTAL SEARCH</span>
              <h1>Finding a home should feel clear, not complicated.</h1>
              <p>RentEase brings property discovery and owner conversations into one straightforward experience, built around the questions renters and owners actually need answered.</p>
              <Link to="/properties" className="button button-primary">Explore homes <ArrowRight size={17} /></Link>
            </div>
            <div className="story-visual">
              <div className="story-visual-icon"><Compass size={35} /></div>
              <span className="eyebrow">YOUR SEARCH, BETTER ORGANISED</span>
              <h2>More clarity at every step.</h2>
              <p>Explore, compare, save, and reach out when a home feels right.</p>
            </div>
          </div>
        </section>

        <section className="wide-container pain-section">
          <div className="section-heading">
            <div><span className="eyebrow">THE CHALLENGE</span><h2>Rental searching can be harder than it needs to be.</h2><p>Scattered information can make it difficult to compare homes or know what to ask next.</p></div>
          </div>
          <div className="pain-grid">
            <article><span>01</span><h3>Details in too many places</h3><p>Rent, amenities, location, and availability can be difficult to review together when listings are inconsistent.</p></article>
            <article><span>02</span><h3>Unclear next steps</h3><p>After finding an interesting home, renters need a direct and understandable way to contact its owner.</p></article>
            <article><span>03</span><h3>Hard to keep track</h3><p>When several homes look promising, it helps to save options and return to them with a clearer head.</p></article>
          </div>
        </section>

        <section className="benefit-band">
          <div className="wide-container two-column">
            <div><span className="eyebrow">FOR TENANTS</span><h2>Search with your priorities in view.</h2><p>Explore homes by locality, budget, and bedrooms. Review the property information, keep favourites together, and send an enquiry from the listing itself.</p></div>
            <ul className="check-list">
              <li><CheckCircle2 /> Narrow the search with practical filters</li>
              <li><CheckCircle2 /> See key property details together</li>
              <li><CheckCircle2 /> Save homes to compare later</li>
              <li><CheckCircle2 /> Contact the owner directly through an enquiry</li>
            </ul>
          </div>
        </section>

        <section className="wide-container owner-benefit-section two-column">
          <div className="owner-benefit-visual"><HousePlus size={46} /><span>For property owners</span></div>
          <div><span className="eyebrow">FOR OWNERS</span><h2>Present your property clearly. Manage enquiries in one place.</h2><p>Create a listing with the information renters need, add images, and use your owner dashboard to manage your properties and incoming enquiries.</p><Link to="/register" className="text-link">Create an owner account <ArrowRight size={17} /></Link></div>
        </section>

        <section className="steps-section why-steps">
          <div className="wide-container">
            <div className="section-heading"><div><span className="eyebrow">HOW RENT EASE WORKS</span><h2>A simple path from browsing to a conversation.</h2></div></div>
            <div className="steps-grid">
              {whySteps.map(([title, description], index) => <article className="step-card" key={title}><span className="step-number">0{index + 1}</span><h3>{title}</h3><p>{description}</p></article>)}
            </div>
          </div>
        </section>

        <section className="wide-container trust-section two-column">
          <div><span className="eyebrow">CLEAR INFORMATION. DIRECT CONNECTION.</span><h2>Make the conversation yours.</h2><p>RentEase is designed to help people connect directly around a specific property. Listing details and enquiry tools support a more transparent starting point; renters and owners can discuss the particulars and make decisions that suit them.</p></div>
          <div className="trust-note"><ShieldCheck size={30} /><h3>Transparency by design</h3><p>Explore the information provided on a listing and ask the owner about anything you need to confirm before moving forward.</p></div>
        </section>

        <section className="final-cta">
          <div className="wide-container final-cta-inner"><div><span className="eyebrow">YOUR NEXT STEP</span><h2>Ready to make your search more focused?</h2><p>Start exploring Chennai rentals or create a listing as a property owner.</p></div><div className="cta-actions"><Link to="/properties" className="button button-light">Explore homes <ArrowRight size={17} /></Link><Link to="/register" className="button button-outline-light">List a property</Link></div></div>
        </section>
      </main>
      <PublicFooter />
    </div>
  )
}

/* About Us page */
function AboutPage() {
  return (
    <div className="app">
      <PublicHeader />
      <main className="longform-page">
        <section className="story-hero about-hero">
          <div className="wide-container story-hero-grid">
            <div><span className="eyebrow">ABOUT RENTEASE</span><h1>A more considered way to find and offer a rental home.</h1><p>RentEase is a Chennai-focused rental marketplace that helps tenants explore available homes and helps owners present their properties and manage enquiries.</p><Link to="/properties" className="button button-primary">Start exploring <ArrowRight size={17} /></Link></div>
            <div className="about-art"><div className="about-art-mark"><Home size={43} /></div><p>Local discovery.<br /><strong>Direct conversations.</strong></p><span>Built around the rental journey.</span></div>
          </div>
        </section>

        <section className="wide-container story-section two-column">
          <div><span className="eyebrow">OUR PURPOSE</span><h2>Make the search easier to navigate for everyone involved.</h2></div>
          <div><p>Looking for a place to live involves practical decisions: where to stay, what fits the budget, and which details need clarification. RentEase brings listings and owner enquiries together so renters can explore with more context and owners can respond to people interested in their homes.</p><p>The platform focuses on useful property information and a direct point of contact. It supports the discovery and enquiry process without claiming to replace the conversations and checks people should make before renting.</p></div>
        </section>

        <section className="mission-vision-band">
          <div className="wide-container mission-grid">
            <article><span className="eyebrow">OUR MISSION</span><h2>Make rental discovery more clear and approachable.</h2><p>Give tenants and property owners a practical place to share information, find relevant homes, and begin a direct conversation.</p></article>
            <article><span className="eyebrow">OUR VISION</span><h2>A more connected rental community in Chennai.</h2><p>Help local rental journeys feel better organised by making property discovery and communication easier to navigate.</p></article>
          </div>
        </section>

        <section className="wide-container values-section">
          <div className="section-heading"><div><span className="eyebrow">WHAT GUIDES US</span><h2>Principles behind the experience</h2><p>We aim to make the platform useful without overpromising what a listing can establish.</p></div></div>
          <div className="values-grid">
            <article><CheckCircle2 /><h3>Clarity</h3><p>Bring important listing details into a format people can scan and compare.</p></article>
            <article><Handshake /><h3>Directness</h3><p>Give renters a way to send enquiries to the owners of the homes they are considering.</p></article>
            <article><ShieldCheck /><h3>Responsibility</h3><p>Encourage informed conversations and verification rather than unsupported promises.</p></article>
            <article><Users /><h3>Inclusion</h3><p>Design for the needs of both people searching for a home and people offering one.</p></article>
          </div>
        </section>

        <section className="community-section">
          <div className="wide-container two-column">
            <div><span className="eyebrow">WHO WE SERVE</span><h2>Built for renters and the people offering homes.</h2></div>
            <div className="community-panels">
              <article><Compass size={25} /><h3>For tenants</h3><p>Explore by area and budget, save favourites, review property details, and send enquiries when you want to know more.</p></article>
              <article><HousePlus size={25} /><h3>For owners</h3><p>Publish property information and images, review enquiries, and manage listings through an owner account.</p></article>
            </div>
          </div>
        </section>

        <section className="wide-container chennai-section two-column">
          <div className="chennai-map-art"><MapPin size={35} /><span>Chennai, neighbourhood by neighbourhood</span><div className="map-pills"><span>Adyar</span><span>Velachery</span><span>Mylapore</span></div></div>
          <div><span className="eyebrow">ROOTED IN LOCAL SEARCH</span><h2>Supporting Chennai’s rental community.</h2><p>From established neighbourhoods to growing residential corridors, Chennai offers many different ways to live in the city. RentEase helps renters explore listings across localities while giving owners a place to share the character and practical details of their homes.</p><p>Location information is a starting point for discovery. Listing availability changes, so confirm current details directly with the property owner.</p></div>
        </section>

        <section className="final-cta about-cta">
          <div className="wide-container final-cta-inner"><div><span className="eyebrow">COME EXPLORE</span><h2>Your rental journey can start here.</h2><p>Browse homes, or join RentEase to share a property with prospective tenants.</p></div><div className="cta-actions"><Link to="/properties" className="button button-light">Explore homes <ArrowRight size={17} /></Link><Link to="/register" className="button button-outline-light">Get started</Link></div></div>
        </section>
      </main>
      <PublicFooter />
    </div>
  )
}

function PropertyDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [enquiryMessage, setEnquiryMessage] = useState('')
  const [enquiryLoading, setEnquiryLoading] = useState(false)
  const [enquiryError, setEnquiryError] = useState('')
  const [enquirySuccess, setEnquirySuccess] = useState('')

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('rentease_user') || 'null')
    } catch {
      return null
    }
  })

  const handleLogout = () => {
    localStorage.removeItem('rentease_token')
    localStorage.removeItem('rentease_user')
    setCurrentUser(null)
    navigate('/login')
  }

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API}/properties/${id}`)
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.message || 'Property not found.')
        }

        setProperty(
          result.property || result.data?.property || result.data || result
        )
      } catch (err) {
        setError(err.message || 'Unable to load property details.')
      } finally {
        setLoading(false)
      }
    }

    fetchProperty()
  }, [id])

  const token = localStorage.getItem('rentease_token')
  const userRole = currentUser?.role

  const ownerId =
    typeof property?.owner === 'object'
      ? property?.owner?._id
      : property?.owner

  const isOwnProperty =
    currentUser?._id &&
    ownerId &&
    String(currentUser._id) === String(ownerId)

  const handleEnquirySubmit = async (event) => {
    event.preventDefault()

    setEnquiryError('')
    setEnquirySuccess('')

    if (!token || !currentUser) {
      navigate('/login')
      return
    }

    if (userRole !== 'tenant') {
      setEnquiryError('Only tenants can submit enquiries.')
      return
    }

    if (isOwnProperty) {
      setEnquiryError('You cannot enquire about your own property.')
      return
    }

    if (enquiryMessage.trim().length < 2) {
      setEnquiryError('Please enter at least 2 characters.')
      return
    }

    if (enquiryMessage.trim().length > 2000) {
      setEnquiryError('Message cannot exceed 2000 characters.')
      return
    }

    setEnquiryLoading(true)

    try {
      const response = await fetch(`${API}/enquiries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          property: property._id,
          message: enquiryMessage.trim(),
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to submit enquiry.')
      }

      setEnquirySuccess(
        result.message || 'Your enquiry has been submitted successfully!'
      )

      setEnquiryMessage('')
    } catch (err) {
      setEnquiryError(
        err.message || 'Unable to submit enquiry. Please try again.'
      )
    } finally {
      setEnquiryLoading(false)
    }
  }

  if (loading) return <LoadingMessage />

  if (error || !property) {
    return (
      <div className="app">
        <ErrorMessage message={error || 'Property not found.'} />
        <Link to="/properties">Back to properties</Link>
      </div>
    )
  }

  const images =
    Array.isArray(property.images) && property.images.length
      ? property.images
      : [fallbackImage]

  return (
    <div className="app" style={{ background: '#f4f8f5', minHeight: '100vh' }}>
      <PublicHeader currentUser={currentUser} onLogout={handleLogout} />

      <main
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '45px 5% 70px',
          minHeight: '85vh',
        }}
      >
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e3ece6',
            borderRadius: 20,
            padding: 18,
            boxShadow: '0 8px 30px rgba(30, 65, 52, 0.05)',
          }}
        >
          <img
            src={images[0]}
            alt={property.title}
            onError={(e) => {
              e.currentTarget.src = fallbackImage
            }}
            style={{
              width: '100%',
              height: 400,
              objectFit: 'cover',
              borderRadius: 15,
              display: 'block',
            }}
          />

          <div style={{ padding: '25px 15px 15px' }}>
            <span className="eyebrow">
              {property.availability || 'PROPERTY DETAILS'}
            </span>

            <h1 style={{ marginTop: 15 }}>
              {property.title}
            </h1>

            <p className="property-location">
              <MapPin size={17} /> {property.locality}, {property.city}
            </p>

            <h2 style={{ marginTop: 20, color: '#087f70' }}>
              ₹{Number(property.monthlyRent || 0).toLocaleString('en-IN')}
              {' '}<small>/ month</small>
            </h2>

            <div
              className="property-meta"
              style={{ margin: '25px 0', flexWrap: 'wrap' }}
            >
              <span><BedDouble size={17} /> {property.bedrooms} BHK</span>
              <span><Building2 size={17} /> {property.propertyType}</span>
              <span>{property.furnishing}</span>

              {property.deposit != null && (
                <span>
                  Deposit: ₹{Number(property.deposit).toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <section
              style={{
                marginTop: 25,
                padding: 22,
                borderRadius: 13,
                background: '#f6f9f7',
                border: '1px solid #e8efea',
              }}
            >
              <h3 style={{ marginTop: 0 }}>About this property</h3>

              <p style={{ lineHeight: 1.8, marginTop: 10, color: '#52645d' }}>
                {property.description}
              </p>
            </section>

            {Array.isArray(property.amenities) &&
              property.amenities.length > 0 && (
                <section
                  style={{
                    marginTop: 20,
                    padding: 22,
                    borderRadius: 13,
                    background: '#f6f9f7',
                    border: '1px solid #e8efea',
                  }}
                >
                  <h3 style={{ marginTop: 0 }}>Amenities</h3>

                  <div
                    className="property-meta"
                    style={{ flexWrap: 'wrap', marginTop: 12 }}
                  >
                    {property.amenities.map((amenity, index) => (
                      <span key={index}>{amenity}</span>
                    ))}
                  </div>
                </section>
              )}

            <section
              style={{
                marginTop: 30,
                padding: 28,
                border: '1px solid #dcebe2',
                borderRadius: 16,
                background: '#edf5f0',
              }}
            >
              <h2 style={{ marginBottom: 8 }}>
                Interested in this property?
              </h2>

              <p style={{ color: '#64766d', lineHeight: 1.6 }}>
                Send an enquiry directly to the property owner.
              </p>

              {!token || !currentUser ? (
                <div style={{ marginTop: 20 }}>
                  <p>Please log in as a tenant to contact the owner.</p>

                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="button button-primary"
                    style={{ marginTop: 12, padding: '12px 22px' }}
                  >
                    Login to Enquire
                  </button>
                </div>
              ) : userRole === 'owner' ? (
                <p style={{ marginTop: 20, color: '#64766d' }}>
                  Owner accounts cannot submit tenant enquiries.
                </p>
              ) : isOwnProperty ? (
                <p style={{ marginTop: 20, color: '#64766d' }}>
                  You cannot enquire about your own property.
                </p>
              ) : (
                <form
                  onSubmit={handleEnquirySubmit}
                  style={{ marginTop: 20 }}
                >
                  <label
                    htmlFor="enquiryMessage"
                    style={{
                      display: 'block',
                      marginBottom: 8,
                      fontWeight: 600,
                    }}
                  >
                    Your message
                  </label>

                  <textarea
                    id="enquiryMessage"
                    value={enquiryMessage}
                    onChange={(e) => {
                      setEnquiryMessage(e.target.value)
                      setEnquiryError('')
                      setEnquirySuccess('')
                    }}
                    placeholder="Hi, I am interested in this property. Could you please share more details?"
                    minLength={2}
                    maxLength={2000}
                    required
                    rows={5}
                    style={{
                      width: '100%',
                      padding: 14,
                      border: '1px solid #cbdcd1',
                      borderRadius: 10,
                      resize: 'vertical',
                      font: 'inherit',
                      boxSizing: 'border-box',
                      background: '#ffffff',
                    }}
                  />

                  <p style={{ fontSize: 12, color: '#74838b', marginTop: 5 }}>
                    {enquiryMessage.length}/2000 characters
                  </p>

                  {enquiryError && (
                    <p role="alert" style={{ color: '#dc2626', marginTop: 12 }}>
                      {enquiryError}
                    </p>
                  )}

                  {enquirySuccess && (
                    <p role="status" style={{ color: '#087f70', marginTop: 12 }}>
                      {enquirySuccess}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={enquiryLoading}
                    className="button button-primary"
                    style={{
                      marginTop: 15,
                      padding: '13px 24px',
                      opacity: enquiryLoading ? 0.7 : 1,
                    }}
                  >
                    {enquiryLoading ? 'Sending...' : 'Submit Enquiry'}
                  </button>
                </form>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/properties/:id" element={<PropertyDetailPage />} />
        <Route path="/why-rentease" element={<WhyRentEasePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        <Route path="/owner/add-property" element={<AddProperty />} />
        <Route path="/tenant/dashboard" element={<TenantDashboard />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
