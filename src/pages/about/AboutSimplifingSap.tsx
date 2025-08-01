
import { useTranslation } from "react-i18next";

const AboutSimplifyingSap = () => {
  const { t } = useTranslation();
  return (
    <>
      <div>
        <div className="main_wrapper_sap">
          <div className="about_sap_img">
            <img src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1714716028/group_9152_360_zbclkv.png" className="sap_img_"/>
          </div>
          <div className="about_simplifying_sap">
            <div className="about_sap_title">
              {t("pages.about.aboutSimplifyingSap.title")}
            </div>
            <div className="about_sap_content">
              <p> {t("pages.about.aboutSimplifyingSap.content")}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default AboutSimplifyingSap;