import { useState } from "react";
import { Row, Col, Form, Alert, Container } from "react-bootstrap";

import ContactImage from "assets/images/contact1.png";
import { emailSchema, phoneNumberAutoFormat } from "utils";
import { useMutation } from "@apollo/client";
import { CONTACT } from "graphql/mutations";
import { CustomButton, CustomInput } from "components";
import { useTranslate, useFormWithYup, Yup } from "hooks";
import { Footer } from "components/layouts/main-layout/footer";
import { Email } from "components/ui-elements/email";

type FormData = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export default function ContactPage() {
  const t = useTranslate();
  const [showSucessMessage, setShowSucessMessage] = useState(false);

  const schema = Yup.object().shape({
    name: Yup.string().required(
      `${t("pages.contact.message.validation.name")}`
    ),
    email: emailSchema(
      `${t("common.messages.error.emailRequired")}`,
      `${t("common.messages.error.invalidEmail")}`
    ),
    phone: Yup.string()
      .required(`${t("pages.contact.message.validation.phoneNumber")}`)
      .matches(
        /^\d{3}-\d{4}-\d{4}$/,
        `${t("pages.contact.message.validation.invalidPhoneNumber")}`
      ),
    message: Yup.string().required(
      `${t("pages.contact.message.validation.message")}`
    ),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useFormWithYup<FormData>({
    validationSchema: schema,
    onSubmit: (data: FormData) => {
      // API Call
      contactMutation({ variables: { input: { ...data } } });
    },
  });

  const [contactMutation, { loading }] = useMutation(CONTACT, {
    onCompleted: async ({ contact: { status } }) => {
      // Reset form data
      reset();
      handleShowSucessMessage();
    },
    onError: async (error) => {
      console.log(error);
    },
  });

  const handleShowSucessMessage = () => {
    setShowSucessMessage(true);
    setTimeout(function () {
      setShowSucessMessage(false);
    }, 5000);
  };

  const handlePhoneInputChange = (e: any) => {
    let value = phoneNumberAutoFormat(e.target.value);
    setValue("phone", value);
  };

  return (
    <div>
      <div className="container-main" style={{ marginBottom: "100px" }}>
        <Container style={{ height: "580px" }}>
          <Row className="justify-content-center py-5">
            <Col md={6}>
              <h3 className="heading mb-4 contact-heading" id="contact-heading">
                {t("pages.contact.title")}
              </h3>
              <p className="contact-des">{t("pages.contact.description")}</p>
              <p>
                <img
                  style={{ marginLeft: "170px", marginTop: "57px" }}
                  src={ContactImage}
                  alt="contact"
                  width="58%"
                  height="100%"
                  className="img-fluid"
                />
              </p>
            </Col>
            <Col md={6}>
              <Form
                className="mb-5"
                id="contactForm"
                name="contactForm"
                noValidate
                onSubmit={handleSubmit}
              >
                <Row>
                  <Col md={12}>
                    <CustomInput
                      controlId="name"
                      placeholder={`${t("pages.contact.form.name")}`}
                      formGroupClassName="mb-3"
                      type="text"
                      {...register("name")}
                      errorMessage={errors.name?.message}
                      isInvalid={!!errors.name}
                      hookForm={register("name")}
                    />
                  </Col>
                </Row>
                <Row>
                  <Col md={12}>
                    <CustomInput
                      controlId="email"
                      placeholder={`${t("pages.contact.form.email")}`}
                      formGroupClassName="mb-3"
                      type="text"
                      {...register("email")}
                      errorMessage={errors.email?.message}
                      isInvalid={!!errors.email}
                      hookForm={register("email")}
                    />
                  </Col>
                </Row>
                <Row>
                  <Col md={12}>
                    <Form.Group className="mb-3" controlId="phone">
                      <CustomInput
                        //name='phone'
                        controlId="phone"
                        placeholder={`${t("pages.contact.form.phone")}`}
                        formGroupClassName="mb-3"
                        type="tel"
                        {...register("phone")}
                        errorMessage={errors.phone?.message}
                        isInvalid={!!errors.phone}
                        hookForm={register("phone", {
                          onChange: handlePhoneInputChange,
                        })}
                        maxLength={13}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={12}>
                    <CustomInput
                      //name='message'
                      controlId="message"
                      as="textarea"
                      cols="30"
                      rows="7"
                      placeholder={`${t("pages.contact.form.message")}`}
                      formGroupClassName="mb-3"
                      type="text"
                      {...register("message")}
                      errorMessage={errors.message?.message}
                      isInvalid={!!errors.message}
                      hookForm={register("message")}
                    />
                  </Col>
                </Row>
                <Row>
                  <Col md={12}>
                    <CustomButton
                      variant="primary"
                      type="submit"
                      isLoading={loading}
                    >
                      {t("pages.contact.button.sendMessage")}
                    </CustomButton>
                  </Col>
                </Row>
              </Form>

              {showSucessMessage && (
                <Alert variant="success">
                  {t("pages.contact.message.success.thankyou")}
                </Alert>
              )}
            </Col>
          </Row>
        </Container>
      </div>
      <Email ContactUs={true}/>
      <Footer />
    </div>
  );
}