import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiCheck, FiImage } from 'react-icons/fi';
import axios from 'axios';
import { ALL_AMENITIES } from '../constants/amenities';

export default function EditListing() {
  const { id } = useParams();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!isLoggedIn) navigate('/login');
  }, [isLoggedIn, navigate]);

  const [formData, setFormData] = useState({
    title: '', description: '', country: '', location: '', price: '', image: '',
    guests: '4', bedrooms: '2', beds: '2', bathrooms: '1'
  });
  const [imageUrls, setImageUrls] = useState<string[]>(['', '', '', '', '']);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['Fast Wifi', 'Kitchen']);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/listings/${id}`);
        const listing = response.data;
        if (listing) {
          setFormData({
            title: listing.title || '',
            description: listing.description || '',
            country: listing.country || '',
            location: listing.location || '',
            price: listing.price?.toString() || '',
            image: listing.image?.url || listing.image || '',
            guests: listing.guests?.toString() || '4',
            bedrooms: listing.bedrooms?.toString() || '2',
            beds: listing.beds?.toString() || '2',
            bathrooms: listing.bathrooms?.toString() || '1',
          });
          if (listing.images && listing.images.length > 0) {
            const loadedImages = [...listing.images];
            while (loadedImages.length < 5) {
              loadedImages.push('');
            }
            setImageUrls(loadedImages);
          } else {
            const mainImg = listing.image?.url || listing.image || '';
            setImageUrls([mainImg, '', '', '', '']);
          }
          if (listing.amenities && listing.amenities.length > 0) {
            setSelectedAmenities(listing.amenities);
          }
        }
      } catch (error) {
        console.error("Error fetching listing:", error);
      }
    };
    if (id) fetchListing();
  }, [id]);

  const toggleAmenity = (label: string) => {
    setSelectedAmenities(prev =>
      prev.includes(label) ? prev.filter(a => a !== label) : [...prev, label]
    );
  };

  const handleSave = async () => {
    if (selectedAmenities.length === 0) {
      alert('Please select at least one amenity.');
      return;
    }

    const coverImage = imageUrls[0] || formData.image || '';
    const finalImages = imageUrls.filter(url => url.trim() !== '');
    if (finalImages.length === 0 && coverImage) {
      finalImages.push(coverImage);
    }

    try {
      await axios.put(`http://localhost:8080/api/listings/${id}`, {
        title: formData.title,
        description: formData.description,
        country: formData.country,
        location: formData.location,
        price: Number(formData.price),
        image: coverImage,
        images: finalImages,
        guests: Number(formData.guests),
        bedrooms: Number(formData.bedrooms),
        beds: Number(formData.beds),
        bathrooms: Number(formData.bathrooms),
        amenities: selectedAmenities,
      });
      navigate(`/listings/${id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to update listing");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-8 text-[var(--text-dark)]">Edit Listing</h1>
      
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
        <div className="floating-label-group">
          <input type="text" placeholder="Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          <label>Listing Title</label>
        </div>
        
        <div className="floating-label-group">
          <input type="text" placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          <label>Description</label>
        </div>
        
        <div className="flex gap-4">
          <div className="floating-label-group flex-1">
            <input type="text" placeholder="Country" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} />
            <label>Country</label>
          </div>
          <div className="floating-label-group flex-1">
            <input type="text" placeholder="City" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
            <label>City</label>
          </div>
        </div>

        <div className="floating-label-group">
          <input type="number" placeholder="Price" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
          <label>Price per night (₹)</label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="floating-label-group">
            <input type="number" min="1" placeholder=" " value={formData.guests} onChange={e => setFormData({...formData, guests: e.target.value})} required />
            <label>Max Guests</label>
          </div>
          <div className="floating-label-group">
            <input type="number" min="0" placeholder=" " value={formData.bedrooms} onChange={e => setFormData({...formData, bedrooms: e.target.value})} required />
            <label>Bedrooms</label>
          </div>
          <div className="floating-label-group">
            <input type="number" min="0" placeholder=" " value={formData.beds} onChange={e => setFormData({...formData, beds: e.target.value})} required />
            <label>Beds</label>
          </div>
          <div className="floating-label-group">
            <input type="number" min="0" placeholder=" " value={formData.bathrooms} onChange={e => setFormData({...formData, bathrooms: e.target.value})} required />
            <label>Bathrooms</label>
          </div>
        </div>

        {/* Amenities */}
        <div>
          <p className="font-ui font-semibold text-[var(--text-dark)] mb-3">
            What does this place offer? <span className="text-red-400 text-xs font-normal ml-1">(select at least one)</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ALL_AMENITIES.map(({ label, icon: Icon }) => {
              const isSelected = selectedAmenities.includes(label);
              return (
                <button
                  type="button"
                  key={label}
                  onClick={() => toggleAmenity(label)}
                  className={`relative p-3 border-2 rounded-xl flex items-center gap-3 text-left transition-all ${
                    isSelected
                      ? 'border-[var(--primary-coral)] bg-red-50 text-[var(--primary-coral)]'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600 hover:text-gray-800'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[var(--primary-coral)] rounded-full flex items-center justify-center">
                      <FiCheck size={10} className="text-white" />
                    </span>
                  )}
                  <Icon size={18} />
                  <span className="font-ui font-semibold text-xs leading-tight">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Photos Grid Section */}
        <div>
          <p className="font-ui font-semibold text-[var(--text-dark)] mb-3">Listing Photos (up to 5)</p>
          
          {/* 5-Image Preview Collage */}
          <div className="grid grid-cols-4 gap-2 mb-6 h-40">
            <div className="col-span-2 row-span-2 bg-gray-100 rounded-xl overflow-hidden relative border border-gray-200 flex items-center justify-center">
              {imageUrls[0] ? (
                <img src={imageUrls[0]} alt="Cover preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center text-gray-400">
                  <FiImage size={24} />
                  <span className="text-[10px] font-ui font-bold mt-1">COVER</span>
                </div>
              )}
            </div>
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="bg-gray-100 rounded-xl overflow-hidden relative border border-gray-200 flex items-center justify-center">
                {imageUrls[idx] ? (
                  <img src={imageUrls[idx]} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                ) : (
                  <FiImage className="text-gray-300" size={16} />
                )}
              </div>
            ))}
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            <div className="floating-label-group mb-0">
              <input 
                type="text" 
                placeholder=" " 
                value={imageUrls[0]} 
                onChange={e => {
                  const next = [...imageUrls];
                  next[0] = e.target.value;
                  setImageUrls(next);
                  setFormData(prev => ({ ...prev, image: e.target.value }));
                }} 
              />
              <label>Cover Photo URL *</label>
            </div>
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="floating-label-group mb-0">
                <input 
                  type="text" 
                  placeholder=" " 
                  value={imageUrls[idx]} 
                  onChange={e => {
                    const next = [...imageUrls];
                    next[idx] = e.target.value;
                    setImageUrls(next);
                  }} 
                />
                <label>Photo URL {idx + 1}</label>
              </div>
            ))}
          </div>

          <div className="mt-3 flex gap-2">
            <button 
              type="button"
              onClick={() => {
                setImageUrls(prev => {
                  const next = [...prev];
                  const defaults = [
                    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80",
                    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80",
                    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80"
                  ];
                  for (let i = 0; i < 5; i++) {
                    if (!next[i] || next[i].trim() === '') {
                      next[i] = defaults[i === 0 ? 0 : i - 1];
                    }
                  }
                  return next;
                });
              }}
              className="py-2 px-4 rounded-lg border border-gray-300 text-gray-700 font-ui font-semibold hover:bg-gray-50 transition-colors text-xs uppercase tracking-wider"
            >
              Auto-Fill Remainder ✨
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-gray-100 flex justify-end gap-4">
          <button onClick={() => navigate(`/listings/${id}`)} className="btn-outline">Cancel</button>
          <button onClick={handleSave} className="btn-primary">Save Changes</button>
        </div>
      </div>
    </div>
  );
}
