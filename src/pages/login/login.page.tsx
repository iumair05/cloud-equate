import { SizingStats } from "components";
import { useTranslate } from "hooks";
import { useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { UserHelper } from "utils";
import LoginForm from "./login-form";
import OTPVerificationForm from "./otp-verification-form";
import { Link } from "react-router-dom";
import sapQuickPricer from "../../assets/images/sap-quick-pricer.png";
import registerPic from "../../assets/images/register-pic.png";
import support from "../../assets/images/support.png";
import cloudEquate from "../../assets/images/cloud-equate.png";
import LoginSlider from "components/LoginSlider";
import RegisterSlider from "components/RegisterSlider";

export default function LoginPage() {
  const t = useTranslate();
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  const sizingReportId = UserHelper.getSizingReportId();

  return (
    <>
      <div style={{ backgroundColor: "#DFF2FE",  minHeight: "calc(100vh - 72px)"}}>
        <div className="d-flex justify-content-center align-items-center h-100 p-4">
          <div className="col-md-9 col-12">
            <Row className="justify-content-center m-3">
              <Col
                md={6}
                style={{ backgroundColor: "white" }}
                className="p-4 rounded-2 rounded-start-2"
              >
                <div>
                  <img
                    src={cloudEquate}
                    alt="cloud Equater image"
                    className="img-fluid"
                    width={270}
                  />
                </div>

                <div className="mt-4 mx-md-3 mx-0">
                  <h3 className="heading mb-4 fw-bold">
                    {t(
                      `${
                        showOtpForm
                          ? "pages.login.otp.title"
                          : "pages.login.title"
                      }`
                    )}
                  </h3>

                  <p className="text-secondary">
                    {t(
                      `${
                        showOtpForm
                          ? "pages.login.otp.description"
                          : "pages.login.description"
                      }`
                    )}
                  </p>

                  <p className="fw-semibold">
                    {t(`${showOtpForm ? "" : "pages.login.companyEmail"}`)}
                  </p>

                  {/* {sizingReportId && <SizingStats sizingReportId={sizingReportId} />} */}

                  {showOtpForm ? (
                    <OTPVerificationForm userEmail={userEmail} />
                  ) : (
                    <LoginForm
                      setShowOtpForm={setShowOtpForm}
                      setUserEmail={setUserEmail}
                    />
                  )}

                  <div className="mt-md-5 mt-2 text-secondary">
                    {t("pages.login.donthaveaccount")} {" "}
                    <Link className="fw-bolder link-offset-2" to={"/register"}>
                      {" "}
                      {t("pages.login.signupnow")}
                    </Link>
                  </div>
                </div>
              </Col>

              <Col
                md={6}
                style={{ backgroundColor: "#0D61BB" }}
                className="p-3 rounded-end-2 "
              >
                <div className="d-flex justify-content-center align-items-center my-4">
                  {/* <img src={support} alt="" width={120} /> */}
                </div>
<RegisterSlider/>
              
              </Col>
            </Row>
          </div>
        </div>
      </div>
    </>
  );
}
