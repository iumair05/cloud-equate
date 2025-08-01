import { REGIONS } from "graphql/queries";

import { useMutation, useQuery } from "@apollo/client";
import { Card, Col, Container, Form, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { APP_ROUTES } from "router/routes";
import { StorageHelper, StorageKeys } from "utils";

import {
  CustomButton,
  CustomInput,
  CustomSelect,
  SizingStats,
  CustomCheckbox,
  SelectOption,
} from "components";

import { UserInfo } from "entities/models";
import { USERCREATE, USERSAVE } from "graphql/mutations";
import { useFormWithYup, useNavigation, useTranslate, Yup } from "hooks";
import { companyEmailSchema, UserHelper } from "utils";
import { ToasterHelper } from "utils/toaster.helper";

import support from "../../assets/images/support.png";

import RegisterSlider from "components/RegisterSlider";
import { useEffect, useState } from "react";

export default function RegisterPage() {
  const t = useTranslate();
  const goto = useNavigation();
  const [region, setRegions] = useState(true);
  const [loadingState, setLoadingState] = useState(false);
  const [selectedJobTitle, setSelectedJobTitle] = useState("Please select...");
  const schema = Yup.object().shape({
    // name: Yup.string().required(`${t("pages.register.message.validation.name")}`),
    firstName: Yup.string()
      .matches(/^[A-Za-z ]*$/, {
        message: "Only alphabets  are allowed",
        excludeEmptyString: true,
      })
      .required(`${t("pages.register.message.validation.name")}`),
    lastName: Yup.string()
      .matches(/^[A-Za-z ]*$/, {
        message: "Only alphabets are allowed",
        excludeEmptyString: true,
      })
      .required(`${t("pages.register.message.validation.name")}`),
    email: companyEmailSchema(
      `${t("pages.register.message.validation.companyEmail")}`,
      `${t("common.messages.error.invalidEmail")}`,
      `${t("common.messages.error.mustCompanyEmail")}`
    ),
    jobTitle: Yup.string().required(
      `${t("pages.register.message.validation.jobTitle")}`
    ),
    companyName: Yup.string().required(
      `${t("pages.register.message.validation.companyName")}`
    ),

    agreeToTerms: Yup.boolean()
      .oneOf(
        [true],
        `${t("pages.register.message.validation.agreeToTermCondition")}`
      )
      .required(),
  });

  const sizingReportId = UserHelper.getSizingReportId();

  const {
    register,
    handleSubmit,
    formState: { errors },
    isSubmitting,
  } = useFormWithYup<UserInfo>({
    validationSchema: schema,
    onSubmit: (data: UserInfo) => {
      let users = {
        email: data.email,
        companyName: data.companyName,
        jobTitle: data.jobTitle,
        receiveOffers: data.receiveOffers,
        agreeToTerms: data.agreeToTerms,
        name: `${data.firstName} ${data.lastName}`,
      };
      const { agreeToTerms, ...user } = users;

      // API Call

      userCreateMutation({ variables: { user: { ...user } } });
      if (users.agreeToTerms && data.email) {
        const inputData = {
          input: {
            email: data.email,
          },
        };
        saveEmailMutation({ variables: inputData });
      }
    },
  });

  

  const { data: regionData, refetch } = useQuery(REGIONS, {
    variables: { vendor: null },
    skip: region,
    onCompleted: async (data: any) => {
      StorageHelper.set(StorageKeys.Regions, data);
      setLoadingState(false);

      ToasterHelper.success(
        t("pages.register.message.success.registerSuccessfully")
      );
      goto(APP_ROUTES.DASHBOARD);
    },

    onError: async (error: any) => {
      console.log(error);
    },
  });
  useEffect(() => {
    if (region === true) {
    }
  }, [region]);

  const [userCreateMutation, { loading }] = useMutation(USERCREATE, {
    onCompleted: async ({ userCreate: { user, token, expirationTime, refreshToken, refreshExpiration } }) => {
      setRegions(false);

      UserHelper.storeUserData(token, user, expirationTime, refreshToken, refreshExpiration, !!sizingReportId);
      setLoadingState(true);
    },
    onError: async (error) => {
      console.log(error);
    },
  });

  const [saveEmailMutation] = useMutation(USERSAVE, {
    onCompleted: async ({ AddEmailToNotificationList }) => {},
    // onError: async (error) => {
    //   console.error("Error saving email to the database:", error);
    // },
  });

  const options: SelectOption[] = [
    { label: t("errorMessages.pleaseSelect"), value: "" },
    { label: "Architect", value: "architect" },
    { label: "Administrator", value: "administrator" },
    { label: "Developer", value: "developer" },
    { label: "Executive", value: "executive" },
    { label: "Procurement Officer", value: "procurement_officer" },
    { label: "Project Manager/Lead", value: "project_lead" },
    { label: "Other", value: "other" },
  ];

  return (
    <div
      style={{ backgroundColor: "#DFF2FE", minHeight: "calc(100vh - 72px)" }}
    >
      <div className="d-flex justify-content-center align-items-center h-100 p-4">
        <div className="col-md-9 col-12">
          <Row className="justify-content-center m-3">
            <Col
              md={6}
              style={{ backgroundColor: "white" }}
              className="p-4 rounded-2 rounded-start-2"
            >
              <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between">
                <p className="fw-bold fs-4">
                  {t("pages.register.form.signup")}
                </p>
                <strong className="text-primary">
                  {t("pages.register.form.freeuse")}
                </strong>
              </div>

              <Form onSubmit={handleSubmit} noValidate>
                <div className="d-flex flex-column flex-md-row align-items-center gap-md-3">
                  <CustomInput
                    controlId="firstName"
                    label={`${t("pages.register.form.firstName")}`}
                    placeholder={`${t("pages.register.form.enterfirstName")}`}
                    formGroupClassName="mb-3 w-100"
                    type="text"
                    {...register("firstName")}
                    errorMessage={errors.firstName?.message}
                    isInvalid={!!errors.firstName}
                    hookForm={register("firstName")}
                  />

                  <CustomInput
                    controlId="lastName"
                    label={`${t("pages.register.form.lastName")}`}
                    placeholder={`${t("pages.register.form.enterlastName")}`}
                    formGroupClassName="mb-3 w-100"
                    type="text"
                    {...register("lastName")}
                    errorMessage={errors.lastName?.message}
                    isInvalid={!!errors.lastName}
                    hookForm={register("lastName")}
                  />
                </div>

                <CustomInput
                  controlId="email"
                  label={`${t("pages.register.form.companyEmail")}`}
                  placeholder={`${t("pages.register.form.companyEmail")}`}
                  formGroupClassName="mb-3 w-100"
                  type="email"
                  {...register("email")}
                  errorMessage={errors.email?.message}
                  isInvalid={!!errors.email}
                  hookForm={register("email")}
                />

                <CustomSelect
                  controlId="jobTitle"
                  label={`${t("pages.register.form.jobTitle")}`}
                  formGroupClassName="mb-3"
                  style={{
                    color:
                      selectedJobTitle === "Please select..."
                        ? "#909090"
                        : "black",
                    fontSize:
                      selectedJobTitle === "Please select..." ? "12px" : "16px",
                    paddingTop:
                      selectedJobTitle === "Please select..." ? "10px" : "",
                    paddingBottom:
                      selectedJobTitle === "Please select..." ? "10px" : "",
                  }}
                  // If it uses className instead of style, you might need to define a CSS class

                  errorMessage={errors.jobTitle?.message}
                  isInvalid={!!errors.jobTitle}
                  hookForm={{
                    ...register("jobTitle"),
                    onChange: (e: any) => {
                      setSelectedJobTitle(e.target.value);
                      register("jobTitle").onChange(e);
                    },
                  }}
                  options={options}
                />
                <CustomInput
                  controlId="companyName"
                  label={`${t("pages.register.form.companyName")}`}
                  placeholder={`${t("pages.register.form.companyName")}`}
                  formGroupClassName="mb-3"
                  type="text"
                  {...register("companyName")}
                  errorMessage={errors.companyName?.message}
                  isInvalid={!!errors.companyName}
                  hookForm={register("companyName")}
                />

                <CustomCheckbox
                  controlId="agreeToTerms"
                  label={
                    <>
                      {t("pages.register.form.agreeTo")} {''}
                      <Card.Link to={APP_ROUTES.TERM_CONDITION} as={Link} target="_blank">
                        {''} {t("pages.register.form.termsConditions")}
                      </Card.Link>
                    </>
                  }
                  formGroupClassName="mb-3"
                  id="agreeToTerms"
                  errorMessage={errors.agreeToTerms?.message}
                  isInvalid={!!errors.agreeToTerms}
                  hookForm={register("agreeToTerms")}
                />
                <CustomCheckbox
                  controlId="hearAboutFunding"
                  label={t("pages.register.form.hearAboutFunding")}
                  formGroupClassName="mb-3"
                  id="hearAboutFunding"
                  defaultChecked={true}
                  hookForm={register("receiveOffers")}
                />

                <Form.Group className="mb-3">
                  <CustomButton
                    variant="primary"
                    className="w-100 rounded-3"
                    type="submit"
                    isLoading={loading || loadingState}
                    //disabled={isSubmitting}
                  >
                    {t("pages.register.button.register")}
                  </CustomButton>
                </Form.Group>
              </Form>

              <div className="mt-md-5 mt-2 text-secondary">
              {t("pages.register.form.duplicate")}
                <Link className="fw-bolder link-offset-2" to={"/login"}>
                
             {''}  {t("pages.login.title")}
                </Link>
              </div>
            </Col>

            <Col
              md={6}
              style={{ backgroundColor: "#0D61BB" }}
              className="p-3 rounded-end-2 "
            >
              <div className="d-flex justify-content-center align-items-center my-4">
               
              </div>

              <RegisterSlider />
            </Col>
          </Row>
        </div>
      </div>
    </div>
  );
}
