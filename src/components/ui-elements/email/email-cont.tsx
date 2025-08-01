import { useMutation } from "@apollo/client";
import { Button, Col, Container, Form, Row } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import { CustomButton, CustomInput } from "components";
import { USERSAVE } from "graphql/mutations";
import { Yup, useFormWithYup, useNavigation, useTranslate } from "hooks";
import { APP_ROUTES } from "router/routes";
import { UserHelper } from "utils";
import Content from "./content";
import { emailSchema } from "utils";
import { useEffect, useRef, useState } from "react";

type FormData = {
  email: string;
};

interface IProp {
ContactUs?:boolean;
}

const Email = ({ContactUs}:IProp) => {
  const t = useTranslate();
  const goto = useNavigation();
  const [validateEmail, setValidateEmail] = useState('');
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
    formState: { errors,isDirty, dirtyFields },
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
    setValue('email', newValue, { shouldValidate: true });
    setEmailTouched(true);
    if (!newValue) {
      clearErrors('email');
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
    const emailValue = getValues('email');
    if (emailValue.trim() === '') {
      clearErrors('email');
      setEmailTouched(false); 
    } else {
      trigger('email');
    }
  };
  


  return (
    <>
      <Row className="justify-content-center row">
        <div className={`how-it-worked ${ContactUs ?'Contactus':''}`}>
          <div className="justify-Cont directionn">
            <h4 className="cont-heading-email">{t("pages.home.email")}</h4>
            <p className="cont-subtitle">{t("pages.home.emailsubtitle")}</p>
            <Form
              noValidate
              className="form-padding"
              style={{ width: "100%" }}
              onSubmit={handleSubmit}
            >
              <div style={{ marginTop: "0px" }} className="subscribe-section">
                <Row className="justify-content-center">
                  <Col xs={12} md={8} lg={8} className="mb-4">
                  <div className={`custom-input-error-message ${errors.email ? 'show' : ''}`}>
                    <CustomInput
                      controlId="email"
                      className="placeholder-white form-field"
                      style={{height:"54px"}}
                      type="email"
                      errorMessage={errors.email?.message}
                      isInvalid={!!errors.email}
                      hookForm={register("email")}
                      placeholder={t("errorMessages.AddyourEmail") as string}
                      
                      ref={emailInputRef}
                      onChange={handleEmailChange}
                    />
                    </div>
                  </Col>
                  <Col xs={12} md={3} lg={3} className="mb-2">
                    <div className="justify-Cont">
                      <button
                        className=" submit-button "
                        type="submit"
                        style={{color:"white", fontWeight:"600"}}
                        // isLoading={loading}
                      >
                        {t("pages.reports.stepper.submit")}
                      </button>
                    </div>
                  </Col>
                </Row>
              </div>
            </Form>
          </div>
        </div>
      </Row>
    </>
  );
};

export default Email;