import { useMutation,useQuery } from "@apollo/client";
import { Form } from "react-bootstrap";

import { USER_LOGIN, USER_SEND_OTP } from "graphql/mutations/user.mutations";
import { CustomButton, CustomInput } from "components";
import { APP_ROUTES } from "router/routes";
import { StorageHelper, StorageKeys, UserHelper } from "utils";
import { useTranslate, useFormWithYup, Yup, useNavigation, useTimer } from "hooks";
import { REGIONS } from "graphql/queries";
import { useState } from "react";

type FormData = {
   otp: string
};

type OTPFormProps = {
   userEmail: string
}

export default function OTPVerificationForm({ userEmail }: OTPFormProps) {
   const t = useTranslate();
   const goto = useNavigation();
   const { minutes, seconds, reset } = useTimer(1, 0);
   const schema = Yup.object().shape({
      otp: Yup.string()
         .required(`${t("pages.login.otp.message.validation.otp")}`)
         .length(6, `${t("pages.login.otp.message.validation.otpMust")}`)
   });
const [region,setRegions]=useState(false);
const[loadingState,setLoadingState]=useState(false);

   const sizingReportId = UserHelper.getSizingReportId();

   const { register, handleSubmit, formState: { errors } } = useFormWithYup<FormData>({
      validationSchema: schema,
      onSubmit: (data: FormData) => {
         const payload = {
            ...data,
            email: userEmail,
            sizingReportId: sizingReportId ? sizingReportId : null
         };

         // API Call
         LoginMutation({ variables: { user: payload } })
       
      }
   });
   const { data: regionData,refetch } = useQuery(REGIONS, {
      variables: { vendor: null },
      skip: region===false,
      onCompleted: async (data) => {
         StorageHelper.set(StorageKeys.Regions, data);
         setLoadingState(false)
         goto(APP_ROUTES.COMPARE)
         setRegions(false)
      },
      
      onError: async error => {
         console.log(error);
      }
    });

   //  StorageHelper.set(StorageKeys.Regions, regionData);


   const [LoginMutation, { loading }] = useMutation(USER_LOGIN, {
      onCompleted: async ({ userLogin: { token, expirationTime, user, refreshToken, refreshExpiration } }) => {
       
         // Set data in local storage
         setLoadingState(true)
         setRegions(true)
         refetch()
         StorageHelper.set(StorageKeys.Token, token);
         StorageHelper.set(StorageKeys.User, user);
         StorageHelper.set(StorageKeys.expireToken, expirationTime);
         StorageHelper.set(StorageKeys.refreshToken, refreshToken)
         StorageHelper.set(StorageKeys.refreshExpiration, refreshExpiration)

         // Remove Sizing File If exist
         if (sizingReportId) StorageHelper.remove(StorageKeys.SizingReportId);
// setTimeout(()=>goto(APP_ROUTES.DASHBOARD),1000)
         // Navigate to report page
         
      },
      onError: async error => {
         console.log(error);
      }
   })

   const [sendOTPMutation] = useMutation(USER_SEND_OTP);

   const resendOTP = () => {
      sendOTPMutation({ variables: { input: { email: userEmail } } });
      reset();
   }

   const timeRunning = seconds > 0 || minutes > 0;
   return (
      <>
         <Form noValidate onSubmit={handleSubmit}>
            <CustomInput
               controlId='otp'
               type="password"
               placeholder={`${t("pages.login.otp.form.otp")}`}
               formGroupClassName="mb-3"
               errorMessage={errors.otp?.message}
               isInvalid={!!errors.otp}
               hookForm={register('otp')}
               name="otp"
            />
            <div className="countdown-text">
               {timeRunning ? (
                  <p>
                     {`${t("pages.login.otp.form.timeleft")}`}:{" "}                     
                     {minutes < 10 ? `0${minutes}` : minutes}:
                     {seconds < 10 ? `0${seconds}` : seconds}
                  </p>
               ) : (
                  <p> {`${t("pages.login.otp.form.recieve")}`}</p>
               )}

               <button
                  disabled={timeRunning}
                  style={{ color: timeRunning ? "#DFE3E8" : "#0d6efd" }}
                  onClick={resendOTP}
               >
                  {`${t("pages.login.otp.form.resendotp")}`}
                  
               </button>
            </div>
            <CustomButton variant="primary" type="submit" className="w-100" isLoading={loading || loadingState}>{t("common.button.submit")}</CustomButton>
         </Form>
      </>
   );
}