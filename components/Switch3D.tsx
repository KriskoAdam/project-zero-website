'use client';

export function Switch3D() {
  return (
    <div className="switch-product-visual">
      <div className="switch-product-glow switch-product-glow-blue" />
      <div className="switch-product-glow switch-product-glow-red" />
      <img
        className="switch-product-image"
        src="https://multimedia.bbycastatic.ca/multimedia/products/1500x1500/155/15598/15598574_2.jpg"
        alt="Nintendo Switch OLED with neon blue and neon red Joy-Con controllers and dock"
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />
      <div className="switch-image-caption"><span>HARDWARE PLATFORM</span><b>NINTENDO SWITCH · NEON RED / BLUE</b></div>
    </div>
  );
}
