import {
  faCheckCircle,
  faPlus,
  faFloppyDisk,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { CommitmentUsage } from "entities/enums/commitment-usage.enum";
import { useEffect, useState } from "react";
import { faFileCircleCheck } from "@fortawesome/free-solid-svg-icons";
import { Spinner, OverlayTrigger, Tooltip } from "react-bootstrap";
import { t } from "i18next";

const PricingReportFilter = ({
  idPrefix,
  label,
  regionData,
  cloudVendor,
  handlePriceFiltration,
  commitmentUsage,
  setcommitmentUsage,
  loadingFilter,
  setLoadingFilter,
  purchaseOptions,
  setPurchaseOption,
  paymentOption,
  setPaymentOption,
  reservationTerm,
  setReservationTerm,
  gcppaymentOption,
  setGCPPaymentOption,
  azurepurchaseOption,
  setAzurePurchaseOption,
  azureTier,
  setAzureTier,
  azurePayementOption,
  setAzurePayementOption,
}: any) => {

  const [showAdditionalInstances, setShowAdditionalInstances] = useState(false);

  useEffect(() => {
    if (cloudVendor === "AWS") {
      setPurchaseOption(
        regionData?.instanceTierPricings?.awsConfiguration?.purchaseOption
      );
      setPaymentOption(
        regionData?.instanceTierPricings?.awsConfiguration?.paymentOption
      );
      setReservationTerm(
        regionData?.instanceTierPricings?.awsConfiguration?.reservationTerm
      );
    }
    if (cloudVendor === "GCP") {
      setcommitmentUsage(
        regionData?.instanceTierPricings?.gcpConfiguration?.committedUsage
      );
      setGCPPaymentOption(
        regionData?.instanceTierPricings?.gcpConfiguration?.paymentOption
      );
    }
    if (cloudVendor === "AZURE") {
      setAzurePayementOption(
        regionData?.instanceTierPricings?.azureConfiguration?.paymentOption
      );
      setAzurePurchaseOption(
        regionData?.instanceTierPricings?.azureConfiguration?.purchaseOption
      );
      setAzureTier(regionData?.instanceTierPricings?.azureConfiguration?.tier);
    }
  }, [regionData]);

  useEffect(() => {
    if (
      cloudVendor === "AWS" &&
      (regionData?.instanceTierPricings?.awsConfiguration?.purchaseOption ===
        "ON_DEMAND" ||
        !regionData?.instanceTierPricings?.awsConfiguration?.purchaseOption)
    ) {
      setReservationTerm("1");
      setPaymentOption("ALL_UPFRONT");
    }
  }, [regionData?.instanceTierPricings?.awsConfiguration?.purchaseOption]);
  useEffect(() => {
    if (
      cloudVendor === "GCP" &&
      !regionData?.instanceTierPricings?.gcpConfiguration?.committedUsage
    ) {
      setReservationTerm("1");
      setGCPPaymentOption("ALL_UPFRONT");
    }
  }, [regionData?.instanceTierPricings?.gcpConfiguration?.committedUsage]);
  useEffect(() => {
    if (
      cloudVendor === "AZURE" &&
      regionData?.instanceTierPricings?.azureConfiguration?.purchaseOption ===
        "PAY_AS_YOU_GO"
    ) {
      setAzurePayementOption("ALL_UPFRONT");
    }
  }, [regionData?.instanceTierPricings?.azureConfiguration?.purchaseOption]);
  const handleChangeGCP = (event: any) => {
    setcommitmentUsage(event.target.value);
  };
  const handleChangeGCPPaymentOption = (event: any) => {
    setGCPPaymentOption(event.target.value);
  };
  const handlechangeReservationTerm = (event: any) => {
    setReservationTerm(event.target.value);
  };
  const handleRadioChange = (event: any) => {
    const value = event.target.value;
    if (
      value === "EC2_INSTANCE_SAVINGS_PLAN" ||
      value === "COMPUTE_SAVINGS_PLAN"
    ) {
      setShowAdditionalInstances(true);
      setPurchaseOption(event.target.value);
    } else {
      setShowAdditionalInstances(false);
      setPurchaseOption(event.target.value);
    }
  };

  const handleChangePurchaseOption = (event: any) => {
    setPaymentOption(event.target.value);
  };
  const handleAzurePurchaseChange = (event: any) => {
    setAzurePurchaseOption(event.target.value);
  };
  const handleAzureTierChange = (event: any) => {
    setAzureTier(event?.target?.value);
  };
  const handleChangeAzurePaymentOption = (event: any) => {
    setAzurePayementOption(event.target.value);
  };

  return (
    <>
      <div
        className="container-prf"
       
      >
        <div className="row">
          <div className="col">
            <p
              className="fw-semibold"
              style={{
                color: "#000",
                marginLeft: "40px",
                fontSize: "18px",
                paddingTop: "15px",
                fontWeight: 600,
                lineHeight: "normal",
              }}
            >
              {t("pricing-report.bill")}
            </p>
          </div>
          <div
            className="col"
            style={{
              display: "flex",
              justifyContent: "flex-end",
              paddingTop: "20px",
              paddingRight: "60px",
            }}
          >
            {loadingFilter ? (
              <div
                className={`d-flex justify-content-center align-items-center `}
              >
                <Spinner
                  as="span"
                  animation="grow"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  variant="primary"
                />
              </div>
            ) : (
              <OverlayTrigger
                placement="bottom"
                overlay={
                  <Tooltip id="tooltip-disabled">
                    {t("pricing-report.apply-filter")}
                  </Tooltip>
                }
              >
                <div className="share-file-box">
                  <FontAwesomeIcon
                    icon={faFileCircleCheck}
                    color="#0d61bb"
                    size="lg"
                    // className="report-buttons"
                    onClick={handlePriceFiltration}
                  />
                </div>
              </OverlayTrigger>
            )}
          </div>
        </div>

        <div className="row" style={{ margin: "0px" }}>
          <div className="col" style={{ width: "50%" }}>
            <div>
              {cloudVendor === "AWS" ? (
                <div className="report-fltr">
                  <div className="mb-3">
                    <label className="form-label">
                      <strong className="demand">
                        {t("pricing-report.purchase")}
                      </strong>
                    </label>
                    <div className="container">
                      <div className="row">
                        <div className="col-lg-6 col-md-12 col-sm-12">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="usageCycle"
                              id="alwaysOn"
                              value="ON_DEMAND"
                              onChange={handleRadioChange}
                              checked={purchaseOptions === "ON_DEMAND"}
                            />
                            <label className="form-check-label ">
                              {/* On Demand */}
                              {t("pricing-report.demand")}
                            </label>
                          </div>
                        </div>
                        {/* <div className="col-lg-6 col-md-12 col-sm-12">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="usageCycle"
                              id="monFri"
                              value="EC2_INSTANCE_SAVINGS_PLAN"
                              onChange={handleRadioChange}
                              checked={
                                purchaseOptions === "EC2_INSTANCE_SAVINGS_PLAN"
                              }
                            />
                            <label className="form-check-label ">
                              EC2 Instance Savings Plan
                            </label>
                          </div>
                        </div> */}
                        <div className="row">
                          <div className="col-lg-12 col-md-12 col-sm-12">
                            <div className="form-check">
                              <input
                                className="form-check-input"
                                type="radio"
                                name="usageCycle"
                                id="monFri"
                                value="COMPUTE_SAVINGS_PLAN"
                                onChange={handleRadioChange}
                                checked={
                                  purchaseOptions === "COMPUTE_SAVINGS_PLAN"
                                }
                              />
                              <label className="form-check-label">
                                {t("pricing-report.standard-reserve")}
                                {/* Standard Reserved Instances */}
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : cloudVendor === "GCP" ? (
                <div className="report-fltr" style={{ height: "100px" }}>
                  <div className="mb-3" style={{ paddingLeft: "15px" }}>
                    <label className="form-label">
                      <strong className="demand">
                        {" "}
                        {t("pricing-report.commitment")}
                      </strong>
                    </label>

                    {/* Add a row container */}
                    <div className="mb-3" style={{ paddingLeft: "15px" }}>
                      {/* Add a row container */}
                      <div className="row">
                        <div className="col-md-6 col-lg-4">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="usageCycle"
                              id="alwaysOn"
                              value="null"
                              onChange={handleChangeGCP}
                              checked={
                                commitmentUsage === 0 ||
                                commitmentUsage === null ||
                                commitmentUsage === "null"
                              }
                            />
                            <label className="form-check-label">
                              {" "}
                              {t("pricing-report.none")}
                            </label>
                          </div>
                        </div>

                        {/* <div className="col-md-12 col-lg-4">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="usageCycle"
                              id="oneYear"
                              value="1"
                              onChange={handleChangeGCP}
                              checked={
                                commitmentUsage === "1" || commitmentUsage === 1
                              }
                            />
                            <label className="form-check-label ">
                              One Year
                            </label>
                          </div>
                        </div>

                        <div className="col-md-12 col-lg-4">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="usageCycle"
                              id="threeYears"
                              value="3"
                              onChange={handleChangeGCP}
                              checked={
                                commitmentUsage === "3" || commitmentUsage === 3
                              }
                            />
                            <label className="form-check-label">
                              Three Years
                            </label>
                          </div>
                        </div> */}
                        <div className="col"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : cloudVendor === "AZURE" ? (
                <div className="report-fltr" style={{ height: "150px" }}>
                  <div className="mb-3 " style={{ paddingLeft: "15px" }}>
                    <label className="form-label">
                      <strong className="demand">
                     
                        {t("pricing-report.purchase")}
                      </strong>
                    </label>
                    <div className="row">
                      <div className="col-lg-6 col-md-12 col-sm-12 col-custom">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="azurepurchaseOption"
                            id="azurepurchaseOption"
                            value="PAY_AS_YOU_GO"
                            onChange={handleAzurePurchaseChange}
                            checked={azurepurchaseOption === "PAY_AS_YOU_GO"}
                          />
                          <label className="form-check-label ">
                            {t("pricing-report.pay")}
                          </label>
                        </div>
                      </div>

                      <div className="col-lg-6 col-md-12 col-sm-12 col-custom">
                        {/* <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="azurepurchaseOption"
                            id="monFr"
                            value="ONE_YEAR_SAVINGS_PLAN"
                            onChange={handleAzurePurchaseChange}
                            checked={
                              azurepurchaseOption === "ONE_YEAR_SAVINGS_PLAN"
                            }
                          />
                          <label className="form-check-label ">
                            1 Years Savings Plan
                          </label>
                        </div> */}
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="azurepurchaseOption"
                            id="mon"
                            value="ONE_YEAR_RESERVED"
                            onChange={handleAzurePurchaseChange}
                            checked={
                              azurepurchaseOption === "ONE_YEAR_RESERVED"
                            }
                          />
                          <label className="form-check-label">
                            {t("pricing-report.year")}
                          </label>
                        </div>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-lg-6 col-md-12 col-sm-12 col-custom">
                        {/* <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="azurepurchaseOption"
                            id="monF"
                            value="THREE_YEAR_SAVINGS_PLAN"
                            onChange={handleAzurePurchaseChange}
                            checked={
                              azurepurchaseOption === "THREE_YEAR_SAVINGS_PLAN"
                            }
                          />
                          <label className="form-check-label ">
                            3 Years Savings Plan
                          </label>
                        </div> */}
                      </div>
                      <div className="col-lg-6 col-md-6 col-sm-12 col-custom">
                        {/* <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="azurepurchaseOption"
                            id="mon"
                            value="ONE_YEAR_RESERVED"
                            onChange={handleAzurePurchaseChange}
                            checked={
                              azurepurchaseOption === "ONE_YEAR_RESERVED"
                            }
                          />
                          <label className="form-check-label">
                          
                            1 Year Reserved
                          </label>
                        </div> */}
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-lg-12 col-md-12 col-sm-12 col-custom">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="azurepurchaseOption"
                            id="azurepurchase"
                            value="THREE_YEAR_RESERVED"
                            onChange={handleAzurePurchaseChange}
                            checked={
                              azurepurchaseOption === "THREE_YEAR_RESERVED"
                            }
                          />
                          <label className="form-check-label ">
                            {t("pricing-report.3year")}
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="col">
            {cloudVendor === "AWS" ? (
              purchaseOptions === "ON_DEMAND" ? null : (
                <div className="report-fltr">
                  <>
                    <label className="form-label">
                      <strong className="demand">
                        {" "}
                        {t("pricing-report.reservation")}
                      </strong>
                    </label>
                    <div
                      className="row"
                      style={{
                        display: "flex",
                        justifyContent: "space-around",
                      }}
                    >
                      <div
                        className="col-lg-4 col-md-12 col-sm-12"
                        style={{ paddingLeft: "20px" }}
                      >
                        <div className="form-check ">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="reservationTerm"
                            id="threeYears"
                            value="1"
                            checked={
                              reservationTerm === 1 || reservationTerm === "1"
                            }
                            onChange={handlechangeReservationTerm}
                          />
                          <label className="form-check-label">
                            {" "}
                            {t("pricing-report.1year")}
                          </label>
                        </div>
                      </div>
                      <div className="col-lg-4 col-md-12 col-sm-12">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="reservationTerm"
                            id="threeYears"
                            value="3"
                            checked={
                              reservationTerm === "3" || reservationTerm === 3
                            }
                            onChange={handlechangeReservationTerm}
                          />
                          <label className="form-check-label">
                            {" "}
                            {t("pricing-report.3years")}
                          </label>
                        </div>
                      </div>

                      <div className="col-lg-4 col-md-12 col-sm-12"></div>
                    </div>
                  </>

                  <label className="form-label" style={{ paddingTop: "15px" }}>
                    <strong className="demand">
                      {t("pricing-report.payment")}
                    </strong>
                  </label>
                  <div style={{ paddingLeft: "15px" }}>
                    <div className="row">
                      <div className="col-lg-4 col-md-12 col-sm-12">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="paymentOptions"
                            id="noUpfront"
                            value="NO_UPFRONT"
                            checked={paymentOption === "NO_UPFRONT"}
                            onChange={handleChangePurchaseOption}
                          />
                          <label className="form-check-label">
                            {t("pricing-report.no-upfront")}
                          </label>
                        </div>
                      </div>
                      <div className="col-lg-4 col-md-12 col-sm-12">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="paymentOptions"
                            id="partialUpfront"
                            value="PARTIAL_UPFRONT"
                            checked={paymentOption === "PARTIAL_UPFRONT"}
                            onChange={handleChangePurchaseOption}
                          />
                          <label className="form-check-label">
                          {t("pricing-report.partial")}
                            </label>
                        </div>
                      </div>
                      <div className="col-lg-4 col-md-12 col-sm-12">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="paymentOptions"
                            id="allUpfront"
                            value="ALL_UPFRONT"
                            checked={paymentOption === "ALL_UPFRONT"}
                            onChange={handleChangePurchaseOption}
                          />
                          <label className="form-check-label">
                            {t("pricing-report.all-upfront")}
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            ) : cloudVendor === "GCP" ? (
              commitmentUsage === "1" ||
              commitmentUsage === "3" ||
              commitmentUsage === 1 ||
              commitmentUsage === 3 ? (
                <div
                  className="report-fltr"
                  style={{ paddingLeft: "25px", height: "100px" }}
                >
                  <label className="form-label">
                    <strong className="demand">
                      {" "}
                      {t("pricing-report.payment-option")}
                    </strong>
                  </label>
                  <div className="row">
                    <div className="col">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="paymentOptions"
                          id="noUpfront"
                          value="MONTHLY"
                          checked={gcppaymentOption === "MONTHLY"}
                          onChange={handleChangeGCPPaymentOption}
                        />
                        <label className="form-check-label">
                          {" "}
                          {t("pricing-report.monthly")}
                        </label>
                      </div>
                    </div>
                    <div className="col">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="paymentOptions"
                          id="allUpfront"
                          value="ALL_UPFRONT"
                          checked={gcppaymentOption === "ALL_UPFRONT"}
                          onChange={handleChangeGCPPaymentOption}
                        />
                        <label className="form-check-label">
                          {" "}
                          {t("pricing-report.all-upfront")}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null
            ) : cloudVendor === "AZURE" ? (
              azurepurchaseOption === "PAY_AS_YOU_GO" ? null : (
                <div
                  className="report-fltr"
                  style={{ paddingLeft: "25px", height: "150px" }}
                >
                  <label className="form-label">
                    <strong className="demand">
                      {" "}
                      {t("pricing-report.payment-option")}
                    </strong>
                  </label>
                  <div className="row">
                    <div className="col">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="azurepaymentOptions"
                          id="noUpfront"
                          value="MONTHLY"
                          checked={azurePayementOption === "MONTHLY"}
                          onChange={handleChangeAzurePaymentOption}
                        />
                        <label className="form-check-label">
                          {" "}
                          {t("pricing-report.monthly")}
                        </label>
                      </div>
                    </div>
                    <div className="col">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="azurepaymentOptions"
                          id="allUpfront"
                          value="ALL_UPFRONT"
                          checked={azurePayementOption === "ALL_UPFRONT"}
                          onChange={handleChangeAzurePaymentOption}
                        />
                        <label className="form-check-label">
                          {t("pricing-report.all-upfront")}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
};
export default PricingReportFilter;
