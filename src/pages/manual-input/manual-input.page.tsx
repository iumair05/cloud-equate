import { useMutation } from '@apollo/client';
import { Col, Container, Form, Row } from 'react-bootstrap';
import { toast } from 'react-toastify';

import { CustomButton, CustomInput, CustomSelect } from 'components';
import { SAPSCategory } from 'entities/enums';
import { SizingReport } from 'entities/models';
import { MANUAL_INPUT } from 'graphql/mutations';
import { useFormWithYup, useNavigation, useTranslate, Yup } from 'hooks';
import { APP_ROUTES } from 'router/routes';
import { UserHelper } from 'utils';

export default function ManualInputPage() {
   const t = useTranslate();
   const goto = useNavigation();

   const isDecimal = (fieldName: string) => {
      return Yup.number()
         .transform((value, originalValue) => (originalValue ? (Number.isNaN(value) ? -1 : value) : null))
         .positive(`${t(`pages.manualInput.message.validation.${fieldName}NumberOrDecimal`)}`);
   };

   const schema = Yup.object().shape({
      sid: Yup.string().required(`${t('pages.manualInput.message.validation.sid')}`).min(3, `${t("pages.manualInput.message.validation.minimumLength")}`)
         .max(3, `${t("pages.manualInput.message.validation.maximumLength")}`),
      sapsCategory: Yup.string().required(`${t('pages.manualInput.message.validation.sapsCategory')}`),
      memoryRequirement: isDecimal('memory').required(`${t(`pages.manualInput.message.validation.memoryRequired`)}`),
      memoryRequirementAfterOptimization: isDecimal('withOptimization').nullable(),
      memoryRequirementForShadowInstance: isDecimal('shadowInstance').nullable(),
   });

   const {
      register,
      handleSubmit,
      setValue, trigger,
      formState: { errors },
   } = useFormWithYup<SizingReport>({
      validationSchema: schema,
      onSubmit: (data: SizingReport) => {
         // API call
         manualInputMutation({ variables: { input: { ...data } } });
      },
   });

   const [manualInputMutation, { loading }] = useMutation(MANUAL_INPUT, {
      onCompleted: async ({ manualInput: { id } }) => {
         // Set data in local storage
         UserHelper.storeSizingReportId(id);

         // Show Message
         toast.success(t('pages.manualInput.message.success.filledDetailSaved'));

         // Navigate to register page
         goto(APP_ROUTES.REGISTER);
      },
      onError: async (error) => {
         console.log(error);
      },
   });

   const options = Object.values(SAPSCategory).map((saps) => ({
      label: saps,
      value: saps,
   }));
   const handleSidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Update the value in the form
      setValue("sid", e.target.value);

      // Trigger validation and clear error if the value is valid
      trigger("sid");
   };

   return (
      <>
         <Container>
            <Row className="justify-content-center py-5">
               <Col md={12}>
                  <Form onSubmit={handleSubmit} noValidate>
                     <CustomInput
                        name='sid'
                        controlId="sid"
                        toolTipText='Tooltip Info'
                        label={`${t('pages.manualInput.form.sid')}`}
                        formGroupClassName="mb-3"
                        type="sid"
                        onChange={handleSidChange}
                        errorMessage={errors.sid?.message}
                        isInvalid={!!errors.sid}
                        hookForm={register('sid')}
                     />
                     <CustomSelect
                        controlId="sapsCategory"
                        toolTipText='Tooltip Info'
                        label={`${t('pages.manualInput.form.sapsCategory')}`}
                        formGroupClassName="mb-3"
                        errorMessage={errors.sapsCategory?.message}
                        isInvalid={!!errors.sapsCategory}
                        hookForm={register('sapsCategory')}
                        options={options}
                     />
                     <CustomInput
                        controlId="memoryRequirement"
                        toolTipText='Tooltip Info'
                        label={`${t('pages.manualInput.form.memoryRequirement')}`}
                        formGroupClassName="mb-3"
                        type="memoryRequirement"
                        errorMessage={errors.memoryRequirement?.message}
                        isInvalid={!!errors.memoryRequirement}
                        hookForm={register('memoryRequirement')}
                        inputGroupText="GB"
                     />
                     <CustomInput
                        controlId="memoryRequirementAfterOptimization"
                        toolTipText='Tooltip Info'
                        label={`${t('pages.manualInput.form.memoryRequirementAfterOptimization')}`}
                        formGroupClassName="mb-3"
                        type="memoryRequirementAfterOptimization"
                        errorMessage={errors.memoryRequirementAfterOptimization?.message}
                        isInvalid={!!errors.memoryRequirementAfterOptimization}
                        hookForm={register('memoryRequirementAfterOptimization')}
                        inputGroupText="GB"
                     />
                     <CustomInput
                        controlId="memoryRequirementForShadowInstance"
                        toolTipText='Tooltip Info'
                        label={`${t('pages.manualInput.form.memoryRequirementForShadowInstance')}`}
                        formGroupClassName="mb-3"
                        type="memoryRequirementForShadowInstance"
                        errorMessage={errors.memoryRequirementForShadowInstance?.message}
                        isInvalid={!!errors.memoryRequirementForShadowInstance}
                        hookForm={register('memoryRequirementForShadowInstance')}
                        inputGroupText="GB"
                     />
                     <CustomButton variant="primary" isLoading={loading} type="submit">
                        {t('common.button.submit')}
                     </CustomButton>
                  </Form>
               </Col>
            </Row>
         </Container>
      </>
   );
}