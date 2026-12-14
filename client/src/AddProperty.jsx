
import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Home, ArrowLeft, Plus, X, LoaderCircle,
  MapPin, IndianRupee, BedDouble, Building2,
  Upload, Image as ImageIcon
} from 'lucide-react'
import './AddProperty.css'

const API = 'http://localhost:5000/api'

function AddProperty() {
  const navigate = useNavigate()
  const token = localStorage.getItem('rentease_token')
  const imageFilesRef = useRef([])

  const [form, setForm] = useState({
    title: '',
    description: '',
    city: 'Chennai',
    locality: '',
    monthlyRent: '',
    deposit: '',
    bedrooms: '1',
    propertyType: 'Apartment',
    furnishing: 'Unfurnished',
    amenities: [],
    availability: 'Available',
  })

  const [selectedImages, setSelectedImages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    imageFilesRef.current = selectedImages

    return () => {
      imageFilesRef.current.forEach((item) => {
        URL.revokeObjectURL(item.preview)
      })
    }
  }, [selectedImages])

  const amenityOptions = [
    'Parking', 'Lift', 'Security', 'Power Backup',
    'Water Supply', 'Wi-Fi', 'Gym', 'Swimming Pool',
    'Air Conditioning', 'Balcony'
  ]

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const toggleAmenity = (amenity) => {
    setForm((current) => ({
      ...current,
      amenities: current.amenities.includes(amenity)
        ? current.amenities.filter((item) => item !== amenity)
        : [...current.amenities, amenity],
    }))
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || [])
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    const validFiles = files.filter((file) => {
      if (!allowedTypes.includes(file.type)) return false
      if (file.size > 5 * 1024 * 1024) return false
      return true
    })

    if (validFiles.length !== files.length) {
      setError('Only JPG, PNG and WEBP images up to 5 MB are allowed.')
    } else {
      setError('')
    }

    const remainingSlots = 5 - selectedImages.length
    const filesToAdd = validFiles.slice(0, remainingSlots)

    if (validFiles.length > remainingSlots) {
      setError('You can upload a maximum of 5 images.')
    }

    const newImages = filesToAdd.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }))

    setSelectedImages((current) => [...current, ...newImages])
    e.target.value = ''
  }

  const removeSelectedImage = (index) => {
    setSelectedImages((current) => {
      const imageToRemove = current[index]

      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview)
      }

      return current.filter((_, i) => i !== index)
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!token) {
      navigate('/login')
      return
    }

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.locality.trim()
    ) {
      setError('Please fill in all required fields.')
      return
    }

    if (
      Number(form.monthlyRent) <= 0 ||
      Number(form.deposit) < 0
    ) {
      setError('Enter a valid rent and deposit amount.')
      return
    }

    try {
      setLoading(true)

      let uploadedImageUrls = []

      // Upload selected images first
      if (selectedImages.length > 0) {
        const uploadFormData = new FormData()

        selectedImages.forEach((item) => {
          uploadFormData.append('images', item.file)
        })

        const uploadResponse = await fetch(
          `${API}/properties/upload-images`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: uploadFormData,
          }
        )

        const uploadData = await uploadResponse.json()

        if (!uploadResponse.ok) {
          throw new Error(
            uploadData.message || 'Image upload failed.'
          )
        }

        uploadedImageUrls = (uploadData.images || []).map(
          (image) => `http://localhost:5000${image}`
        )
      }

      // Create property with uploaded image URLs
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        city: form.city.trim(),
        locality: form.locality.trim(),
        monthlyRent: Number(form.monthlyRent),
        deposit: Number(form.deposit),
        bedrooms: Number(form.bedrooms),
        images: uploadedImageUrls,
      }

      const response = await fetch(`${API}/properties`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to add property.')
      }

      alert('Property listed successfully!')
      navigate('/owner/dashboard')
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="add-property-page">
      <header className="add-property-navbar">
        <Link to="/" className="dashboard-brand">
          <span className="dashboard-brand-icon">
            <Home size={22} />
          </span>
          Rent<span>Ease</span>
        </Link>

        <Link to="/owner/dashboard" className="back-dashboard-link">
          <ArrowLeft size={17} /> Dashboard
        </Link>
      </header>

      <main className="add-property-main">
        <div className="add-property-heading">
          <span className="dashboard-eyebrow">OWNER WORKSPACE</span>
          <h1>List Your Property</h1>
          <p>
            Share your property details and connect with potential tenants.
          </p>
        </div>

        <form className="add-property-form" onSubmit={handleSubmit}>
          {error && (
            <div className="add-property-error">{error}</div>
          )}

          <section className="property-form-section">
            <div className="property-section-heading">
              <Building2 size={20} />
              <div>
                <h2>Basic Information</h2>
                <p>Tell us about your rental property.</p>
              </div>
            </div>

            <label>Property Title *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Spacious 2 BHK Apartment"
              required
            />

            <label>Description *</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your property, nearby facilities and other details..."
              rows={5}
              required
            />
          </section>

          <section className="property-form-section">
            <div className="property-section-heading">
              <MapPin size={20} />
              <div>
                <h2>Location Details</h2>
                <p>Where is your property located?</p>
              </div>
            </div>

            <div className="property-form-grid">
              <div>
                <label>City *</label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Locality *</label>
                <input
                  name="locality"
                  value={form.locality}
                  onChange={handleChange}
                  placeholder="e.g. Anna Nagar"
                  required
                />
              </div>
            </div>
          </section>

          <section className="property-form-section">
            <div className="property-section-heading">
              <IndianRupee size={20} />
              <div>
                <h2>Rent & Property Details</h2>
                <p>Set your rental price and property type.</p>
              </div>
            </div>

            <div className="property-form-grid">
              <div>
                <label>Monthly Rent (₹) *</label>
                <input
                  type="number"
                  name="monthlyRent"
                  min="1"
                  value={form.monthlyRent}
                  onChange={handleChange}
                  placeholder="15000"
                  required
                />
              </div>

              <div>
                <label>Security Deposit (₹) *</label>
                <input
                  type="number"
                  name="deposit"
                  min="0"
                  value={form.deposit}
                  onChange={handleChange}
                  placeholder="50000"
                  required
                />
              </div>

              <div>
                <label>Bedrooms *</label>
                <select
                  name="bedrooms"
                  value={form.bedrooms}
                  onChange={handleChange}
                >
                  {[1, 2, 3, 4, 5, 6].map((number) => (
                    <option key={number} value={number}>
                      {number} BHK
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>Property Type *</label>
                <select
                  name="propertyType"
                  value={form.propertyType}
                  onChange={handleChange}
                >
                  <option>Apartment</option>
                  <option>Independent House</option>
                  <option>Villa</option>
                  <option>Studio Apartment</option>
                  <option>Individual Room</option>
                </select>
              </div>

              <div>
                <label>Furnishing *</label>
                <select
                  name="furnishing"
                  value={form.furnishing}
                  onChange={handleChange}
                >
                  <option value="Unfurnished">Unfurnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Furnished">Furnished</option>
                </select>
              </div>

              <div>
                <label>Availability *</label>
                <select
                  name="availability"
                  value={form.availability}
                  onChange={handleChange}
                >
                  <option>Available</option>
                  <option>Occupied</option>
                </select>
              </div>
            </div>
          </section>

          <section className="property-form-section">
            <div className="property-section-heading">
              <BedDouble size={20} />
              <div>
                <h2>Amenities</h2>
                <p>Select the facilities available at your property.</p>
              </div>
            </div>

            <div className="amenities-grid">
              {amenityOptions.map((amenity) => (
                <label className="amenity-option" key={amenity}>
                  <input
                    type="checkbox"
                    checked={form.amenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                  />
                  {amenity}
                </label>
              ))}
            </div>
          </section>

          <section className="property-form-section">
            <div className="property-section-heading">
              <ImageIcon size={20} />
              <div>
                <h2>Property Images</h2>
                <p>
                  Upload your own property photos. You can select up to 5 images.
                </p>
              </div>
            </div>

            <label className="image-upload-box">
              <span className="image-upload-icon">
                <Upload size={30} />
              </span>
              <strong>Click to upload images</strong>
              <span>
                JPG, PNG or WEBP · Maximum 5 MB per image
              </span>
              <span className="image-upload-count">
                {selectedImages.length} / 5 images selected
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
                disabled={selectedImages.length >= 5}
              />
            </label>

            {selectedImages.length > 0 && (
              <div className="image-preview-grid">
                {selectedImages.map((item, index) => (
                  <div
                    className="image-preview-item"
                    key={item.preview}
                  >
                    <img
                      src={item.preview}
                      alt={`Property preview ${index + 1}`}
                    />

                    <button
                      type="button"
                      onClick={() => removeSelectedImage(index)}
                      aria-label="Remove image"
                    >
                      <X size={17} />
                    </button>

                    <span>Image {index + 1}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="property-submit-area">
            <button
              type="submit"
              className="property-submit-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle className="loading-spinner" size={19} />
                  Publishing...
                </>
              ) : (
                <>
                  <Plus size={19} />
                  Publish Property
                </>
              )}
            </button>

            <p>Your listing will be saved to RentEase.</p>
          </div>
        </form>
      </main>
    </div>
  )
}

export default AddProperty
