import { Modal } from "react-bootstrap";
import { useMutation } from "@apollo/client";
import { Col, Form, Row } from "react-bootstrap";
import { ADD_TIER } from "graphql/mutations";
import { CustomButton, CustomInput } from "components/ui-elements";
import { useFormWithYup, useTranslate, Yup } from "hooks";
import { useState } from "react";

interface AddManualInputProps {
  setGetTier: React.Dispatch<React.SetStateAction<any>>;
  handleShowModal?: any;
  handleCloseModal?: any;
}

type FormFields = {
  tierName: string;
};

export default function AddManualInput({
  setGetTier,
  handleShowModal,
  handleCloseModal,
}: AddManualInputProps) {

  const t = useTranslate();

  const schema = Yup.object().shape({
    tierName: Yup.string()
      .required(`${t("pages.manualInput.message.validation.tier")}`)
      // .matches(
      //   /^[A-Za-z][A-Za-z0-9]*$/,
      //   `${t("pages.manualInput.message.validation.tierNameAlphanumeric")}`
      // ),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useFormWithYup<FormFields>({
    validationSchema: schema,
    onSubmit: (data: FormFields) => {
      manualInputMutation({ variables: { ...data } });
    },
  });

  const [manualInputMutation, { loading }] = useMutation(ADD_TIER, {
    onCompleted: () => {
      reset();
      setGetTier(true);
      handleCloseModal()

    },
    onError: (error) => {
      console.error(error);
    },
  });


  return (
    <>

      <Modal show={handleShowModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton style={{ borderBottom: "none" }}>
          <Modal.Title style={{ marginLeft: "20px" }}>
            {t("errorMessages.AddTier")}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ padding: "0px 35px 35px 35px" }}>
          <Row className="justify-content-center">
            <Col md={12}>
              <Form onSubmit={handleSubmit} noValidate>
                <CustomInput
                  name="tierName"
                  controlId="tierName"
                  label={t("errorMessages.TierName")}
                  formGroupClassName="mb-3"
                  type="text"
                  errorMessage={errors.tierName?.message}
                  isInvalid={!!errors.tierName}
                  hookForm={register("tierName")}
                />
                <CustomButton
                  className="px-4"
                  style={{
                    backgroundColor: "#0D61BB",
                    float: "right",
                    fontWeight: "600",
                  }}
                  variant="primary"
                  isLoading={loading}
                  type="submit"
                >
                  {t("common.button.submit")}
                </CustomButton>
              </Form>
            </Col>
          </Row>
        </Modal.Body>
      </Modal>
    </>
  );
}
