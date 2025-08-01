import { Row, Col, Container } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { Header } from "components/layouts/main-layout/header";
import { RadialGradient } from "@react-pdf/renderer";
import "../../assets/scss/_common.scss";
import AboutCloudEquate from "./AboutCloudEquate";
import AboutSimplifyingSap from "./AboutSimplifingSap";

import { Footer } from "components/layouts/main-layout/footer";
import AboutWhyCloudEquate from "./AboutWhyCloudEquate";
import AboutLookingAhead from "./AboutLookingAhead";

export default function AboutPage() {
  const { t } = useTranslation();
  return (
    <>
      <div className="about_main_wrapper">
        <div className="about_top">
          <div className="about_top_inner_content">
            <div className="desc-about">{t("pages.about.description")}</div>
          </div>
        </div>
        <AboutCloudEquate />
        <AboutSimplifyingSap />
        <AboutWhyCloudEquate />
        <AboutLookingAhead />
      </div>
    </>
  );
}
