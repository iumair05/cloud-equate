import { useMutation, useQuery } from "@apollo/client";
import { Col, Form, Row, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { CustomButton, CustomInput, CustomSelect } from "components";
import { SizingReport } from "entities/models";
import { MANUAL_INPUT } from "graphql/mutations";
import { useFormWithYup, useTranslate, Yup } from "hooks";
import { UserHelper } from "utils";
import { useState } from "react";
import { SID_VALIDATION } from "graphql/queries";
import AddTierModal from "components/modal/add-tier-modal";
import { useParams } from "react-router-dom";

interface ManualUpload {
  systemInfo:any,
  tier: any;
  setGetTier: React.Dispatch<React.SetStateAction<any>>;
  setSystemInfo: React.Dispatch<React.SetStateAction<any>>;
}

export default function ManualReportUpload({
  systemInfo,
  setSystemInfo,
  tier,
  setGetTier,
}: ManualUpload) {

  const t = useTranslate();
  const { id } = useParams();
  const [validateSid, setValidateSID] = useState("");

  const [loadingSID, setLoadingSID] = useState(false);

  const [selectedTierId, setSelectedTierId] = useState(0);
  const [selectedValue, setSelectedValue] = useState("null");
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
    sid: Yup.string()
      .required(`${t("pages.manualInput.message.validation.sid")}`)
      .matches(
        /^[a-zA-Z0-9]+$/,
        `${t("pages.manualInput.message.validation.sidAlphanumeric")}`
      )
      .min(3, `${t("pages.manualInput.message.validation.minimumLength")}`)
      .max(3, `${t("pages.manualInput.message.validation.maximumLength")}`),

    memoryRequirement: isDecimal("memory")
      .transform((value, originalValue) =>
        originalValue === "" || Number.isNaN(value) ? undefined : value
      )
      .moreThan(0, `${t(`pages.manualInput.message.validation.Positive`)}`)
      .min(0)
      .positive("Must be a positive number.")

      .required(`${t(`pages.manualInput.message.validation.memoryRequired`)}`),
    tierId: Yup.number()
      .required(`${t(`pages.manualInput.message.validation.tier`)}`)
      .notOneOf([0], "Tier selection is required"),
    //tier: Yup.string().required("Tier is required")
  });

  const [isQueryTriggered, setIsQueryTriggered] = useState(false);
  const [tierErrorMessage, setTierErrorMessage] = useState("");

  const {
    loading: errLoading,
    error: err,
    data: sidValidateData,
    refetch,
  } = useQuery(SID_VALIDATION, {
    variables: {
      sid: validateSid,
      containerId: id,
    },
    skip: isQueryTriggered === true,
  });

  const options = (tier?.getTiers?.map((tiers: any) => ({
    label: tiers.tierName,
    value: tiers.id,
  })) || []) as { label: string; value: string }[];
  const optionsWithNull = [
    {
      label: `${t("pages.manualInput.form.selectTier")}`,
      value: "null",
    },
    ...options,
  ];

  const handleTierChange = (event: any) => {
    const selectedValue = event.target.value;

    setValue("tierId", selectedValue, { shouldValidate: true });
    setSelectedValue(selectedValue);

    const numericTierId = parseInt(selectedValue, 10);
    setSelectedTierId(numericTierId);

    trigger("tierId");
  };

  const user = UserHelper.getUserData();
  
  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    reset,
    setError,
    formState: { errors },
  } = useFormWithYup<SizingReport>({

    validationSchema: schema,
    onSubmit: async (data: SizingReport) => {
      const sidValue = data.sid || "";
      const tierValue = data.tierId || 0;
      if (systemInfo.some((item:any) => item.sid === sidValue)) {
        setError("sid", { type: "manual",  message: t("SizingReportUploadModal.duplicatemsg")!, });
        return; // Stop execution if the SID already exists
      }
    

      let isValid = true;

      //@ts-ignore
      setSelectedTierId(tierValue);
      setValidateSID(sidValue);
      setIsQueryTriggered(true);
      setLoadingSID(true);

      const { data: refetchedData } = await refetch({ sid: data.sid });

      if (refetchedData?.checkUniqueSid === true) {
        const dataArray = [data];
        setSystemInfo((prevSystemInfo: any) => [
          ...prevSystemInfo,
          {
            ...dataArray[0],
            tierId: selectedTierId,
            containerId: id,
            memoryRequirementAfterOptimization: null,
            memoryRequirementForShadowInstance: null,
            sapsCategory: null,
            uploadedBy: user.id,
            isnew: true,
          },
        ]);

        setLoadingSID(false);

        setIsQueryTriggered(false);
        reset();
        setSelectedTierId(0);

        setSelectedValue("null");
      } else {
        setLoadingSID(false);
      setError("sid", { type: "manual", message: t("SizingReportUploadModal.duplicatemsg")!, });  
        // toast.error("This SID already exists in the report");
      }
    },
  });
  const [manualInputMutation, { loading }] = useMutation(MANUAL_INPUT, {
    onCompleted: async ({ manualInput: { sid, containerId } }) => {
      // Set data in local storage
      UserHelper.storeSizingReportId(sid);
      UserHelper.storeContainerId(containerId);
      // Show Message
      toast.success(t("pages.manualInput.message.success.filledDetailSaved"));
    },

    onError: async (error) => {
      console.log(error);
    },
  });
  const handleSidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let upperCaseValue = e.target.value.toUpperCase();
    upperCaseValue = upperCaseValue.slice(0, 3);
    setValue("sid", upperCaseValue);
    trigger("sid");
  };

  const handlememoryChange = (event: any) => {
    const filteredValue = event.target.value.replace(/[^0-9]/g, ""); // Regex to allow only numbers
    setValue("memoryRequirement", filteredValue);
    trigger("memoryRequirement");
  };
  return (
    <>
      <Row className="justify-content-center">
        <Col md={12}>
          <Form onSubmit={handleSubmit} noValidate>
            <div className="row">
              <div className="col-md-12 col-lg-6 dashboard-font-Size">
                <CustomInput
                  className="dashboard-font-Size"
                  style={{ backgroundColor: "#F7FAFC" }}
                  name="sid"
                  controlId="sid"
                  toolTipText="Tooltip Info"
                  placeholder={`${t(
                    "pages.manualInput.message.validation.enterSid"
                  )}`}
                  label={`${t("pages.manualInput.form.sid")}`}
                  formGroupClassName="mb-3"
                  type="sid"
                  errorMessage={errors.sid?.message}
                  isInvalid={!!errors.sid}
                  hookForm={register("sid")}
                  onChange={handleSidChange}
                  maxLength={3}
                />
              </div>
              <div className="col-md-12 col-lg-6 dashboard-font-Size">
                <CustomInput
                  className="dashboard-font-Size"
                  style={{ backgroundColor: "#F7FAFC" }}
                  controlId="memoryRequirement"
                  toolTipText="Tooltip Info"
                  label={`${t("pages.manualInput.form.memoryRequirement")}`}
                  placeholder={`${t(
                    "pages.manualInput.message.validation.entermemoryrequirment"
                  )}`}
                  formGroupClassName="mb-3"
                  type="text"
                  errorMessage={errors.memoryRequirement?.message}
                  isInvalid={!!errors.memoryRequirement}
                  hookForm={register("memoryRequirement")}
                  inputGroupText="GB"
                  onChange={handlememoryChange}
                />
              </div>
            </div>

            <div className="dashboard-font-Size">
              <CustomSelect
                style={{
                  backgroundColor: "#F7FAFC",
                  color: selectedValue === "null" ? "gray" : "black",
                }}
                className={selectedValue === "null" ? "option-gray" : ""}
                controlId="tier"
                label={`${t("pages.manualInput.form.tier")}`}
                formGroupClassName="mb-3"
                options={optionsWithNull}
                errorMessage={errors.tierId?.message}
                isInvalid={!!errors.tierId}
                {...register("tierId")} // Integrating the tier selection into the form's state
                onChange={handleTierChange}
                value={selectedValue}
              />
            </div>

            <CustomButton
              className="px-md-2 px-lg-4 custom-1052-styles"
              style={{ backgroundColor: "#0D61BB", float: "right", fontWeight:"600" }}
              isLoading={loading}
              type="submit"
              onClick={(event) => {
                event.preventDefault();
                handleSubmit();
              }}
            >
              {loadingSID ? (
                <>
                  <div
                    className={`d-flex justify-content-center align-items-center`}
                  >
                    <Spinner
                      as="span"
                      animation="grow"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      variant="primary"
                      className="custom-1052-styles"
                    />
                     {t("loadTemplate.loading")}
                  </div>
                </>
              ) : (
                <>
                  {t("pages.manualInput.form.add")}

                  <span className="d-none d-lg-block d-md-block ms-2"></span>
                </>
              )}
            </CustomButton>

          </Form>
          <div style={{ marginTop: "10px" }}>
            <AddTierModal setGetTier={setGetTier} />
          </div>
        </Col>
      </Row>
    </>
  );
}
