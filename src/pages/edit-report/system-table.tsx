import { useMutation, useQuery } from "@apollo/client";
import {
  faEdit,
  faSort,
  faSortDown,
  faSortUp,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  CustomSearchbox,
  CustomSelect,
  DeleteModal,
  InlineEdit,
  Loader,
  SizingReportUpload,
} from "components";
import ButtonLoader from "components/ui-elements/loader/buttonLoader";
import {
  FIX_RIGION,
  DELETE_DBSERVER_INSTANCE,
  DELETE_REPORT,
  UPDATE_REPORT_NAME,
} from "graphql/mutations";
import {
  GET_CONTAINER_DATA,
  GET_Container,
  GET_TIER,
  REGIONS,
} from "graphql/queries";
import { useTranslate } from "hooks";
import { formatAmount } from "pages/edit-report/quotation-display";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Col,
  Container,
  Pagination,
  Row,
  Table,
} from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import {
  StorageHelper,
  StorageKeys,
  ToasterHelper,
  formatTimestamp,
} from "utils";
type ReportOverview = {
  createdAt: string;
  id: string;
  tierId: number;
  memoryRequirement: number;
  memoryRequirementAfterOptimization: number;
  memoryRequirementForShadowInstance: number;
  sapsCategory: string;
  sid: string;
  sizingReportFile: string;
  updatedAt: string;
  reportModifiedAt: string;
  completedAt: string;
  amount: number;
  isCompleted: boolean;
  isEdit: any;
  containerName: string;
  sids: string[];
  totalAmount: number;
  repoLoading?: boolean;
  // tierId: string;
  updated: boolean;
  isnew: boolean;
  itemId: string;
};
type Props = {
  itemsPerPage?: number;
  tier: any;
};
interface sysyteminfo {
  systemInfo?: any;
  tier: any;
  repoLoading: boolean;
  setSystemInfo: React.Dispatch<React.SetStateAction<any>>;
}
const SystemTable = ({
  repoLoading,
  systemInfo,
  tier,
  setSystemInfo,
}: sysyteminfo) => {
  const t = useTranslate();
  const { id } = useParams();
  const options = (tier?.getTiers?.map((tiers: any) => ({
    label: tiers.tierName,
    value: tiers.id,
  })) || []) as { label: string; value: string }[];
  const optionsWithNull = [{ label: "Select", value: "null" }, ...options];

  const [searchTerm, setSearchTerm] = useState("");
  const [DELsid, setDelSID] = useState("");
  const [Delid, setDelID] = useState("");

  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [sortColumn, setSortColumn] = useState<string>("createdAt");
  const [reportToDelete, setReportToDelete] = useState("");
  const [reportTodelIndex, setReportToDelIndex] = useState(0);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reportData, setReportData] = useState<ReportOverview[]>([]);

  const [deleteDbServerInstance, { loading: deleteLoading }] = useMutation(
    DELETE_DBSERVER_INSTANCE,
    {
      onCompleted: async ({ delete: { success } }) => {
        ToasterHelper.success(t("pages.manualInput.message.success.Deleted"));
      },
      onError: async (error) => {
        console.log(error);
      },
    }
  );

  const filteredItems = useMemo(() => {
    return reportData?.filter((item: ReportOverview) => {
      // check if item sid includes search term
      const sidMatches = item.sids;
      const fileMatches = item.containerName
        ?.toLowerCase()
        .includes(searchTerm?.toLowerCase());
      const memoryRequirementMatches = item?.totalAmount;
      return sidMatches || fileMatches || memoryRequirementMatches;
    });
  }, [reportData, searchTerm]);
  const sortedItems = useMemo(() => {
    return [...filteredItems]?.sort((a, b) => {
      const getValue = (item: ReportOverview) => {
        return sortColumn === "createdAt"
          ? item.reportModifiedAt ?? item.createdAt
          : item[sortColumn as keyof ReportOverview];
      };
      const valueA = getValue(a);
      const valueB = getValue(b);
      return sortOrder === "asc" ? valueA - valueB : valueB - valueA;
    });
  }, [filteredItems, sortOrder, sortColumn]);

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
  };
  const openDeleteModal = (
    containerId: string,
    index: any,
    update: any,
    itemId: any
  ) => {
    if (systemInfo.length > 1) {
      setReportToDelete(containerId);
      setReportToDelIndex(index);
      setShowDeleteModal(true);
      setDelSID(update);
      setDelID(itemId);
      setShowDeleteModal(true);
    } else {
      ToasterHelper.error(t("CustomButton.errormsg"));
    }
  };
  const handleDelete = async () => {
    if (DELsid === undefined) {
      ToasterHelper.success(t("pages.manualInput.message.success.Deleted"));
      closeDeleteModal();
      setSystemInfo((prevSystemInfo: any) => {
        const updatedSystemInfo = prevSystemInfo.filter(
          (item: any, index: number) => {
            return index !== reportTodelIndex;
          }
        );
        return updatedSystemInfo;
      });

      setReportToDelete("");
    } else {
      try {
        const response = await deleteDbServerInstance({
          variables: { sizingReportId: Delid },
        });
        if (response?.data?.delete?.success) {
          closeDeleteModal();
          const updatedSystemInfo = systemInfo.filter(
            (item: any, index: number) => {
              return index !== reportTodelIndex && item.sid !== reportToDelete;
            }
          );
          setSystemInfo(updatedSystemInfo);
          setReportToDelete("");
        }
      } catch (error) {
        console.error("Error during deletion:", error);
      }
    }
  };
  StorageHelper.remove(StorageKeys.ConfigurationDBInstanceType);
  StorageHelper.remove(StorageKeys.ConfigurationApplicationServerInstanceType);
  const [fixRegion, { loading: fixRegionLoading }] = useMutation(FIX_RIGION);
  const handleTierChange = (
    selectedValue: any,
    itemId: any,
    updated: any,
    sid: any
  ) => {
    const tierId = Number(selectedValue);
    const updatedValue =
      updated === false ? true : updated === true ? true : false;

    fixRegion({
      variables: { containerId: id },
      onCompleted: () => {
        console.log("Region fixed successfully.");
        // Update local state if needed here
      },
      onError: (error) => {
        console.error("Error fixing region:", error);
      },
    });
    setSystemInfo((prevSystemInfo: any) =>
      prevSystemInfo.map((prevItem: any, index: any) =>
        index === itemId && prevItem.sid === sid
          ? {
              ...prevItem,
              tierId,
              ...(updated !== undefined && { updated: updatedValue }),
            }
          : prevItem
      )
    );
  };
  return (
    <div className="container-fluid" style={{ padding: "5px 0 5px 0" }}>
      <h4 style={{ paddingTop: "5px" }} className=" heading-label">
        {t("pages.loadTemplate.systemInfo")}
      </h4>
      <Table responsive className="shadow-sm mt-2">
        <thead className="dashboard-font-Size">
          <tr>
            <th
              className="rounded-start p-3 ps-4 dashboard-font-Size"
              style={{
                backgroundColor: "#0D61BB",
                color: "white",
                width: "25%",
                textAlign: "center",
              }}
            >
              {t("pages.reports.tableHead.tier")}
            </th>

            <th
              className="p-3 dashboard-font-Size"
              style={{
                backgroundColor: "#0D61BB",
                color: "white",
                textAlign: "center",
                width: "25%",
                //margin:"auto"
              }}
            >
              {t("pages.reports.tableHead.Sid")}
            </th>

            <th
              className="p-3 dashboard-font-Size"
              style={{
                backgroundColor: "#0D61BB",
                color: "white",
                textAlign: "center",
                width: "25%",
              }}
            >
              {t("pages.reports.tableHead.memoryRequirement")}
            </th>

            <th
              className="action-button-column p-3 rounded-end dashboard-font-Size"
              style={{
                backgroundColor: "#0D61BB",
                color: "white",
                textAlign: "center",
                width: "25%",
              }}
            >
              {t("pages.reports.tableHead.action")}
            </th>
          </tr>
        </thead>

        <tbody className="dashboard-font-Size">
          {repoLoading ? (
            <tr>
              <td
                colSpan={4}
                style={{ textAlign: "center", verticalAlign: "middle" }}
              >
                <ButtonLoader /> {/* Your loader component */}
              </td>
            </tr>
          ) : systemInfo?.length > 0 ? (
            systemInfo?.map((item: ReportOverview, index: number) => (
              <tr key={item.id}>
                <td
                  className="report-name-column py-0 my-0"
                  style={{ textAlign: "center", verticalAlign: "middle" }}
                >
                  <CustomSelect
                    style={{ backgroundColor: "#F7FAFC" }}
                    controlId="tier"
                    formGroupClassName="mb-3"
                    options={optionsWithNull}
                    onChange={(event) =>
                      handleTierChange(
                        event.target.value,
                        index,
                        item.updated,
                        item.sid
                      )
                    }
                    value={item?.tierId === null ? "null" : item?.tierId}
                  />
                </td>

                <td style={{ textAlign: "center", verticalAlign: "middle" }}>
                  {item?.sid}
                </td>
                <td style={{ textAlign: "center", verticalAlign: "middle" }}>
                  {item?.memoryRequirement}
                </td>
                <td
                  className="action-button"
                  style={{ textAlign: "center", verticalAlign: "middle" }}
                >
                  <Button
                    title="Delete"
                    variant="outline-danger"
                    type="button"
                    size="sm"
                    onClick={() =>
                      openDeleteModal(item.sid, index, item.updated, item?.id)
                    }
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </Button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} style={{ textAlign: "center" }}>
                {t("pages.notFound.norecordfound")}
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      <DeleteModal
        title={t("pages.manualInput.form.tier")}
        showModal={showDeleteModal}
        closeModal={closeDeleteModal}
        handleDelete={handleDelete}
        loading={deleteLoading}
      />
    </div>
  );
};
export default SystemTable;
