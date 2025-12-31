import React from 'react';
import Slider from 'react-slick';
import { Link } from 'react-router-dom';

const HeroCarousel = () => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    arrows: false,
  };

  const slides = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop',
      title: 'Summer Collection 2025',
      subtitle: 'Up to 50% Off on New Arrivals',
      buttonText: 'Shop Now',
      link: '/shop',
      color: 'text-white',
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop',
      title: 'Exclusive Electronics',
      subtitle: 'Latest Gadgets at Unbeatable Prices',
      buttonText: 'Explore',
      link: '/shop',
      color: 'text-white',
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2071&auto=format&fit=crop',
      title: 'Winter Fashion Trends',
      subtitle: 'Stay Warm in Style',
      buttonText: 'View Collection',
      link: '/shop',
      color: 'text-white',
    },
  ];

  return (
    <div className="relative overflow-hidden mb-8">
      <Slider {...settings}>
        {slides.map((slide) => (
          <div key={slide.id} className="relative h-[400px] md:h-[500px] w-full outline-none">
            <img 
              src={slide.image} 
              alt={slide.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <div className="text-center px-4">
                <h2 className={`text-3xl md:text-5xl font-bold mb-4 ${slide.color} drop-shadow-lg`}>
                  {slide.title}
                </h2>
                <p className={`text-lg md:text-xl mb-8 ${slide.color} drop-shadow-md`}>
                  {slide.subtitle}
                </p>
                <Link 
                  to={slide.link} 
                  className="bg-primary hover:bg-red-600 text-white font-semibold py-3 px-8 rounded-full transition duration-300 shadow-lg transform hover:scale-105 inline-block"
                >
                  {slide.buttonText}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default HeroCarousel;
