import { useTranslation } from "react-i18next";
import GeneratePricingSteps from "./generate-pricing-steps";
import { HowItWork, Partner, SizingReportUpload } from "components";
import landingImage from "assets/images/Group8993.png";
import { Email } from "components/ui-elements/email";
import Configure from "components/ui-elements/sizing-report-upload/configure";
import { APP_ROUTES } from "router/routes";
import { useNavigate } from "react-router-dom";
import { Footer } from "components/layouts/main-layout/footer";


export default function HomePage() {
  const { t } = useTranslation();
  const goto = useNavigate();
  const handleGetStartedClick = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    event.preventDefault();
    goto(APP_ROUTES.LOGIN);
  };

  return (
    <div style={{ overflow: "hidden", background: "#F8F9FB" }}>
      <div className="landing_banner_main_wrapper">
        <div className="landing_banner_inner_wrapper">
          <div className="content_landing_wrapper_main">
            <div className="content_landing_wrapper">
              <div id="landing-page-main-heading">
                <h3 style={{ color: "white" }}> {t("pages.home.title1")}</h3>
                <h3 style={{ color: "#FFC700" }}>{t("pages.home.title2")}</h3>
                <h3 style={{ color: "white" }}>{t("pages.home.title3")}</h3>
                <p style={{ color: "white" }} className="content-font-p">
                  {t("pages.home.description1")}
                </p>
                <div className="btn_landing_wrapper">
                  <a
                    href="#getStartedSection"
                    className="landing_banner_button fw-bold"
                    onClick={handleGetStartedClick}
                  >
                    {t("pages.home.get")}
                  </a>
                </div>
              </div>
              <div className={"image_banner_class"}>
                <div className={`content_image_wrapper image_banner_class`}>
                  <img src={landingImage} alt="" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ background: "#F8F9FB" }}>
        <Configure />
        <section id="getStartedSection " style={{ background: "#fff" }}>
          <HowItWork />
          <GeneratePricingSteps />
          <Email />

          <Footer />
        </section>
      </div>
    </div>
  );
}
