
import { Card, CardGroup, Container, Row, Col } from "react-bootstrap";

import EstimateImage from "assets/images/Group (2).png";
import RequireImage from "assets/images/Group (1).png";
import UploadImage from "assets/images/Group.png";
import { useTranslation } from "react-i18next";

const GeneratePricingSteps = () => {
  const { t } = useTranslation();

  return (
    <div className="card-container-outer" style={{width: "100%", display: "flex", justifyContent :"center"}}>
    <div className="card-container" style={{maxWidth: "1300px"}}>
      <Row className="justify-content-center row">
        <div>
          <CardGroup >
            <Card
              className="my-card boxShadow rounded"
              style={{ border: "none", textAlign: "left", }}
            >
              <Card.Body style={{ marginBottom: "12px" }}>
                <Card.Img
                  className=" first-image firstimagewidth "
                  style={{ maxWidth: "30%" }}
                  src={UploadImage}
                />
                <Card.Title
                className="fontSizeapply firstcardpadding card-title mt-3"
                style={{ padding: "3%"   }}
              >
                {t("pages.home.card1")}
                <br className="responsive-br"/> {t("pages.home.cardtitle")}
              </Card.Title>
                <Card.Text className="mt-3 mx-2 fontSizep">
                  {t("pages.home.card1description")}
                </Card.Text>
              </Card.Body>
            </Card>

            <Card
              className="my-card boxShadow rounded "
              style={{ border: "none", textAlign: "left" }}
            >
              <Card.Body style={{ marginBottom: "12px" }}>
                <Card.Img
                  className="secondimagewidth"
                  style={{ maxWidth: "30%" }}
                  src={RequireImage}
                />
              <Card.Title
                className="fontSizeapply mt-3 h2"
                style={{ padding: "3%" , }}
              >
                {t("pages.home.step2")}
                <br className="responsive-br"/>{t("pages.home.step2title")}{" "}
              </Card.Title>
                <Card.Text className=" mt-3 fontSizep card2padding">
                  {t("pages.home.step2Description")}
                </Card.Text>
              </Card.Body>
            </Card>

            <Card
              className="my-card boxShadow rounded "
              style={{ border: "none", textAlign: "left" }}
            >

              <Card.Body style={{ marginBottom: "12px" }}>
                <Card.Img
                  className=" thirdimagewidth"
                  style={{ maxWidth: "30%" }}
                  src={EstimateImage}
                />
              <Card.Title
                className="fontSizeapply mt-3 "
                style={{ padding: "3%", }}
              >
                {t("pages.home.step3")}
                <br className="responsive-br"/>{t("pages.home.step3title")}
              </Card.Title>
                <Card.Text className="fontSizep mt-3 ml-3 mr-3">
                  {t("pages.home.step3EmailYourPrice")}
                </Card.Text>
              </Card.Body>
            </Card>
          </CardGroup>
        </div>
      </Row>
    </div>
    </div>
  );
};

export default GeneratePricingSteps;
