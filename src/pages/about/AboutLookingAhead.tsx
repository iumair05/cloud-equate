import { useTranslation } from "react-i18next";

import { Footer } from "components/layouts/main-layout/footer";
import AboutAddEmail from "./AboutAddEmail";
import { useNavigate } from "react-router-dom";
import { APP_ROUTES } from "router/routes";


export const AboutLookingAhead = () => {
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
      <div className="about_main">
        <div className="main_looking_ahead">
          <div className="looking_ahead_title">
            <div style={{ fontWeight: "700px" }}>
              {t("pages.about.lookingAhead.title")}
            </div>
          </div>
          <div className="looking_ahead_content">
            <p> {t("pages.about.lookingAhead.content")}</p>
          </div>
          <div>
          <a
               href="#getStartedSection"
               className="looking_ahead_btn"
               onClick={handleGetStartedClick}
       >
              {t("pages.about.lookingAhead.button")}
          </a>
          </div>
        </div>
        <AboutAddEmail />
        <Footer />
      </div>
    </>
  );
};

export default AboutLookingAhead;