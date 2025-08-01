import { CloudVendor } from "entities/enums";
import { useEffect, useState } from "react";
import { Form } from "react-bootstrap";
import VendorSelect from "components/ui-elements/vendor-select-custom/vendor-select-custom";
import { useTranslate } from "hooks/useTranslate";
import { Region } from "entities/models/report";
import RegionInstance from "./region-instance";
import { useQuery } from "@apollo/client";
import { INSTANCE, REGIONS } from "graphql/queries";
import { InstanceModel } from "entities/models";
import SideBar from "../../components/layouts/main-layout/SideBar";
import RecommendationInstance from "./recommendation-instance";
import { StorageHelper, StorageKeys, UserHelper } from "utils";
import { GET_INSTANCE_COMPARE_RECOMMENDATION } from "graphql/queries/compare.query";
import { Loader } from "../../components/ui-elements/loader";
import FingerprintJS from "@fingerprintjs/fingerprintjs";
import {
  GET_COUNT_FOR_COMPARE,
  SET_COUNT_FOR_COMPARE,
} from "graphql/queries/report.query";
import { useLazyQuery } from "@apollo/client";
import { toast } from "react-toastify";

export interface IRegionChange {
  key: string;
  value: any;
}
const Compare = () => {
  const t = useTranslate();
  const isLoggedIn = UserHelper.isLoggedIn();
  const reportsData = UserHelper.getRegions();
  const [cloudVendor, setCloudVendor] = useState<CloudVendor | null>(null);
  const [primaryRegion, setPrimaryRegion] = useState<Region | null>(null);
  const [awsprimaryRegion, setAWSPrimaryRegion] = useState<Region | null>(null);
  const [gcpprimaryRegion, setGCPPrimaryRegion] = useState<Region | null>(null);
  const [azureprimaryRegion, setAzurePrimaryRegion] = useState<Region | null>(
    null
  );
  const [recommendationData, setRecommendationData] = useState<[] | null>(null);
  const [region, setRegion] = useState<[] | null>([]);
  const [awsregion, setAWSRegion] = useState<[] | null>([]);
  const [gcpregion, setGCPRegion] = useState<[] | null>([]);
  const [azureregion, setAZURERegion] = useState<[] | null>([]);
  const [instanceSelectval, setInstanceSelect] = useState<InstanceModel | null>(
    null
  );
  const [idsArray, setIdsArray] = useState<(number | undefined)[]>([]);
  const [createRepo, setCreateRepo] = useState(false);
  const [compareRecommendation, setCompareRecommendation] = useState<any[]>([]);
  const [recommendationloading, setRecommendationLoading] = useState(false);
  const [selectedOS, setSelectedOS] = useState(null);
  const [deviceId, setDeviceId] = useState("");
  const [countForCompare, setCountForCompare] = useState(0);
  const [updateCountForCompare, setUpdateCountForCompare] = useState(0);
  
  FingerprintJS.load().then((fp) => {
    fp.get().then((result) => {
      setDeviceId(result.visitorId);
    });
  });

  // INSTANCE API CALL
  const { data: instanceData, loading: instanceLoading } = useQuery(INSTANCE, {
    variables: {
      regionId: primaryRegion?.id ? primaryRegion?.id : primaryRegion,
      vendor: cloudVendor,
    },
    skip: !primaryRegion?.id && !primaryRegion,
  });

  //Comparision Recommendation
  const {
    loading: pageloading,
    data: containerdata,
    refetch,
  } = useQuery(GET_INSTANCE_COMPARE_RECOMMENDATION, {
    variables: {
      input: {
        regions: idsArray,
        vcpu: Number(instanceSelectval?.vcpu),
        ram: Number(instanceSelectval?.memory),
        instance: instanceSelectval?.code,
        vendor: cloudVendor,
        os: selectedOS,
      },
    },
    fetchPolicy: "no-cache",
    skip: !createRepo,
    onCompleted: async (data) => {
      setRecommendationLoading(false);
      setRecommendationData(data.getInstanceCompareRecommendations);
      if (data && data.getInstanceCompareRecommendations) {
        const recommendationsArray = [];

        for (const vendorName in data.getInstanceCompareRecommendations) {
          const provider = data.getInstanceCompareRecommendations[vendorName];
          if (vendorName === "__typename") {
            continue;
          }
          const providerObject = {
            ...provider,
            name: vendorName,
          };
          recommendationsArray.push(providerObject);
        }

        setCompareRecommendation(recommendationsArray);
      }
      setCreateRepo(false);
    },
  });

  const { data: regionData } = useQuery(REGIONS, {
    variables: { vendor: null },
    skip: !!reportsData,
    onCompleted: async (data) => {
      StorageHelper.set(StorageKeys.Regions, data);
    },

    onError: async (error) => {
      console.log(error);
    },
  });

  const [getCompareCount, { data, loading, error }] = useLazyQuery(
    GET_COUNT_FOR_COMPARE,
    {
      fetchPolicy: 'network-only',
      onCompleted: async (data) => {
        if (isLoggedIn) {
          setCountForCompare(0);
        }else {
          setCountForCompare(data?.getCompareCount?.compareCount);
        }
      },
      onError: async (error) => {
        console.log(error);
      },
    }
  );

  const [setCompareCount, { data: compareCountData, loading: compareCountLoading, error: compareCountError }] = useLazyQuery(
    SET_COUNT_FOR_COMPARE,
    {
      fetchPolicy: 'network-only',
      onCompleted: async (data) => {
        if (isLoggedIn) {
          setCountForCompare(0);
        }else {
          setCountForCompare(data?.incrementCompareCount?.compareCount);
        }
      },
      onError: async (error) => {
        console.log(error);
      },
    }
  );

  useEffect(() => {
    const fetchCompareCount = async () => {
      try {
        await getCompareCount({ variables: { deviceid: deviceId } });
      } catch (error) {
        console.error("Error fetching compare count:", error);
      }
    };
  
    fetchCompareCount();
  }, [deviceId, updateCountForCompare]);

  useEffect(() => {
    if (cloudVendor === CloudVendor.AWS) {
      const data = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.AWS
      );
      const gcpData = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.GCP
      );
      const azureData = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.AZURE
      );

      setRegion(data);
      setGCPRegion(gcpData);
      setAZURERegion(azureData);
    }
    if (cloudVendor === CloudVendor.GCP) {
      const data = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.GCP
      );
      const awsData = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.AWS
      );
      const azureData = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.AZURE
      );
      setRegion(data);
      setAWSRegion(awsData);
      setAZURERegion(azureData);
    }
    if (cloudVendor === CloudVendor.AZURE) {
      const data = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.AZURE
      );
      const gcpData = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.GCP
      );
      const awsData = reportsData?.regions?.filter(
        (regions: { vendor: CloudVendor }) =>
          regions?.vendor === CloudVendor.AWS
      );
      setRegion(data);
      setAWSRegion(awsData);
      setGCPRegion(gcpData);
    }
  }, [cloudVendor, regionData]);

  const onChangeCloudVendor = (vendor: CloudVendor) => {
    setSelectedOS(null);
    setCompareRecommendation([]); // Resets to an empty array
    setRecommendationData(null);
    setCloudVendor(vendor);
    setAWSPrimaryRegion(null);
    setGCPPrimaryRegion(null);
    setAzurePrimaryRegion(null);
    setPrimaryRegion(null);
    setInstanceSelect(null);
    setCompareRecommendation([]);
  };

  const handleRecommendation = async () => {
    if (countForCompare < 3) {
      if (cloudVendor === "GCP") {
        const newIdsArray = [
          primaryRegion?.id,
          awsprimaryRegion?.id || awsprimaryRegion?.compareRegionId,
          azureprimaryRegion?.id || azureprimaryRegion?.compareRegionId,
        ];
        setIdsArray(newIdsArray);
      } else if (cloudVendor === "AWS") {
        const newIdsArray = [
          primaryRegion?.id,
          gcpprimaryRegion?.id || gcpprimaryRegion?.compareRegionId,
          azureprimaryRegion?.id || azureprimaryRegion?.compareRegionId,
        ];
        setIdsArray(newIdsArray);
      } else if (cloudVendor === "AZURE") {
        const newIdsArray = [
          primaryRegion?.id,
          awsprimaryRegion?.id || awsprimaryRegion?.compareRegionId,
          gcpprimaryRegion?.id || gcpprimaryRegion?.compareRegionId,
        ];
        setIdsArray(newIdsArray);
      }
      setRecommendationLoading(true);
      setCreateRepo(true);
      setTimeout(() => refetch(), 1000);
      if (isLoggedIn) {
        setUpdateCountForCompare(0);
        setCountForCompare(0);
        await setCompareCount({ variables: { deviceid: deviceId, count: 0 } });
      }else {
        await setCompareCount({ variables: { deviceid: deviceId, count: countForCompare + 1 } });
        setUpdateCountForCompare(updateCountForCompare + 1);
      }
    } else {
      toast.error(t("errorMessages.reachedMaximumCountForCompare"));
    }
  };

  // FUNCTION TO HANDLE REGION DATA
  const handleChangeRegion = (e: any) => {
    const selectedOption = e[0] === undefined ? null : e[0];
    setPrimaryRegion(selectedOption);
  };

  const handleChageCloudRegion = (data: IRegionChange) => {
    if (data?.key === "AWS") {
      setAWSPrimaryRegion(data?.value[0] === undefined ? null : data?.value[0]);
    } else if (data?.key === "GCP") {
      setGCPPrimaryRegion(data?.value[0] === undefined ? null : data?.value[0]);
    } else if (data?.key === "Azure") {
      setAzurePrimaryRegion(data?.value[0]);
    }
  };

  return (
    <div
      style={{
        backgroundColor: "#f6f7f8",
        flexDirection: "row",
        display: "flex",
        justifyContent: "center",
      }}
    >
      {isLoggedIn && (
        <div className="col-1">
          <SideBar />
        </div>
      )}
      <div className="py-3 col-11 edit-report-wrapper">
        {/* <h1 className="compare-heading">
            {t("pages.compare.compare-title")}
          </h1> */}
        <div className="compare-main-container">
          <div className="py-4 mx-4">
            <div className="row">
              <div className="col-lg-3">
                {" "}
                <Form.Group className="mb-3 flex-container flex-column justify-content-center align-items-center">
                  <VendorSelect
                    value={cloudVendor}
                    onChange={onChangeCloudVendor}
                    label={t("pages.reports.editReport.vendor")}
                  />
                </Form.Group>
              </div>
              <div className="col-lg-9">
                <RegionInstance
                  setRecommendationData={setRecommendationData}
                  setAWSPrimaryRegion={setAWSPrimaryRegion}
                  setGCPPrimaryRegion={setGCPPrimaryRegion}
                  setAZUREPrimaryRegion={setAzurePrimaryRegion}
                  primaryRegion={primaryRegion}
                  handleChangeRegion={handleChangeRegion}
                  region={region}
                  cloudVendor={cloudVendor}
                  setRegion={setRegion}
                  instanceData={instanceData}
                  instanceSelectval={instanceSelectval}
                  setInstanceSelect={setInstanceSelect}
                  awsregion={awsregion}
                  gcpregion={gcpregion}
                  azureregion={azureregion}
                  setAWSRegion={setAWSRegion}
                  setGCPRegion={setGCPRegion}
                  setAZURERegion={setAZURERegion}
                  awsprimaryRegion={awsprimaryRegion}
                  handleChageCloudRegion={handleChageCloudRegion}
                  gcpprimaryRegion={gcpprimaryRegion}
                  azureprimaryRegion={azureprimaryRegion}
                  handleRecommendation={handleRecommendation}
                  recommendationloading={recommendationloading}
                  instanceLoading={instanceLoading}
                  selectedOS={selectedOS}
                  setSelectedOS={setSelectedOS}
                />
              </div>
            </div>

            <RecommendationInstance
              compareRecommendation={compareRecommendation}
              recommendationData={recommendationData}
              setRecommendationData={setRecommendationData}
              setCompareRecommendation={setCompareRecommendation}
              instanceSelectval={instanceSelectval}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Compare;
