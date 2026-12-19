'use client';

import { useState } from 'react';

const PRODUCT_IMAGES = [
  'https://m.media-amazon.com/images/I/61SgKd4YdrL._SL1500_.jpg',
  'https://cms-images.mmst.eu/2rj3gcd43pmw/5gwaCX8YD7Nwp6x4SY2YhC/a386023cb554f66f685b1d3e53365d0f/2749171_-_Nintendo_Switch_OLED-MOdell_Neon-Rot-Neon-Blau_Speicherkapazitaet_4.jpg?fm=webp&h=1688&q=70&w=1688',
  'https://multimedia.bbycastatic.ca/multimedia/products/500x500/155/15598/15598574_3.jpg'
];

export function Switch3D() {
  const [imageIndex, setImageIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="switch-product-visual">
      <div className="switch-product-glow switch-product-glow-blue" />
      <div className="switch-product-glow switch-product-glow-red" />
      {!loaded && <div className="switch-image-placeholder"><span className="switch-image-placeholder-mark">PZ</span><span>NINTENDO SWITCH OLED</span></div>}
      <img
        key={PRODUCT_IMAGES[imageIndex]}
        className="switch-product-image"
        src={PRODUCT_IMAGES[imageIndex]}
        alt="Nintendo Switch OLED console with neon blue and neon red Joy-Con controllers"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (imageIndex < PRODUCT_IMAGES.length - 1) {
            setImageIndex((current) => current + 1);
          }
        }}
      />
      <div className="switch-image-caption"><span>HARDWARE PLATFORM</span><b>NINTENDO SWITCH OLED · NEON RED / BLUE</b></div>
    </div>
  );
}
