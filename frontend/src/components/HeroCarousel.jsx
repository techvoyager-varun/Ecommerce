import React from 'react';
import Slider from 'react-slick';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';

const HeroCarousel = () => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 600,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    arrows: false,
    pauseOnHover: true,
    fade: true,
    cssEase: 'cubic-bezier(0.7, 0, 0.3, 1)',
  };

  const slides = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop',
      title: 'Summer Collection 2025',
      subtitle: 'Up to 50% off on new arrivals. Discover the latest trends.',
      buttonText: 'Shop Now',
      link: '/shop?category=Fashion',
      gradient: 'from-black/70 via-black/40 to-transparent',
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop',
      title: 'Exclusive Electronics',
      subtitle: 'Latest gadgets at unbeatable prices. Upgrade your tech game.',
      buttonText: 'Explore',
      link: '/shop?category=Electronics',
      gradient: 'from-black/70 via-black/40 to-transparent',
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2071&auto=format&fit=crop',
      title: 'Winter Fashion Trends',
      subtitle: 'Stay warm in style. Premium quality at everyday prices.',
      buttonText: 'View Collection',
      link: '/shop',
      gradient: 'from-black/70 via-black/40 to-transparent',
    },
  ];

  return (
    <div className="relative overflow-hidden">
      <Slider {...settings}>
        {slides.map((slide) => (
          <div key={slide.id} className="relative h-[350px] md:h-[480px] lg:h-[520px] w-full outline-none">
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className={`absolute inset-0 bg-gradient-to-r ${slide.gradient} flex items-center`}>
              <div className="max-w-7xl mx-auto px-4 lg:px-6 w-full">
                <div className="max-w-lg animate-fade-in-up">
                  <span className="inline-block bg-primary/90 text-white text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-md mb-5">
                    Limited Time Offer
                  </span>
                  <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 leading-tight drop-shadow-2xl">
                    {slide.title}
                  </h2>
                  <p className="text-base md:text-lg text-white/80 mb-8 leading-relaxed max-w-md">
                    {slide.subtitle}
                  </p>
                  <Link
                    to={slide.link}
                    className="inline-flex items-center bg-primary hover:bg-primary-dark text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 btn-press group"
                  >
                    {slide.buttonText}
                    <FaArrowRight className="ml-2 text-sm group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default HeroCarousel;
