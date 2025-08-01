import { useTranslation } from "react-i18next";

import { Card, CardGroup, Container, Row, Col } from "react-bootstrap";

export const AboutWhyCloudEquate = () => {
  const { t } = useTranslation();
  return (
    <>
      <div className="about_why_cloudequate">
        <div className="about_why_cloudequate_title">
          {t("pages.about.aboutWhyCloudEquate.title")}
        </div>
        <Row className="justify-content-center row cardsPadding">
          <div>
            <CardGroup style={{ marginTop: 40 }}>
              <Card className="my-card boxShadow rounded">
                <Card.Body style={{ marginBottom: "12px" }}>
                  <Card.Img
                    className=" first-image firstimagewidth "
                    style={{ maxWidth: "30%", height: 100, width: 100 }}
                    src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1714716037/group_9153_360_tqmucn.png"
                  />
                  <Card.Title
                    className="fontSizeapply firstcardpadding card-title mt-3"
                    style={{ padding: "3%" }}
                  >
                    {t("pages.about.aboutWhyCloudEquate.card1.title")}
                    <br className="responsive-br" />{" "}
                    {t("pages.about.aboutWhyCloudEquate.card1.title2")}
                  </Card.Title>
                  <Card.Text className=" mt-3 fontSizep aboutCard">
                    {t("pages.about.aboutWhyCloudEquate.card1.content")}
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
                    style={{ maxWidth: "30%", width: 142, height: 120 }}
                    src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1714716056/image_26_360_phj7fk.png"
                  />
                  <Card.Title
                    className="fontSizeapply mt-3 h2"
                    style={{ paddingLeft: "2%" }}
                  >
                    {t("pages.about.aboutWhyCloudEquate.card2.title")}
                    <br className="responsive-br" />
                    {t("pages.about.aboutWhyCloudEquate.card2.title2")}{" "}
                  </Card.Title>
                  <Card.Text className=" mt-3 fontSizep  aboutCard">
                    {t("pages.about.aboutWhyCloudEquate.card2.content")}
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
                    style={{ maxWidth: "30%", height: 100, width: 100 }}
                    src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1714716064/telegram_1__1__360_uthane.png"
                  />
                  <Card.Title
                    className="fontSizeapply mt-3 "
                    style={{ padding: "3%" }}
                  >
                    {t("pages.about.aboutWhyCloudEquate.card3.title")}
                    <br className="responsive-br" />
                    {t("pages.about.aboutWhyCloudEquate.card3.title2")}
                  </Card.Title>
                  <Card.Text className="fontSizep mt-3 ml-3 mr-3 aboutCard">
                    {t("pages.about.aboutWhyCloudEquate.card3.content")}
                  </Card.Text>
                </Card.Body>
              </Card>
            </CardGroup>
          </div>
        </Row>
      </div>
    </>
  );
};

export default AboutWhyCloudEquate;

