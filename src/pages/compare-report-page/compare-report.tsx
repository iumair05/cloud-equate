import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useQuery, useLazyQuery } from "@apollo/client";
import { GET_FULL_CONFIG, instanceTierPricings } from "graphql/queries";
import { Region } from "entities/models/report";
import CompareReportTables from "./compare-report-tables";
import { compareRecomendation } from "graphql/queries/report.query";
import {
  UserHelper,
  mapOS,
  updateGlobalIndex,
  removeTypename,
  deepClone,
} from "utils";
import { GET_INSTANCE_COMPARE_RECOMMENDATION } from "graphql/queries/compare.query";
import { Loader } from "components";

export interface RegionRecommendation {
  code: string;
  compareRegionId: number;
  compareVendor: string;
  distance: number;
  location: string;
}

export interface PriceDimension {
  unit: string;
  amount: number;
}

export interface instanceDetails {
  tier: string;
  sid: string;
  cpu: string;
  memoryRequirement: string;
  instance: string;
  type: number;
  regionId: number;
  dimensions: PriceDimension[];
  storage: string | null;
  os: string;
  index: number;
  region: string;
  length: number;
}

export type ProviderGroupedInstances = Record<string, instanceDetails[]>;

export type ProvidersData = {
  awsJSON?: ProviderGroupedInstances;
  azureJSON?: ProviderGroupedInstances;
  gcpJSON?: ProviderGroupedInstances;
};

export type UniqueInstances = Record<string, string[]>;

type AWSOptions = {
  NO_UPFRONT: number[];
  PARTIAL_UPFRONT: number[];
  ALL_UPFRONT: number[];
};

type AWSOptionsMap = {
  noTerm: number[];
  [key: number]: AWSOptions;
};

type AzureOptions = {
  PAY_AS_YOU_GO: number[];
  ONE_YEAR_RESERVED: {
    MONTHLY: number[];
    ALL_UPFRONT: number[];
  };
  THREE_YEAR_RESERVED: {
    MONTHLY: number[];
    ALL_UPFRONT: number[];
  };
};

type GCPOptions = {
  ALL_UPFRONT: number[];
};

type PurchaseOptionsMap = {
  aws: AWSOptionsMap;
  azure: AzureOptions;
  gcp: GCPOptions;
};

const CompareReport = () => {
  const location = useLocation();
  const reportId = location?.state.reportId;
  const [input, setInput] = useState(null);
  const [regionsIdsArray, setRegionsIdsArray] = useState([null]);
  const [
    secondaryProviderGroupedInstances,
    setSecondaryProviderGroupedInstances,
  ] = useState<ProvidersData>({});
  const [reservationTerm, setReservationTerm] = useState(null);
  const reportsData = useMemo(() => UserHelper.getRegions(), []);
  const { data: reportfullConfigurations } = useQuery(GET_FULL_CONFIG, {
    variables: { cid: reportId },
    fetchPolicy: "no-cache",
    onCompleted: (data) => {
      const {
        step,
        isLoadTemplate,
        needRecommendation,
        appOperatingSystem,
        dbOperatingSystem,
        ...newContainerConfig
      } = data?.getFullConfiguration?.containerConfig;
      const newUpdatedInput = {
        ...data?.getFullConfiguration,
        containerConfig: newContainerConfig,
      };
      setInput(removeTypename(newUpdatedInput));
    },
  });
  const primaryRegion = useMemo(
    () =>
      reportsData.regions.find(
        (item: Region) =>
          item.id ===
          Number(
            reportfullConfigurations?.getFullConfiguration?.containerConfig
              ?.primaryRegionId
          )
      ),
    [reportfullConfigurations, reportsData]
  );
  const backupRegion = useMemo(
    () =>
      reportsData.regions.find(
        (item: Region) =>
          item.id ===
          Number(
            reportfullConfigurations?.getFullConfiguration?.containerConfig
              ?.backupRegionId
          )
      ),
    [reportfullConfigurations, reportsData]
  );
  const { data: regionData, refetch: refetchTier } = useQuery(
    instanceTierPricings,
    {
      variables: { input },
      skip: !input,
    }
  );
  const mainProviderGroupedInstances = useMemo(() => {
    return regionData?.instanceTierPricings?.prices?.reduce(
      (grouped: { [x: string]: any[] }, instance: any, index: number) => {
        const key = `${instance.type}-${instance.sid}-${instance.instance}`;
        if (!grouped[key]) grouped[key] = [];
        const region =
          instance.regionId === primaryRegion?.id
            ? primaryRegion.code
            : backupRegion?.code;
        grouped[key].push({
          ...instance,
          index,
          region,
          instanceCode: undefined,
        });
        return grouped;
      },
      {}
    );
  }, [regionData, primaryRegion, backupRegion]);
  useEffect(() => {
    if (input) refetchTier();
  }, [input, refetchTier]);

  const mainProviderName = useMemo(
    () =>
      reportfullConfigurations?.getFullConfiguration?.containerConfig?.vendor,
    [reportfullConfigurations]
  );

  useQuery(compareRecomendation, {
    variables: {
      input: {
        selectedVendor: mainProviderName,
        selectedVendorRegionId: primaryRegion?.id,
      },
    },
    fetchPolicy: "network-only",
    skip: !mainProviderName || !primaryRegion || regionsIdsArray.length > 1,
    onCompleted: (data) => {
      const newRegionsIds =
        data?.getCompareRegionRecommendation?.map(
          (region: RegionRecommendation) => region.compareRegionId
        ) || [];
      setRegionsIdsArray((prev) => {
        const updatedRegionsIdsArray = [primaryRegion.id, ...newRegionsIds];
        return JSON.stringify(prev) !== JSON.stringify(updatedRegionsIdsArray)
          ? updatedRegionsIdsArray
          : prev;
      });
    },
  });
  const [getInstanceCompareRecommendation] = useLazyQuery(
    GET_INSTANCE_COMPARE_RECOMMENDATION
  );

  useEffect(() => {
    if (
      mainProviderGroupedInstances &&
      mainProviderName &&
      regionsIdsArray &&
      regionsIdsArray.length === 3
    ) {
      // Identify unique instances
      const uniqueInstances: UniqueInstances = {};
      Object.keys(mainProviderGroupedInstances).forEach((key) => {
        const parts = key.split("-");
        let instance = "";

        if (parts.length === 3) {
          // AWS or Azure pattern
          instance = parts[2];
        } else if (parts.length > 3) {
          // GCP pattern
          instance = parts.slice(-3).join("-");
        }

        if (!uniqueInstances[instance]) {
          uniqueInstances[instance] = [];
        }

        uniqueInstances[instance].push(key);
      });

      //Transform `uniqueInstances` to match GraphQL input type
      const uniqueInstancesInput = Object.keys(uniqueInstances).map(
        (instance) => ({
          instance,
          values: uniqueInstances[instance],
        })
      );

      const modifiedUniqueInstancesInput = uniqueInstancesInput.map(
        (instanceObj) => {
          return {
            ...instanceObj,
            values: instanceObj.values.map((value) => {
              const instanceInfo = mainProviderGroupedInstances[value];

              const tier = instanceInfo ? instanceInfo[0].tier : null;
              const index = instanceInfo ? instanceInfo[0].index : null;

              return `${value}-${tier}-${index}`;
            }),
          };
        }
      );

      //Logic to know witch kind of purchase option was selected
      //This arrays should always be [awsId, AzureId,gcpId]
      //Numbers are related to purchase option table in DB
      const purchaseOptionsMap: PurchaseOptionsMap = {
        aws: {
          noTerm: [1],
          1: {
            NO_UPFRONT: [7, 8, 7],
            PARTIAL_UPFRONT: [6, 8, 7],
            ALL_UPFRONT: [5, 8, 7],
          },
          3: {
            NO_UPFRONT: [4, 9, 4],
            PARTIAL_UPFRONT: [3, 9, 4],
            ALL_UPFRONT: [2, 9, 4],
          },
        },
        azure: {
          PAY_AS_YOU_GO: [1],
          ONE_YEAR_RESERVED: {
            MONTHLY: [7, 8, 7],
            ALL_UPFRONT: [5, 8, 7],
          },
          THREE_YEAR_RESERVED: {
            MONTHLY: [4, 9, 4],
            ALL_UPFRONT: [2, 9, 4],
          },
        },
        gcp: {
          ALL_UPFRONT: [1],
        },
      };

      const mainProvider = mainProviderName.toLowerCase();
      let purchaseOptionIds: number[] = [];

      if (mainProvider === "aws") {
        const awsConfig = regionData.instanceTierPricings.awsConfiguration;

        if (!awsConfig.reservationTerm) {
          purchaseOptionIds = purchaseOptionsMap.aws.noTerm;
        } else {
          const termOptions = purchaseOptionsMap.aws[awsConfig.reservationTerm];
          purchaseOptionIds =
            termOptions[awsConfig.paymentOption as keyof AWSOptions];
          setReservationTerm(awsConfig.reservationTerm);
        }
      } else if (mainProvider === "azure") {
        const azureConfig = regionData.instanceTierPricings.azureConfiguration;

        const purchaseOptionCategory =
          azureConfig.purchaseOption as keyof AzureOptions;
        if (
          purchaseOptionCategory === "ONE_YEAR_RESERVED" ||
          purchaseOptionCategory === "THREE_YEAR_RESERVED"
        ) {
          const paymentOption = azureConfig.paymentOption as
            | "MONTHLY"
            | "ALL_UPFRONT";
          purchaseOptionIds =
            purchaseOptionsMap.azure[purchaseOptionCategory][paymentOption];
        } else {
          purchaseOptionIds = purchaseOptionsMap.azure[purchaseOptionCategory];
        }
      } else if (mainProvider === "gcp") {
        const gcpConfig = regionData.instanceTierPricings.gcpConfiguration;
        purchaseOptionIds =
          purchaseOptionsMap.gcp[gcpConfig.paymentOption as keyof GCPOptions];
      }

      const promises = uniqueInstancesInput.map(({ instance, values }) => {
        const firstInstanceKey = values[0];
        const instanceDetails = mainProviderGroupedInstances[firstInstanceKey];

        const object = deepClone(instanceDetails[0]);
        object["length"] = instanceDetails.length;
        removeTypename(object);

        const mappedOS = mapOS(object?.os);

        return getInstanceCompareRecommendation({
          variables: {
            input: {
              regions: regionsIdsArray,
              vcpu: Number(object?.cpu),
              ram: Number(object?.memoryRequirement),
              instance: object?.instance,
              vendor: mainProviderName,
              os: mappedOS,
              returnClosestOnly: true,
              purchaseOptionIds: purchaseOptionIds,
              object: object,
              uniqueInstances: modifiedUniqueInstancesInput,
            },
          },
          fetchPolicy: "no-cache",
        })
          .then((response) => {
            return response.data.getInstanceCompareRecommendations;
          })
          .catch((err) => {
            console.error("Error fetching data:", err);
          });
      });
      type ProviderData = Record<string, any[]>;

      let secundaryProvidersInstancesGroupped: Record<string, ProviderData> =
        {};
      Promise.all(promises)
        .then((results) => {
          results.forEach((result) => {
            ["awsJSON", "gcpJSON", "azureJSON"].forEach((providerKey) => {
              const providerData = result[providerKey];
              if (providerData) {
                if (!secundaryProvidersInstancesGroupped[providerKey]) {
                  secundaryProvidersInstancesGroupped[providerKey] = {};
                }

                // Merge the current provider data with the existing data in the grouped object
                Object.entries(providerData).forEach(([key, value]) => {
                  if (!secundaryProvidersInstancesGroupped[providerKey][key]) {
                    secundaryProvidersInstancesGroupped[providerKey][key] = [];
                  }
                  secundaryProvidersInstancesGroupped[providerKey][key].push(
                    ...(value as instanceDetails[])
                  );
                });
              }
            });

            setSecondaryProviderGroupedInstances(
              secundaryProvidersInstancesGroupped
            );
          });
        })
        .catch((error) => {
          console.error("Error resolving promises:", error);
        });
    }
  }, [
    mainProviderGroupedInstances,
    regionsIdsArray,
    mainProviderName,
    getInstanceCompareRecommendation,
  ]);

  return (
    <div>
      {!mainProviderGroupedInstances ||
      !secondaryProviderGroupedInstances ||
      Object.keys(secondaryProviderGroupedInstances).length < 2 ? (
        <Loader />
      ) : (
        <>
          <CompareReportTables
            groupedInstances={mainProviderGroupedInstances}
            reservationTerm={reservationTerm}
          />
          {Object.entries(secondaryProviderGroupedInstances).map(
            ([provider, instances]) => (
              <CompareReportTables
                groupedInstances={instances}
                reservationTerm={reservationTerm}
              />
            )
          )}
        </>
      )}
    </div>
  );
};

export default CompareReport;
