import { UsageType } from "entities/enums";
import React, { useEffect, useState } from "react";
import { Button, Spinner } from "react-bootstrap";
import { useTranslate } from "hooks/useTranslate";
import { RegionSelect } from "components";
import { IRegionChange } from "./compare";
import CompareInstanceSelect from "./CompareInstanceSelect";
import { toast } from "react-toastify";
import { compareRecomendation } from "graphql/queries/report.query";
import { useLazyQuery, useQuery } from "@apollo/client";
import ButtonLoader from "components/ui-elements/loader/buttonLoader";
import MultiOperatingSystem from "./multi-select";

interface CloseRegionOutput {
  __typename: string;
  compareRegionId: number;
  compareVendor: string;
  distance: number;
  code: string;
  location: string;
}
interface Recommendations {
  AWS: CloseRegionOutput | null;
  GCP: CloseRegionOutput | null;
  AZURE: CloseRegionOutput | null;
}
interface IRegion {
  selectedOS: any;
  setSelectedOS: any;
  instanceData: any;
  primaryRegion: any;
  cloudVendor: any;
  region: any;
  awsregion: any;
  gcpregion: any;
  azureregion: any;
  instanceSelectval: any;
  awsprimaryRegion: any;
  gcpprimaryRegion: any;
  azureprimaryRegion: any;
  recommendationloading: any;
  instanceLoading: any;
  setAWSPrimaryRegion: any;
  setGCPPrimaryRegion: any;
  setAZUREPrimaryRegion: any;
  setInstanceSelect: React.Dispatch<React.SetStateAction<any>>;
  setRegion: React.Dispatch<React.SetStateAction<any>>;
  handleChangeRegion: React.Dispatch<React.SetStateAction<any>>;
  setAWSRegion: React.Dispatch<React.SetStateAction<any>>;
  setGCPRegion: React.Dispatch<React.SetStateAction<any>>;
  setAZURERegion: React.Dispatch<React.SetStateAction<any>>;
  setRecommendationData: React.Dispatch<React.SetStateAction<any>>;
  handleChageCloudRegion: (data: IRegionChange) => void;
  handleRecommendation: any;
}
const RegionInstance = ({
  setRecommendationData,
  setAWSPrimaryRegion,
  setGCPPrimaryRegion,
  setAZUREPrimaryRegion,
  selectedOS,
  setSelectedOS,
  primaryRegion,
  cloudVendor,
  region,
  setRegion,
  handleChangeRegion,
  instanceData,
  instanceSelectval,
  setInstanceSelect,
  awsregion,
  gcpregion,
  setAWSRegion,
  instanceLoading,
  setGCPRegion,
  handleChageCloudRegion,
  setAZURERegion,
  awsprimaryRegion,
  gcpprimaryRegion,
  recommendationloading,
  azureprimaryRegion,
  handleRecommendation,
  azureregion,
}: IRegion) => {
  const t = useTranslate();
  const handleChangeInstanceSelect = (e: any) => {
    setInstanceSelect(e);
    setRecommendationData(null)
  };

  const handleCompareClick = () => {
    let isRegionSelectionComplete = false;
    if (cloudVendor === "AWS") {
      isRegionSelectionComplete =
        primaryRegion && gcpprimaryRegion && azureprimaryRegion;
    } else if (cloudVendor === "GCP") {
      isRegionSelectionComplete =
        awsprimaryRegion && primaryRegion && azureprimaryRegion;
    } else if (cloudVendor === "AZURE") {
      isRegionSelectionComplete =
        awsprimaryRegion && gcpprimaryRegion && primaryRegion;
    }

    if (
      !cloudVendor ||
      !primaryRegion ||
      !instanceSelectval ||
      !isRegionSelectionComplete
    ) {
      toast.error(t("loadTemplate.error1"));
      return;
    }
    setRecommendationData([])
    handleRecommendation();
  };
  const [recommendations, setRecommendations] = useState({
    AWS: null,
    GCP: null,
    AZURE: null,
  });
  const [getCompareRegionRecommendation, { data, loading, error }] =
    useLazyQuery(compareRecomendation, {
      fetchPolicy: "network-only", // ensures fresh data every time
    });

  // Execute the query when primaryRegion or cloudVendor changes and both are available
  useEffect(() => {
    if (primaryRegion?.id && cloudVendor) {
      getCompareRegionRecommendation({
        variables: {
          input: {
            selectedVendor: cloudVendor,
            selectedVendorRegionId: primaryRegion.id,
          },
        },
      });
    }
  }, [primaryRegion, cloudVendor, getCompareRegionRecommendation]);

  useEffect(() => {
    if (data && data.getCompareRegionRecommendation) {
      const mappedRecommendations: Recommendations = {
        AWS: null,
        GCP: null,
        AZURE: null,
      };
      data.getCompareRegionRecommendation.forEach((rec: any) => {
        //@ts-ignore
        mappedRecommendations[rec.compareVendor] = rec;
      });
      //@ts-ignore
      setRecommendations(mappedRecommendations);
    }
  }, [data]);

  useEffect(() => {
    //@ts-ignore
    if (recommendations?.AWS?.location) {
      //@ts-ignore
      setAWSPrimaryRegion(recommendations.AWS);
    }
    //@ts-ignore
    if (recommendations?.GCP?.location) {
      //@ts-ignore
      setGCPPrimaryRegion(recommendations.GCP);
    }
    //@ts-ignore
    if (recommendations?.AZURE?.location) {
      //@ts-ignore
      setAZUREPrimaryRegion(recommendations.AZURE);
    }
  }, [recommendations]);

  return (
    <>
      <div className="row" style={{marginBottom:"6px"}}>
        <div className="col-4">
          <div className="flex-item-left">
            <RegionSelect
              id="primaryRegion"
              label={t("pages.compare.Region")}
              value={primaryRegion}
              onChange={handleChangeRegion}
              option={region}
              vendor={cloudVendor}
              disabled={!cloudVendor}
              setRegion={setRegion}
              className="compare-region"
            />
          </div>
        </div>
        <div className="col-8 d-flex " style={{marginLeft:"-25px"}}>
          {cloudVendor === "AWS" ? (
            <>
              <div className="flex-item-left">
                {loading ? (
                  <ButtonLoader />
                ) : (
                  <RegionSelect
                    id="primaryRegion"
                    label={t("pages.compare.gcpRegion")}
                    value={gcpprimaryRegion}
                    onChange={(data) => {
                      handleChageCloudRegion({
                        key: "GCP",
                        value: data,
                      });
                    }}
                    option={gcpregion}
                    vendor={cloudVendor}
                    disabled={!cloudVendor}
                    setRegion={setGCPRegion}
                    className="compare-region"
                  />
                )}
              </div>
              <div className="flex-item-right">
                {loading ? (
                  <ButtonLoader />
                ) : (
                  <RegionSelect
                    id="primaryRegion"
                    label={t("pages.compare.azureRegion")}
                    value={azureprimaryRegion}
                    onChange={(data) => {
                      handleChageCloudRegion({
                        key: "Azure",
                        value: data,
                      });
                    }}
                    option={azureregion}
                    vendor={cloudVendor}
                    disabled={!cloudVendor}
                    setRegion={setAZURERegion}
                    className="compare-region"
                  />
                )}
              </div>
            </>
          ) : cloudVendor === "GCP" ? (
            <>
              <div className="flex-item-left">
                {loading ? (
                  <ButtonLoader />
                ) : (
                  <RegionSelect
                    id="primaryRegion"
                    label={t("pages.compare.awsRegion")}
                    value={awsprimaryRegion}
                    onChange={(data) => {
                      handleChageCloudRegion({
                        key: "AWS",
                        value: data,
                      });
                    }}
                    option={awsregion}
                    vendor={cloudVendor}
                    disabled={!cloudVendor}
                    setRegion={setAWSRegion}
                    className="compare-region"
                  />
                )}
              </div>
              <div className="flex-item-right">
                {loading ? (
                  <ButtonLoader />
                ) : (
                  <RegionSelect
                    id="primaryRegion"
                    label={t("pages.compare.azureRegion")}
                    value={azureprimaryRegion}
                    onChange={(data) => {
                      handleChageCloudRegion({
                        key: "Azure",
                        value: data,
                      });
                    }}
                    option={azureregion}
                    vendor={cloudVendor}
                    disabled={!cloudVendor}
                    setRegion={setAZURERegion}
                    className="compare-region"
                  />
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex-item-left">
                {loading ? (
                  <ButtonLoader />
                ) : (
                  <RegionSelect
                    id="primaryRegion"
                    label={t("pages.compare.awsRegion")}
                    value={awsprimaryRegion}
                    onChange={(data) => {
                      handleChageCloudRegion({
                        key: "AWS",
                        value: data,
                      });
                    }}
                    option={awsregion}
                    vendor={cloudVendor}
                    disabled={!cloudVendor}
                    setRegion={setAWSRegion}
                    className="compare-region"
                  />
                )}
              </div>
              <div className="flex-item-right">
                {loading ? (
                  <ButtonLoader />
                ) : (
                  <RegionSelect
                    id="primaryRegion"
                    label={t("pages.compare.gcpRegion")}
                    value={gcpprimaryRegion}
                    onChange={(data) => {
                      handleChageCloudRegion({
                        key: "GCP",
                        value: data,
                      });
                    }}
                    option={gcpregion}
                    vendor={cloudVendor}
                    disabled={!cloudVendor}
                    setRegion={setGCPRegion}
                    className="compare-region"
                  />
                )}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="flex-container">
        <div className="flex-item-right">
          {/* <label className="fw-medium" style={{ marginBottom: ".5rem" }}>
            {t("pages.compare.operatingSystem")}
          </label> */}
          <MultiOperatingSystem
            cloudVendor={cloudVendor}
            setSelectedOS={setSelectedOS}
            selectedOS={selectedOS}
          />
        </div>

        <div className="flex-item-right">
          {/* <label className="fw-medium" style={{ marginBottom: ".5rem" }}>
            {t("pages.compare.Instance")}
          </label> */}
          <CompareInstanceSelect
            id="databaseInstanceSelect"
            usage={UsageType.HANA_INSTANCE}
            region={primaryRegion}
            primaryRegion={primaryRegion}
            instanceLoading={instanceLoading}
            placeholder="Select Region"
            disabled={
              (cloudVendor && primaryRegion && instanceLoading) ||
              !cloudVendor ||
              (cloudVendor && !primaryRegion)
            }
            context="dbInstance"
            isloading={false}
            value={instanceSelectval}
            onChange={(e) => handleChangeInstanceSelect(e)}
            options={instanceData}
          />
        </div>
        <div className="flex-item-left">
          {/* <label className="fw-medium" style={{ marginBottom: ".5rem" }}>
            {t("pages.compare.CPU")}
          </label> */}
          <CompareInstanceSelect
            context="cpu"
            id="vcpuInstanceSelect"
            usage={UsageType.HANA_INSTANCE}
            region={primaryRegion}
            primaryRegion={primaryRegion}
            instanceLoading={instanceLoading}
            isloading={false}
            placeholder="Select Region"
            disabled={
              (cloudVendor && primaryRegion && instanceLoading) ||
              !cloudVendor ||
              (cloudVendor && !primaryRegion)
            }
            value={instanceSelectval?.vcpu}
            onChange={(e) => handleChangeInstanceSelect(e)}
            options={instanceData}
          />
        </div>
        <div className="flex-item-right">
          {/* <label className="fw-medium" style={{ marginBottom: ".5rem" }}>
            {t("pages.compare.RAM")}
          </label> */}
          <CompareInstanceSelect
            context="ram"
            id="ramInstanceSelect"
            toolTipText="Tooltip Info"
            usage={UsageType.HANA_INSTANCE}
            region={primaryRegion}
            primaryRegion={primaryRegion}
            instanceLoading={instanceLoading}
            isloading={false}
            placeholder="Select Region"
            disabled={
              (cloudVendor && primaryRegion && instanceLoading) ||
              !cloudVendor ||
              (cloudVendor && !primaryRegion)
            }
            value={instanceSelectval?.memory}
            onChange={(e) => handleChangeInstanceSelect(e)}
            options={instanceData}
          />
        </div>

        <div
          className="flex-item-left"
          style={{
            marginLeft: "10px",
            marginRight: "16px",
          }}
        >
          <Button
            className="prt_submit_link w-100 compare compare-region"
            style={{ backgroundColor: "#0D61BB" }}
            onClick={handleCompareClick}
          >
            {recommendationloading ? (
              <div
                className={`d-flex justify-content-center align-items-center`}
              >
                <Spinner
                  as="span"
                  animation="grow"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  variant="white"
                />
                {t("loadTemplate.loading")}
              </div>
            ) : (
              <>{t("pages.compare.compare")}</>
            )}
          </Button>
        </div>
      </div>
    </>
  );
};
export default RegionInstance;
