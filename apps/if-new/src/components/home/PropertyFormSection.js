"use client";

import React, { useState } from 'react';
import { COLORS } from "@/utils/constants/colors";
import { FONTS } from '@/utils/constants/fonts';

const PropertyFormSection = () => {
  const [formData, setFormData] = useState({
    propertyName: '',
    fullName: '',
    mobileNumber: '',
    emailId: '',
    nearestCity: '',
    numberOfBedrooms: '',
    propertyDetails: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
  };

  const inputStyle = {
    width: '100%',
    padding: '18px 20px',
    border: `1px solid ${COLORS.BORDER}`,
    borderRadius: '12px',
    fontSize: '18px', 
    backgroundColor: COLORS.WHITE,
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'border-color 0.2s ease'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '16px', 
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: '10px' 
  };

  return (
    <div style={{
      backgroundColor: COLORS.WHITE,
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center'
    }}>
      <div style={{ 
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        minHeight: '80vh'
      }}
      className="flex-col lg:flex-row"
      >
        {/* Left Side - Image */}
        <div 
          style={{ 
            flex: 1,
            minHeight: '300px',
            position: 'relative',
            backgroundImage: 'url(/list-property/propertyform.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
          className="lg:min-h-[80vh] order-2 lg:order-1"
        >
        </div>

        {/* Right Side - Form */}
        <div 
          style={{ 
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '80vh'
          }}
          className="p-4 sm:p-8 lg:p-10 xl:p-16 order-1 lg:order-2"
        >
          <div style={{
            width: '100%',
            maxWidth: '600px' 
          }}>
            <h2 
              style={{
                fontWeight: '500', 
                color: COLORS.TEXT_PRIMARY,
                marginBottom: '20px',
                lineHeight: '1.2',
                fontFamily: FONTS.FORM
              }}
              className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl"
            >
              Maximize Your Properties&apos;<br />
              Earning Potential
            </h2>

            <p 
              style={{
                color: COLORS.GRAY[600],
                marginBottom: '30px'
              }}
              className="text-sm sm:text-base lg:text-lg"
            >
              You Can Reach Us Anytime Via{' '}
              <a href="mailto:Hi@Instafarm.Com" style={{
                color: COLORS.BRAND_GREEN,
                textDecoration: 'none'
              }}>
                Hi@Instafarm.Com
              </a>
            </p>

            <div>
              <div style={{ marginBottom: '24px' }}> 
                <label style={labelStyle}>
                  Property Name
                </label>
                <input
                  type="text"
                  name="propertyName"
                  value={formData.propertyName}
                  onChange={handleInputChange}
                  placeholder="Sushi Pharm house"
                  style={{
                    ...inputStyle,
                    padding: '14px 16px',
                    fontSize: '16px'
                  }}
                  className="sm:text-lg sm:py-[18px] sm:px-[20px]"
                  onFocus={(e) => e.target.style.borderColor = COLORS.BRAND_GREEN}
                  onBlur={(e) => e.target.style.borderColor = COLORS.BORDER}
                />
              </div>

              <div style={{ marginBottom: '24px' }}> 
                <label style={labelStyle}>
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Sushant Ginde"
                  style={{
                    ...inputStyle,
                    padding: '14px 16px',
                    fontSize: '16px'
                  }}
                  className="sm:text-lg sm:py-[18px] sm:px-[20px]"
                  onFocus={(e) => e.target.style.borderColor = COLORS.BRAND_GREEN}
                  onBlur={(e) => e.target.style.borderColor = COLORS.BORDER}
                />
              </div>

              <div 
                style={{
                  display: 'grid',
                  gap: '20px',
                  marginBottom: '24px'
                }}
                className="grid-cols-1 sm:grid-cols-2"
              >
                <div>
                  <label style={labelStyle}>
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    name="mobileNumber"
                    value={formData.mobileNumber}
                    onChange={handleInputChange}
                    placeholder="+91 9876543210"
                    style={{
                      ...inputStyle,
                      padding: '14px 16px',
                      fontSize: '16px'
                    }}
                    className="sm:text-lg sm:py-[18px] sm:px-[20px]"
                    onFocus={(e) => e.target.style.borderColor = COLORS.BRAND_GREEN}
                    onBlur={(e) => e.target.style.borderColor = COLORS.BORDER}
                  />
                </div>
                <div>
                  <label style={labelStyle}>
                    Email ID
                  </label>
                  <input
                    type="email"
                    name="emailId"
                    value={formData.emailId}
                    onChange={handleInputChange}
                    placeholder="example@email.com"
                    style={{
                      ...inputStyle,
                      padding: '14px 16px',
                      fontSize: '16px'
                    }}
                    className="sm:text-lg sm:py-[18px] sm:px-[20px]"
                    onFocus={(e) => e.target.style.borderColor = COLORS.BRAND_GREEN}
                    onBlur={(e) => e.target.style.borderColor = COLORS.BORDER}
                  />
                </div>
              </div>

              <div 
                style={{
                  display: 'grid',
                  gap: '20px',
                  marginBottom: '24px'
                }}
                className="grid-cols-1 sm:grid-cols-2"
              >
                <div>
                  <label style={labelStyle}>
                    Nearest City
                  </label>
                  <select
                    name="nearestCity"
                    value={formData.nearestCity}
                    onChange={handleInputChange}
                    style={{
                      ...inputStyle,
                      padding: '14px 16px',
                      fontSize: '16px',
                      color: formData.nearestCity ? COLORS.TEXT_PRIMARY : COLORS.GRAY[400],
                      cursor: 'pointer'
                    }}
                    className="sm:text-lg sm:py-[18px] sm:px-[20px]"
                    onFocus={(e) => e.target.style.borderColor = COLORS.BRAND_GREEN}
                    onBlur={(e) => e.target.style.borderColor = COLORS.BORDER}
                  >
                    <option value="">Select City</option>
                    <option value="mumbai">Mumbai</option>
                    <option value="delhi">Delhi</option>
                    <option value="bangalore">Bangalore</option>
                    <option value="pune">Pune</option>
                    <option value="goa">Goa</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>
                    Number of Bedrooms
                  </label>
                  <select
                    name="numberOfBedrooms"
                    value={formData.numberOfBedrooms}
                    onChange={handleInputChange}
                    style={{
                      ...inputStyle,
                      padding: '14px 16px',
                      fontSize: '16px',
                      color: formData.numberOfBedrooms ? COLORS.TEXT_PRIMARY : COLORS.GRAY[400],
                      cursor: 'pointer'
                    }}
                    className="sm:text-lg sm:py-[18px] sm:px-[20px]"
                    onFocus={(e) => e.target.style.borderColor = COLORS.BRAND_GREEN}
                    onBlur={(e) => e.target.style.borderColor = COLORS.BORDER}
                  >
                    <option value="">Select count</option>
                    <option value="1">1 Bedroom</option>
                    <option value="2">2 Bedrooms</option>
                    <option value="3">3 Bedrooms</option>
                    <option value="4">4+ Bedrooms</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '32px' }}>
                <label style={labelStyle}>
                  Property details
                </label>
                <select
                  name="propertyDetails"
                  value={formData.propertyDetails}
                  onChange={handleInputChange}
                  style={{
                    ...inputStyle,
                    padding: '14px 16px',
                    fontSize: '16px',
                    color: formData.propertyDetails ? COLORS.TEXT_PRIMARY : COLORS.GRAY[400],
                    cursor: 'pointer'
                  }}
                  className="sm:text-lg sm:py-[18px] sm:px-[20px]"
                  onFocus={(e) => e.target.style.borderColor = COLORS.BRAND_GREEN}
                  onBlur={(e) => e.target.style.borderColor = COLORS.BORDER}
                >
                  <option value="">Select</option>
                  <option value="villa">Villa</option>
                  <option value="farmhouse">Farmhouse</option>
                  <option value="cottage">Cottage</option>
                  <option value="apartment">Apartment</option>
                  <option value="resort">Resort</option>
                </select>
              </div>

              <button
                onClick={handleSubmit}
                style={{
                  width: '100%',
                  backgroundColor: COLORS.BRAND_GREEN,
                  color: COLORS.WHITE,
                  border: 'none',
                  borderRadius: '24px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}
                className="py-2 px-4 text-sm sm:py-3 sm:px-4 sm:text-base lg:py-4 lg:px-6 lg:text-lg"
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = COLORS.BRAND_GREEN_DARK;
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = COLORS.BRAND_GREEN;
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                SUBMIT
                <span 
                  style={{ 
                    fontWeight: 'bold',
                    transition: 'transform 0.2s ease'
                  }}
                  className="text-lg sm:text-xl lg:text-2xl"
                >→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyFormSection;