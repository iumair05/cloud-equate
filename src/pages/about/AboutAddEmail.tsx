import { useTranslation } from "react-i18next";
import { Yup, useFormWithYup, useNavigation, useTranslate } from "hooks";
import { APP_ROUTES } from "router/routes";
import { useEffect, useRef, useState } from "react";

import { Button, Col, Container, Form, Row } from "react-bootstrap";
import { useMutation } from "@apollo/client";
import { toast } from "react-toastify";
import { USERSAVE } from "graphql/mutations/user.mutations";
import { CustomInput } from "components";

type FormData = {
  email: string;
};

const AboutAddEmail = () => {
  const t = useTranslate();
  const goto = useNavigation();
  const [validateEmail, setValidateEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [saveEmailMutation, { loading }] = useMutation(USERSAVE, {
    onCompleted: async ({ saveEmail }) => {
      // Handle the response if needed

      // Show message
      toast.success(t("pages.home.message.success.emailSaved"));
    },
    onError: async (error) => {
      console.error(error);
    },
  });
  const schema = Yup.object().shape({
    email: Yup.string()
      .email(`${t("common.messages.error.invalidEmail")}`)
      .required(`${t("common.messages.error.emailRequired")}`),
  });

  const {
    register,
    handleSubmit,
    reset,
    trigger,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isDirty, dirtyFields },
    setError,
  } = useFormWithYup<FormData>({
    validationSchema: schema,
    onSubmit: (data: FormData) => {
      const { email } = data;
      setValidateEmail(email);
      const inputData = {
        input: {
          email,
        },
      };
      // Call the GraphQL mutation to save the email
      saveEmailMutation({ variables: inputData });
      // Reset the form to clear the email field
      reset();
    },
  });

  const handleEmailChange = (event: any) => {
    const newValue = event.target.value;
    setValue("email", newValue, { shouldValidate: true });
    setEmailTouched(true);
    if (!newValue) {
      clearErrors("email");
      setEmailTouched(false);
    }
    trigger("email");
  };

  useEffect(() => {
    if (emailInputRef.current) {
      emailInputRef.current.focus();
    }
  }, []);

  const handleEmailBlur = () => {
    const emailValue = getValues("email");
    if (emailValue.trim() === "") {
      clearErrors("email");
      setEmailTouched(false);
    } else {
      trigger("email");
    }
  };

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8}>
          <div className="about_main_email">
            <Row>
              <Col md={6}>
                <div className="about_email_left">
                  <div className="about_email_title">
                    <p>{t("pages.about.aboutEmail.title")}</p>
                  </div>
                  <div className="about_email_description">
                    <p>{t("pages.about.aboutEmail.content")}</p>
                  </div>
                  <div className="form_email">
                    {/* <Form style={{ display: "flex", gap: "10px" }} className="form_wrapper"> */}
                    <Form
                      noValidate
                      style={{ display: "flex", gap: "10px" }}
                      className="form_wrapper"
                      onSubmit={handleSubmit}
                    >
                      {/* <Form.Group className="mb-3" style={{ width: "323px" }}> */}
                      {/* <Form.Control
                       className="inputEmail"
                          // style={{ height: "47px", width: "323px" }}
                          type="text"
                          placeholder="Add your email"
                          {...register('email')}
                        />
                      </Form.Group> */}
               
                      <CustomInput
                        controlId="email"
                        className="placeholder-white form-field form-email-about " 
                        // style={{ height: "47px", width: "323px" }}
                        type="email"
                        errorMessage={errors.email?.message}
                        isInvalid={!!errors.email}
                        hookForm={register("email")}
                        placeholder={t("errorMessages.AddyourEmail") as string}
                        ref={emailInputRef}
                        onChange={handleEmailChange}
                        aboutusEmail={true}
                      />
                     
                   
                      <Button
                        variant="primary"
                        type="submit"
                        className="email_btn"
                      >
                        {t("pages.reports.stepper.submit")}
                      </Button>
                    </Form>
                  </div>
                </div>
              </Col>
              <Col md={6}>
                <div className="about_email_img">
                  <img
                    src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1714716073/asset_2_2x_1_360_jin8wu.png"
                    alt=""
                    className="img-fluid"
                  />
                </div>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default AboutAddEmail;
