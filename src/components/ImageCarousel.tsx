import React, { useEffect, useState } from 'react'

type ImageCarouselProps = {
  images: string[]
  interval?: number
}

export default function ImageCarousel({ images, interval = 4000 }: ImageCarouselProps) {
  const [index, setIndex] = useState(0)
  const count = images.length

  useEffect(() => {
    if (count <= 1) return
    const id = setInterval(() => setIndex(i => (i + 1) % count), interval)
    return () => clearInterval(id)
  }, [count, interval])

  if (!images || images.length === 0) return null

  return (
    <div className="relative w-full overflow-visible">
      <style>{`
        .carousel-3d { perspective: 1200px; }
        .carousel-track { display: flex; gap: 18px; transform-style: preserve-3d; }
        .carousel-item { flex: 0 0 60%; border-radius: 18px; overflow: hidden; transform-origin: center center; transition: transform 600ms cubic-bezier(.2,.9,.2,1), opacity 350ms; box-shadow: 0 12px 40px rgba(15,23,42,0.12); }
        .carousel-item img { width: 100%; height: 260px; object-fit: cover; display: block; }
        .carousel-dot { width: 8px; height: 8px; border-radius: 9999px; background: rgba(0,0,0,0.12) }
        .carousel-dot.active { background: rgba(0,0,0,0.28) }
      `}</style>

      <div className="carousel-3d mx-auto max-w-5xl">
        <div className="carousel-track flex items-center justify-center">
          {images.map((src, i) => {
            const offset = (i - index + count) % count
            // make center index as 0, left negative
            let transform = ''
            let opacity = 1
            if (i === index) {
              transform = 'translateZ(0px) scale(1)'
              opacity = 1
            } else if (offset === 1 || offset === count - 1) {
              // neighbor
              transform = 'translateX(-40px) translateZ(-80px) rotateY(8deg) scale(0.9)'
              if (offset === count - 1) transform = 'translateX(40px) translateZ(-80px) rotateY(-8deg) scale(0.9)'
              opacity = 0.95
            } else {
              transform = 'translateZ(-150px) scale(0.78)'
              opacity = 0.72
            }

            return (
              <div
                key={src}
                className="carousel-item"
                style={{ transform, opacity }}
              >
                <img src={src} alt={`carousel-${i}`} />
              </div>
            )
          })}
        </div>

        {/* Dots */}
        <div className="mt-4 flex items-center justify-center gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`carousel-dot ${i === index ? 'active' : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
