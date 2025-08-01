import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import slider1 from "../assets/images/Slider-1.png";
import slider2 from "../assets/images/Slider-2.png";
import slider3 from "../assets/images/Slider-3.png";
import { useTranslate } from "hooks/useTranslate";

function SlideContent({ imgSrc, title, description }: any) {
  return (
    <div  className="d-flex flex-column align-items-center justify-content-center">
      <img src={imgSrc} alt={title} height={320} width={328} className="mb-3" />

      <p className="mb-3 text-center">{description}</p>
    </div>
  );
}

export default function RegisterSlider() {
  const t = useTranslate();
  const slidesData = [
    {
      id: 1,
      // title: t("pages.login.slider.title"),
      description: t("pages.login.slider.description1"),
      imgSrc: slider1,
    },
    {
      id: 2,
      // title: t("pages.login.slider.title"),
      description: t("pages.login.slider.description2"),
      imgSrc: slider2,
    },
    {
      id: 3,
      //title: t("pages.login.slider.title"),
      description: t("pages.login.slider.description3"),
      imgSrc: slider3,
    },
  ];

  return (
    <div className="container-fluid d-flex align-items-center justify-content-center">
      <Swiper
        spaceBetween={30}
        centeredSlides={true}
        autoplay={{
          delay: 2000,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
        }}
        navigation={true}
        modules={[Autoplay, Pagination, Navigation]}
        className="swiper-wrapper text-white pb-3 mt-5"
      >
        {slidesData.map((slide) => (
          <SwiperSlide key={slide.id}>
            <SlideContent
              imgSrc={slide.imgSrc}
              description={slide.description}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
