'use client';

export function Switch3D() {
  return (
    <div className="switch-3d-wrap switch-3d-embed-wrap">
      <iframe
        className="switch-3d-embed"
        title="Interactive realistic Nintendo Switch 3D model"
        src="https://sketchfab.com/models/19d52d793b8a47ef949c44e7879827e2/embed?autostart=1&camera=0&preload=1&ui_theme=light&ui_infos=0&ui_inspector=0&ui_watermark=1&transparent=1"
        allow="autoplay; fullscreen; xr-spatial-tracking"
        allowFullScreen
        loading="eager"
      />
    </div>
  );
}
