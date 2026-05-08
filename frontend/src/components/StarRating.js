import React, { useState } from 'react';

export default function StarRating({ value = 0, onChange, readonly = false, size = '1.3rem' }) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="stars" style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star${(hovered || value) >= star ? ' filled' : ''}${readonly ? ' readonly' : ''}`}
          onClick={() => !readonly && onChange && onChange(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(0)}
        >
          ★
        </span>
      ))}
    </div>
  );
}
