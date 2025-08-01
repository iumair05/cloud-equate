import { LanguageSelector } from "components";
import { useTranslate } from "hooks";
import { Card, Col, Container, Row } from "react-bootstrap";
import { CustomFooter } from "./custom-footer";
import footerlogo from "assets/images/Logo1.png";
import footerLinks from "assert/images/footerLinks.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
  faEnvelope,
  faPhone,
  faMapMarkerAlt,
} from "@fortawesome/free-solid-svg-icons";
import { link } from "fs";

export function Footer() {
  const t = useTranslate();
  return (
    <footer
      id="custom-footer-main"
      className="custom-footer text-center text-lg-start text-muted footer-margin-top "
      style={{ backgroundColor: "black", zIndex: -9999 }}
    >
      <Container className="footerTop">
        <Row>
          <Col md={4} style={{ width: "34%" }} className="set-size">
            <div>
              <img src={footerlogo} className="footer-logo" alt="Footer Logo" />
            </div>

            <div className="responsive-col margin-content">
              <p className="footer-content">{t("footer.content")}</p>
              <p className="footer-content2">
                <strong
                  className="footer-content "
                  style={{ fontWeight: "700" }}
                >
                  {t("footer.content1")}
                </strong>
                <br />
                {t("footer.content2")}
                <br />
                {t("footer.contentp2")}
              </p>
            </div>
          </Col>
          <Col md={4} className="second-contant responsive-col ">
            <div className="contanct-us-heading">
              <strong className="contact ">{t("footer.contactus")}</strong>
            </div>
            <div className="text-white  contactUs">
              <div className=" mb-2 ">
                <span className="px-3">
                  <FontAwesomeIcon icon={faPhone} />
                </span>

                <span>
                  <span className="">{t("footer.phone")}</span>+65
                  8785 1775
                </span>
              </div>
              <div className="mb-2 cotact-info">
                <span className="px-3">
                  <FontAwesomeIcon icon={faEnvelope} />
                </span>
                <span>
                  <span className=""> {t("footer.email")} </span>
                 <span className="email-add">contact@kaizenblue.io</span> 
                </span>
              </div>

              <div className="address-info">
                <span style={{ marginRight: "20px" }}>
                  <FontAwesomeIcon icon={faMapMarkerAlt} />
                </span>
                <span>
                  <span className="">{t("footer.address")}</span>
                  {t("footer.addressdetail")}
                </span>
              </div>
            </div>
          </Col>
          <Col md={3} className="responsive-col second-content">
            <div
              style={{ paddingLeft: "15px", marginTop: "28px" }}
              className="follow"
            >
              <span className="contact ">{t("footer.followus")}</span>
              <div className="followus">
                <img src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1706776175/icons_nessjp.png" />
              </div>
            </div>
            <div style={{ paddingLeft: "15px", marginTop: "56px" }}>
              <span className="contact ">{t("footer.language")}</span>
              <Col style={{ marginTop: "26px" }} className="lang">
                <LanguageSelector />
              </Col>
            </div>
          </Col>
        </Row>
        <Col
          className="d-flex justify-content-center align-items-center"
          style={{ marginTop: "50px", marginBottom: "50px" }}
        >
          <span className="text-white ">
            {t("footer.copyRight")} © {new Date().getFullYear()}
            {t("footer.allRights")}
          </span>
        </Col>
      </Container>

      {/* <CustomFooter/> */}
    </footer>
  );
}
