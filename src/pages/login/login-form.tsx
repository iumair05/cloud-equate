import { useMutation } from "@apollo/client";
import { Form } from "react-bootstrap";

import { CustomButton, CustomInput } from "components";
import { USER_SEND_OTP } from "graphql/mutations";
import { Yup, useFormWithYup, useTranslate } from "hooks";
import { Link, useNavigate } from "react-router-dom";
import { APP_ROUTES } from "router/routes";
import { ToasterHelper, emailSchema } from "utils";


type FormData = {
  email: string;
};

type LoginFormProps = {
  setShowOtpForm: Function;
  setUserEmail: Function;
};

export default function LoginForm({
  setShowOtpForm,
  setUserEmail,
}: LoginFormProps) {
  const t = useTranslate();
  const navigate = useNavigate();

  const schema = Yup.object().shape({
    email: emailSchema(
      `${t("common.messages.error.emailRequired")}`,
      `${t("common.messages.error.invalidEmail")}`
    ),
  });

  const {
    register,
    handleSubmit,
    reset,
    trigger,
    setValue,
    formState: { errors },
    setError,
  } = useFormWithYup<FormData>({
    validationSchema: schema,
    onSubmit: (data: FormData) => {
      setUserEmail(data.email);

      // API Call
      sendOTPMutation({ variables: { input: { ...data } } });
    },
  });

  const [sendOTPMutation, { loading }] = useMutation(USER_SEND_OTP, {
    onCompleted: async ({ userSendOTP: { success,message } }) => {
      // Reset form data
      reset();
      ToasterHelper.warn(message)
      setShowOtpForm(true);
    },
    onError: async (error) => {
      console.log(error);
      // ToasterHelper.error("Email doesn't exist. To register, please start sizing report upload from home page.")

      // Set a custom error message for the email field
      setError("email", {
        type: "manual",
        //@ts-ignore
        message:
        
      `${t("common.messages.error.emailnotexist")}`

      });
    },
  });

  return (
    <Form noValidate onSubmit={handleSubmit}>
      <CustomInput
        controlId="email"
        placeholder={`${t("pages.login.form.email")}`}
        formGroupClassName="mb-3"
        type="email"
        errorMessage={errors.email?.message}
        isInvalid={!!errors.email}
        hookForm={register("email")}
        name="email"
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            setValue("email", (event.target as HTMLInputElement).value);
            trigger("email");
            handleSubmit(event);
          }
        }}
        onClickValidation={() => navigate(APP_ROUTES.COMPARE)}
      />

      <Form.Group className="mb-3">
        <CustomButton
          variant="primary"
          type="submit"
          className="w-100"
          isLoading={loading}
        >
          {t("pages.login.button.login")}
        </CustomButton>
      </Form.Group>

      {/* <Navigate to={APP_ROUTES.DASHBOARD}  */}
    </Form>
  );
}
