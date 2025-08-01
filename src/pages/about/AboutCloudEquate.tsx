import { APP_ROUTES } from "router/routes";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";


const AboutCloudEquate = () => {
  const { t } = useTranslation();
  const goto = useNavigate();
  const handleGetStartedClick = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    event.preventDefault();
    goto(APP_ROUTES.LOGIN);
  };
  return (
    <>
      <div className="main_cloud_equate">
        <div className="about_cloud_equate">
          <div className="cloudequate_title">
            {t("pages.about.aboutCloudEquate.title")}
          </div>
          <div className="cloudequate">
          <div className="cloudequate_content">
             {t("pages.about.aboutCloudEquate.content")}
          </div>
          <div>
          <a
      href="#getStartedSection"
      className="get_started_btn"
      onClick={handleGetStartedClick}
    >
      {t("pages.about.aboutCloudEquate.button")}
    </a>
            </div>
          </div>
        </div>
        <div>
          <div className="about_cloudequate_img">
            <img src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1714715892/group_9155_480_iaozx0.png"  className="about_img_"/>
          </div>
        </div>
      </div>
    </>
  );
};
export default AboutCloudEquate;