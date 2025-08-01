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
import { DELETE_REPORT, UPDATE_REPORT_NAME } from "graphql/mutations";
import {
  GET_CONTAINER_DATA,
  GET_Container,
  REGIONS,
  GET_TIER,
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
  Spinner,
  Table,
} from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import {
  StorageHelper,
  StorageKeys,
  ToasterHelper,
  formatTimestamp,
} from "utils";
import Form from "react-bootstrap/Form";
import { FormGroup } from "react-bootstrap";
import AddTierModal from "components/modal/add-tier-modal";

type ReportOverview = {
  createdAt: string;
  id: string;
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
  tierId: number;
};
type Props = {
  itemsPerPage?: number;
  tier: any;
};
interface sysyteminfo {
  data?: any;
  tableLoading: boolean;
  systemInfoTiers: { id: number; tierName: string }[];
  setSystemInfoTiers: React.Dispatch<
    React.SetStateAction<{ id: number; tierName: string }[]>
  >;
  systemInfo?: any;
  setSystemInfo?: any;
  getTier?: any;
  setGetTier?: any;
}
const SystemInfoStep = ({
  tableLoading,
  data,
  systemInfoTiers,
  setSystemInfoTiers,
  systemInfo,
  setSystemInfo,
  getTier,
  setGetTier,
}: sysyteminfo) => {
  const t = useTranslate();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [sortColumn, setSortColumn] = useState<string>("createdAt");
  const [reportToDelete, setReportToDelete] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reportData, setReportData] = useState<ReportOverview[]>([]);
  const [editable, setEditable] = useState<boolean>(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  console.log("systemInfoTiers in system info--", systemInfoTiers);

  const [loadingSID, setLoadingSID] = useState(false);

  const [showAddTierModal, setShowAddTierModal] = useState(false);

  const handleShowModal = () => {
    setShowAddTierModal(true);
  };

  const handleCloseModal = async () => {
    setShowAddTierModal(false);
    await refetch();
  };

  const { data: tierData, refetch } = useQuery(GET_TIER, {
    fetchPolicy: "no-cache",
  });

  const [UpdateContainerNameMutation, { loading: updateLoading }] = useMutation(
    UPDATE_REPORT_NAME,
    {
      onCompleted: async (data) => {
        const updateContainerResponse = data?.UpdateContainerName;
        if (updateContainerResponse) {
          const { success, errors } = updateContainerResponse;
          if (success) {
            ToasterHelper.success("Report name updated successfully.");
          } else {
            console.error("UpdateContainerNameMutation failed:", errors);
          }
        } else {
          console.error(
            "Invalid response format from UpdateContainerNameMutation"
          );
        }
      },
      onError: async (error) => {
        console.error("UpdateContainerNameMutation error:", error);
      },
    }
  );

  const [deleteReportMutation, { loading: deleteLoading }] = useMutation(
    DELETE_REPORT,
    {
      onCompleted: async ({ deleteReportGroup: { success } }) => {
        ToasterHelper.success(
          t("pages.reports.pricingReport.message.reportdel")
        );
        closeDeleteModal();
        setReportData(reportData.filter((item) => item.id !== reportToDelete));
        setReportToDelete("");
      },
      onError: async (error) => {
        console.log(error);
      },
    }
  );

  const handleReportNameChange = (reportId: string, containerName: string) => {
    if (!containerName) {
      ToasterHelper.error(t("delete-modals.repoName"));
      return;
    }
    UpdateContainerNameMutation({
      variables: { input: { containerId: reportId, name: containerName } },
    });
  };
  const handleSort = useCallback(
    (column: string) => {
      if (sortColumn === column) {
        setSortOrder(sortOrder === "asc" ? "desc" : "asc");
      } else {
        setSortColumn(column);
        setSortOrder("asc");
      }
    },
    [sortColumn, sortOrder]
  );
  const filteredItems = useMemo(() => {
    return reportData?.filter((item: ReportOverview) => {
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
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);
  const totalItems = sortedItems?.length;
  const toggleEditState = (id: string) => {
    setEditingItemId(id);
    setReportData(
      reportData?.map((report: any, index: number) => {
        if (report.id !== id && report.isEdit) {
          Object.assign(report, { isEdit: false });
          return report;
        }
        if (report.id === id) {
          Object.assign(report, { isEdit: !report.isEdit });
          return report;
        }
        return report;
      })
    );
  };
  const closeDeleteModal = () => {
    setShowDeleteModal(false);
  };
  const openDeleteModal = (containerId: string) => {
    setReportToDelete(containerId);
    setShowDeleteModal(true);
  };
  const handleDelete = () => {};
  StorageHelper.remove(StorageKeys.ConfigurationDBInstanceType);
  StorageHelper.remove(StorageKeys.ConfigurationApplicationServerInstanceType);

  const [selectedTier, setSelectedTier] = useState<number | null>(null);

  // const handleAddRecord = () => {
  //   if (selectedTier !== null) {
  //     const selectedTierObject = tierData?.getTiers.find((tier: any) => tier.id === selectedTier);
  //     console.log("Selected Tier Object:", selectedTierObject);

  //     if (selectedTierObject) {
  //       const newTier = selectedTierObject.tierName;
  //       if (!records.includes(newTier)) {
  //         setRecords(prevRecords => [...prevRecords, newTier]);
  //         setSelectedTier(null);
  //       } else {
  //         ToasterHelper.error("This tier has already been added.");
  //         setSelectedTier(null);
  //       }
  //     } else {
  //       ToasterHelper.error("Selected tier not found.");
  //     }
  //   } else {
  //     ToasterHelper.error("Please select a tier.");
  //   }
  // };

  const handleAddRecord = () => {
    if (selectedTier !== null) {
      const selectedTierObject = tierData?.getTiers.find(
        (tier: any) => tier.id === selectedTier
      );
      console.log("Selected Tier Object:", selectedTierObject);

      if (selectedTierObject) {
        const newTier = {
          id: selectedTierObject.id,
          tierName: selectedTierObject.tierName,
        };
        if (!systemInfoTiers.some((record) => record.id === newTier.id)) {
          setSystemInfoTiers((prevRecords) => [...prevRecords, newTier]);
          setSelectedTier(null);
        } else {
          ToasterHelper.error("This tier has already been added.");
          setSelectedTier(null);
        }
      } else {
        ToasterHelper.error("Selected tier not found.");
      }
    } else {
      ToasterHelper.error("Please select a tier.");
    }
  };

  const handleDeleteRecord = (id: number) => {
    setSystemInfoTiers(systemInfoTiers.filter((record) => record.id !== id));
  };

  return (
    <div
      style={{
        backgroundColor: "#DEE2E6",
        minHeight: "100%",
        maxHeight: "650px",
      }}
      className="pt-2 px-3 rounded d-flex flex-column"
    >
      <p
        className="fw-semibold"
        style={{
          color: "#000",
          fontSize: "18px",
          paddingTop: "15px",
          fontWeight: "bold",
          lineHeight: "normal",
        }}
      >
        {t("pages.loadTemplate.systemInfo")}
      </p>
      <div className="p-10 flex-grow-1 overflow-auto">
        <div 
        style={{ maxHeight: "200px", overflowY: "auto" }}
        >
          <Table
            responsive
            style={{
              width: "100%",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr>
                <th
                  className="rounded-start p-2 ps-2 dashboard-font-Size"
                  style={{
                    backgroundColor: "#0D61BB",
                    color: "white",
                    textAlign: "center",
                    top: 0,
                  }}
                >
                  {t("pages.reports.tableHead.tier")}
                </th>
                <th
                  className="p-2 dashboard-font-Size"
                  style={{
                    backgroundColor: "#0D61BB",
                    color: "white",
                    textAlign: "center",
                  }}
                >
                  {t("pages.reports.tableHead.action")}
                </th>
              </tr>
            </thead>
            <tbody style={{maxHeight: "200px", overflowY: "auto" }}>
              {tableLoading ? (
                <tr>
                  <td
                    colSpan={2}
                    style={{ textAlign: "center", verticalAlign: "middle" }}
                  >
                    <ButtonLoader />
                  </td>
                </tr>
              ) : systemInfoTiers.length > 0 ? (
                systemInfoTiers.map((tier) => (
                  <tr key={tier.id}>
                    <td style={{ textAlign: "center" }}>{tier.tierName}</td>
                    <td style={{ textAlign: "center" }}>
                      <Button
                        variant="link"
                        onClick={() => handleDeleteRecord(tier.id)}
                        className="p-0"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={2} style={{ textAlign: "center" }}>
                    {t("pages.notFound.norecordfound")}
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>

        <DeleteModal
          title="Report"
          showModal={showDeleteModal}
          closeModal={closeDeleteModal}
          handleDelete={handleDelete}
          loading={deleteLoading}
        />
      </div>
      <div className="mt-3 mb-1">
        <Form>
          <div className="d-flex flex-row gap-2 ">
            <Form.Group className="flex-grow-1">
              <Form.Select
                value={selectedTier || ""}
                onChange={(e) => {
                  const value = parseInt(e.target.value, 10);
                  console.log("Selected value:", value);
                  setSelectedTier(value);
                }}
              >
                <option value="" disabled hidden>
                  Select Tier
                </option>
                {tierData?.getTiers?.map((tier: any) => (
                  <option key={tier.id} value={tier.id}>
                    {tier.tierName}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Button variant="primary" onClick={handleAddRecord}>
              Add
            </Button>
          </div>

          <Button
            variant="link"
            style={{
              color: "#0b5ed7",
              textDecoration: "underline",
              fontSize: "12px",
              fontWeight: "normal",
              float: "right",
              cursor: "pointer",
            }}
            onClick={handleShowModal}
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
                {/* {t("pages.manualInput.form.add")} */}
                Add custom Tier
                <span className="d-none d-lg-block d-md-block ms-2"></span>
              </>
            )}
          </Button>
        </Form>
      </div>

      {showAddTierModal && (
        <AddTierModal
          setGetTier={setGetTier}
          handleShowModal={handleShowModal}
          handleCloseModal={handleCloseModal}
        />
      )}
    </div>
  );
};
export default SystemInfoStep;
