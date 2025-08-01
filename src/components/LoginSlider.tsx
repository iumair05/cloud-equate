import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import slider1 from ".././assets/images/slider1.png";
import { useTranslate } from "hooks";

export default function LoginSlider() {
const t = useTranslate()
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
          className="swiper-wrapper text-white pb-3"
        >
          <SwiperSlide>
            <img
              src={slider1}
              alt=""
              className="img-fluid mb-2" // Add margin-bottom using Bootstrap spacing utility
            />

            <h3 className="mb-2 text-center">{t("loginSlider.new-feature")}</h3>
            <p className="mb-3 text-center">
              Lorem, ipsum dolor sit amet consectetur adipisicing elit.
              Quibusdam provident voluptate temporibus voluptatum optio
              doloribus mollitia.
            </p>
          </SwiperSlide>
          <SwiperSlide>
            <img src={slider1} alt="" className="img-fluid mb-3" />
            <h3 className="mb-2 text-center">{t("loginSlider.new-feature")}</h3>
            <p className="mb-3 text-center">
              Lorem, ipsum dolor sit amet consectetur adipisicing elit.
              Quibusdam provident voluptate temporibus voluptatum optio
              doloribus mollitia.
            </p>
          </SwiperSlide>
          <SwiperSlide>
            <img src={slider1} alt="" className="img-fluid mb-3" />
            <h3 className="mb-2 text-center">{t("loginSlider.new-feature")}</h3>
            <p className="mb-3 text-center">
              Lorem, ipsum dolor sit amet consectetur adipisicing elit.
              Quibusdam provident voluptate temporibus voluptatum optio
              doloribus mollitia.
            </p>
          </SwiperSlide>
          <SwiperSlide>
            <img src={slider1} alt="" className="img-fluid mb-3" />
            <h3 className="mb-2 text-center">{t("loginSlider.new-feature")}</h3>
            <p className="mb-3 text-center">
              Lorem, ipsum dolor sit amet consectetur adipisicing elit.
              Quibusdam provident voluptate temporibus voluptatum optio
              doloribus mollitia.
            </p>
          </SwiperSlide>
        </Swiper>
      </div>
    );
}
