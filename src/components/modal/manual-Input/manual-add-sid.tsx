import { Modal } from "react-bootstrap";
import { useMutation } from "@apollo/client";
import { useQuery } from "@apollo/client"; // import { GET_SID } from "graphql/queries";
import { Col, Form, Row } from "react-bootstrap";
import { ADD_SID, MANUAL_INPUT } from "graphql/mutations";
import { SizingReport } from "entities/models";
import { CustomButton, CustomInput } from "components/ui-elements";

import { useFormWithYup, useNavigation, useTranslate, Yup } from "hooks";

import { UserHelper } from "utils";
import { toast } from "react-toastify";
import { SAPSCategory } from "entities/enums";
import { useState } from "react";
import { GET_TIER, SID_VALIDATION } from "graphql/queries";
interface DeleteModalProps {
  title: string;
  handleDelete: () => void;
  showModal: boolean;
  closeModal: () => void;
  loading: boolean;
  handleAddSIDStep: (id: any, sid: any) => void;
  ContainerId: any;
  tierId: any;
  setManualNeedRecommendation:React.Dispatch<React.SetStateAction<any>>;
  // containerId:any,
  // ()=>void;
}

// const UNIQUE_SID_QUERY = gql`
//   query Query {
//     produceUniqueSid
//   }
// `;
export default function ManualAddSID({
  title,
  handleDelete,
  showModal,
  ContainerId,
  tierId,
  setManualNeedRecommendation,
  handleAddSIDStep,
  // savemodal,
  //   loading,
  closeModal,
}: DeleteModalProps) {
  const t = useTranslate();
  const goto = useNavigation();
  const [uniqueSid, setUniqueSid] = useState("");

  const [validateSid, setValidateSID] = useState("");
  const [sidval, setSidVal] = useState("");
  const [isQueryTriggered, setIsQueryTriggered] = useState(false);
  const [loadingsid, setLoadingSID] = useState(false);
  const isDecimal = (fieldName: string) => {
    return Yup.number()
      .transform((value, originalValue) =>
        originalValue ? (Number.isNaN(value) ? -1 : value) : null
      )
      .positive(
        `${t(
          `pages.manualInput.message.validation.${fieldName}NumberOrDecimal`
        )}`
      );
  };
  const schema = Yup.object().shape({
    label: Yup.string()
      .required("required")
      // .matches(
      //   /^[a-zA-Z0-9]+$/,
      //   `${t("pages.manualInput.message.validation.sidAlphanumeric")}`
      // )
      // .min(3, `${t("pages.manualInput.message.validation.minimumLength")}`)
      // .max(3, `${t("pages.manualInput.message.validation.maximumLength")}`),
    // memoryRequirement: isDecimal("memory").required(
    //   `${t(`pages.manualInput.message.validation.memoryRequired`)}`
    // ),
    // memoryRequirement: isDecimal("memory")
    //   .transform((value, originalValue) =>
    //     originalValue === "" || Number.isNaN(value) ? undefined : value
    //   )
    //   .moreThan(0, `${t(`pages.manualInput.message.validation.Positive`)}`)
    //   .min(0)
    //   .positive("Must be a positive number.")

    //   .required(`${t(`pages.manualInput.message.validation.memoryRequired`)}`),
  });
  // const {
  //   loading: errLoading,
  //   error: err,
  //   data: sidValidateData,
  //   refetch: refetchSID,
  // } = useQuery(SID_VALIDATION, {
  //   variables: {
  //     sid: validateSid,
  //     containerId: ContainerId,
  //   },
  //   skip: isQueryTriggered === true,
  // });
  const { data: tierData, refetch } = useQuery(GET_TIER, {
    fetchPolicy: "no-cache",
  });
  const user = UserHelper.getUserData();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    trigger,
    setError,
    formState: { errors },
  } = useFormWithYup<SizingReport>({
    validationSchema: schema,
    onSubmit: async (data: SizingReport) => {
      debugger
      // API call
      const sidValue = data.sid || "";
      setValidateSID(sidValue);
      setIsQueryTriggered(true);
      setLoadingSID(true);
      // const { data: refetchedData } = await refetchSID({ sid: data.sid });



      // if (refetchedData?.checkUniqueSid === true) {
        manualInput({
          variables: {
            input: {
              label: data.label,
              containerId: ContainerId,
              tierId:
                tierData?.getTiers.find(
                  (tier: any) => tier?.tierName === tierId?.tiername
                )?.id || "",
              // memoryRequirementAfterOptimization: null,
              // memoryRequirementForShadowInstance: null,
              // sapsCategory: "",
              // uploadedBy: user.id,
            },
          },
        });
        setIsQueryTriggered(false);
        setLoadingSID(false);
      // } else {
        
      //   setError("sid", { type: "manual",  message: t("SizingReportUploadModal.duplicatemsg")! });
      //   setLoadingSID(false);
      // }
    },
  });
  
  const [manualInput, { loading: LoadingSID }] = useMutation(ADD_SID, {
    onCompleted: async (data) => {
      debugger
      toast.success(t("pages.manualInput.message.success.filledDetailSaved"));
   
      // setManualNeedRecommendation(data.addNewSid.needRecommendation)
      reset();
      setUniqueSid("");
      handleAddSIDStep(data?.createServersLabel?.id, sidval);
    },
    onError: async (error) => {
      console.log(error);
    },
  });

  const [manualInputMutation, { loading }] = useMutation(MANUAL_INPUT, {
    onCompleted: async ({ manualInput: { id } }) => {
      UserHelper.storeSizingReportId(id);
      toast.success(t("pages.manualInput.message.success.filledDetailSaved"));
      reset();
      setUniqueSid("");
     
    },
    onError: async (error) => {
      console.log(error);
    },
  });
  const handleSidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // const upperCaseValue = e.target.value.toUpperCase().slice(0, 3);
    setValue("label", e.target.value);
    setSidVal(e.target.value);
    debugger
    trigger("label");
  };
 

  const handleMemoryRequirementChange = (e: any) => {
    const filteredValue = e.target.value.replace(/[^0-9]/g, ""); // Regex to allow only numbers
    setValue("memoryRequirement", filteredValue);
    trigger("memoryRequirement");
  };
  const handleModalClose = () => {
    reset();  // Reset the form when modal is closed
    closeModal();  // Call the closeModal prop to ensure the parent component updates its state
  };
  return (
    <>
      <Modal show={showModal} onHide={handleModalClose} centered backdrop={false}>
        <Modal.Header closeButton style={{ borderBottom: "none" }}>
          <div className="quotation-title">
            <Modal.Title>{t("pages.reports.dbServerSelection.addSid")}</Modal.Title>
          </div>
        </Modal.Header>
        <Modal.Body>
          <Row className="justify-content-center">
            <Col md={12}>
              <Form onSubmit={handleSubmit} noValidate>
                <CustomInput
                  name="label"
                  controlId="lable"
                  toolTipText="Tooltip Info"
                  label={'Lable'}
                  formGroupClassName="mb-3"
                  type="label"
                  errorMessage={errors.label?.message}
                  isInvalid={!!errors.label}
                  hookForm={register("label")}
                  onChange={handleSidChange}
                />
                {/* <CustomInput
                  controlId="memoryRequirement"
                  toolTipText="Tooltip Info"
                  label={`${t("pages.manualInput.form.memoryRequirement")}`}
                  formGroupClassName="mb-3"
                  type="memoryRequirement"
                  errorMessage={errors.memoryRequirement?.message}
                  isInvalid={!!errors.memoryRequirement}
                  hookForm={register("memoryRequirement")}
                  onChange={handleMemoryRequirementChange}
                  inputGroupText="GB"
                /> */}
                <div className="report-name-buttons">
                  <CustomButton
                    variant="primary"
                    style={{ background: "rgb(13, 97, 187)" }}
                    isLoading={
                      loading || LoadingSID || loadingsid
                    }
                    type="submit"
                  >
                    {t("common.button.submit")}
                  </CustomButton>
                </div>
              </Form>
            </Col>
          </Row>
        </Modal.Body>
      </Modal>
      {/* </div> */}
    </>
  );
}
