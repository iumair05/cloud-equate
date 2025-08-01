import { useMutation, useQuery } from "@apollo/client";
import {
  faChevronDown,
  faChevronUp,
  faFileCsv,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { formatDiskLabel } from "./db-server-selection";
import { CloudVendor } from "entities/enums";
import { AzureInputModel } from "entities/models";
import { AwsInputModel } from "entities/models/quotation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Logo from "assets/images/logo200.png";
import { CustomButton, CustomInput, Loader } from "components/ui-elements";
import {
  DetailedUsageType,
  DetailedUsageTypeTextMapping,
  PaymentOptionAWS,
} from "entities/enums";
import { PaymentOptions } from "entities/enums/payment-options.enum";
import { InstanceModel } from "entities/models";
import { Dimension, QuotationModel } from "entities/models/quotation";
import { Region } from "entities/models/report";
import {
  CLONE_SIZING_REPORT,
  SHARE_REPORT_EMAIL,
  UPDATE_SIZING_REPORT_AMOUNT,
} from "graphql/mutations";
import {
  generateTerraformFiles,
  instancePricing,
  instanceTierPricings,
} from "graphql/queries";
import { Yup, useFormWithYup, useNavigation } from "hooks";
import { t } from "i18next";
import autoTable from "jspdf-autotable";
import jsPDF from "jspdf";
import moment from "moment";
import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import {
  Col,
  Form,
  Modal,
  OverlayTrigger,
  Row,
  Tooltip,
} from "react-bootstrap";
import Table from "react-bootstrap/Table";
import { APP_ROUTES } from "router/routes";
import { ToasterHelper } from "utils";
import PricingReportFilter from "./pricing-report-filter";
import TerraformIcon from "assets/images/cloud-download.png";
import { PuffLoader } from "react-spinners";

interface Item {
  dimensions: Dimension[];
  index: number;
  tier?: string;
  sid?: string;
  region?: string;
  instanceCode?: string;
  instance: string;
  type: DetailedUsageType;
  cpu?: string;
  memoryRequirement?: string;
  // storage?: StorageItem[];
  os?: string;
}

interface StorageItem {
  minLimit?: number;
  maxLimit?: number;
  amount?: number;
}

type Group = Item[];

interface GroupedInstances {
  [key: string]: Group;
}
type PropTypes = {
  sid: string | undefined;
  payload?: any;
  payloads?: any;
  input?: any;
  primaryRegion?: Region | null;
  backupRegion?: Region | null;
  primaryDBServerInstance?: InstanceModel | null;
  backupDBServerInstance?: InstanceModel | null;
  primaryAppServerInstance?: InstanceModel | null;
  backupAppServerInstance?: InstanceModel | null;
  handleClose?: () => void;
  step?: number;
  show?: boolean;
  sidName?: string | null;
  setShowReport: Dispatch<SetStateAction<boolean>>;
  setBackDialog: Dispatch<SetStateAction<boolean>>;
  backdialog: boolean;
  handleReportMethod: () => void;
  handlePriceFiltration: () => void;
  setActiveStep: React.Dispatch<React.SetStateAction<any>>;
  activeStep: any;
  cloudVendor: CloudVendor | null;
  serverInstance: AwsInputModel;
  serverInstanceAzure: AzureInputModel;
  setFetchedRecommendations: React.Dispatch<React.SetStateAction<any>>;
  serverInstanceGcp: any;
  commitmentUsage: any;
  setcommitmentUsage: React.Dispatch<React.SetStateAction<any>>;
  purchaseOptions: any;
  setPurchaseOption: React.Dispatch<React.SetStateAction<any>>;
  paymentOption: any;
  setPaymentOption: React.Dispatch<React.SetStateAction<any>>;
  reservationTerm: any;
  setReservationTerm: React.Dispatch<React.SetStateAction<any>>;
  gcppaymentOption: any;
  setGCPPaymentOption: React.Dispatch<React.SetStateAction<any>>;
  azurepurchaseOption: any;
  setAzurePurchaseOption: React.Dispatch<React.SetStateAction<any>>;
  azureTier: any;
  setAzureTier: React.Dispatch<React.SetStateAction<any>>;
  azurePayementOption: any;
  setAzurePayementOption: React.Dispatch<React.SetStateAction<any>>;
  loadingFilter: any;
  setLoadingFilter: Dispatch<SetStateAction<boolean>>;
  handlePreviousStep: React.Dispatch<React.SetStateAction<any>>;
};

type FormData = {
  reportName?: string;
  email: string;
};

const PaymentOptionMapping = {
  [PaymentOptions.NO_UPFRONT]: "No Upfront",
  [PaymentOptions.PARTIAL_UPFRONT]: "Partial Upfront",
  [PaymentOptions.ALL_UPFRONT]: "All Upfront",
  [PaymentOptions.MONTHLY]: "per month",
};

export const enum Unit {
  HOURS = "Hrs",
  QUANTITY = "Quantity",
}

const noPriceFound = "-";

// FUNCTION TO FORMAT AMOUNT
export function formatAmount(price?: number) {
  return (
    price?.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }) || "N/A"
  );
}

const QuotationDisplay = ({
  payload,
  setFetchedRecommendations,
  loadingFilter,
  handlePreviousStep,
  setLoadingFilter,
  payloads,
  handlePriceFiltration,
  setActiveStep,
  activeStep,
  input,
  primaryRegion,
  backupRegion,
  primaryDBServerInstance,
  backupDBServerInstance,
  primaryAppServerInstance,
  handleReportMethod,
  backupAppServerInstance,
  handleClose,
  sid,
  show,
  sidName,
  setShowReport,
  backdialog,
  setBackDialog,
  cloudVendor,
  serverInstanceAzure,
  commitmentUsage,
  setcommitmentUsage,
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

  serverInstanceGcp,
}: // setServerInstanceGcp,
PropTypes) => {
  const goto = useNavigation();
  const [expandedRows, setExpandedRows] = useState<number[]>([]);
  const [reportName, setReportName] = useState<any>(sidName);
  const [reportPdfEmail, setReportPdfEmail] = useState<string | null>(null);
  const [allownavidate, setallownavigate] = useState(false);
  const [isTerraformDownloading, setIsTerraformDownloading] = useState(false);
  const [showReportNameModal, setShowReportNameModal] =
    useState<boolean>(false);
  const [showReportLoading, setShowReportLoading] = useState<boolean>(false);

  const [showSharePdfModal, setShowSharePdfModal] = useState<boolean>(false);
  const [renderTableHTML, setRenderTableHTML] = useState<Element[]>([]);
  const [grandTotalHours, setGrandTotalHours] = useState(0);
  const [grandTotalQuantity, setGrandTotalQuantity] = useState(0);
  const [grandTotalStorage, setGrandTotalStorage] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [paymentPlanString, setpaymentPlanString] = useState("");

  const [pdfBase64, setPdfBase64] = useState<{
    base64: string | null;
    filename: string | null;
  }>({
    base64: null,
    filename: null,
  });

  const toggleRow = (index: number) => {
    if (expandedRows.includes(index)) {
      setExpandedRows(expandedRows.filter((row) => row !== index));
    } else {
      setExpandedRows([...expandedRows, index]);
    }
  };
  useEffect(() => {
    window.scrollTo(0, 0);
    setFetchedRecommendations([]);
  }, []);
  const { data: regionData, refetch: refetchTier } = useQuery(
    instanceTierPricings,
    {
      variables: { input },
    }
  );
  const [getTerraformFiles, { data: terraformFilesDownloadUrl }] = useMutation(
    generateTerraformFiles
  );
  useEffect(() => {
    refetchTier();
  }, []);
  const paymentOptionsData =
    regionData?.instanceTierPricings?.awsConfiguration?.paymentOption ||
    regionData?.instanceTierPricings?.azureConfiguration?.paymentOption ||
    regionData?.instanceTierPricings?.gcpConfiguration?.paymentOption;

  const purchaseOption =
    PaymentOptionMapping[paymentOptionsData as PaymentOptionAWS];

  const determineQuanityHours = (dimensions: Dimension[]) => {
    const quantity =
      dimensions.find((d) => d.unit === Unit.QUANTITY)?.amount || 0;
    const hours = dimensions.find((d) => d.unit === Unit.HOURS)?.amount || 0;
    return { quantity: Number(quantity), hours: Number(hours) };
  };

  // FUNCTION TO RENDER PRICE
  const priceDisplay = (amount: number, unit: Unit) => {
    if (amount <= 0) {
      return noPriceFound;
    }
    return `${formatAmount(amount)} ${
      unit === Unit.QUANTITY ? `USD ${purchaseOption}` : "USD per hour"
    }`;
  };
  const groupedInstances = regionData?.instanceTierPricings?.prices?.reduce(
    (
      grouped: {
        [x: string]: {
          index: number;
          region: string | undefined;
          instanceCode: string | undefined;
          instance: string;
          regionId: number;
          type: DetailedUsageType;
          dimensions: Dimension[];
          storageCode: string;
          storageType: string;
          storageSpace: number;
        }[];
      },
      instance: QuotationModel,
      index: number
    ) => {
      const key = `${instance.type}-${instance.sid}-${instance.instance}`;
      if (!grouped[key]) {
        grouped[key] = [];
      }

      const region =
        instance.regionId === primaryRegion?.id
          ? primaryRegion.code
          : backupRegion?.code;

      let instanceCode = null;
      switch (instance.type) {
        case DetailedUsageType.HANA_PRIMARY:
        case DetailedUsageType.HANA_SECONDARY:
          instanceCode = primaryDBServerInstance?.code;
          break;
        case DetailedUsageType.HANA_DR_PRIMARY:
        case DetailedUsageType.HANA_DR_SECONDARY:
          instanceCode = backupDBServerInstance?.code;
          break;
        case DetailedUsageType.APP_SERVER_PRIMARY:
        case DetailedUsageType.APP_SERVER_SECONDARY:
          instanceCode = primaryAppServerInstance?.code;
          break;
        case DetailedUsageType.APP_SERVER_DR_PRIMARY:
        case DetailedUsageType.APP_SERVER_DR_SECONDARY:
          instanceCode = backupAppServerInstance?.code;
          break;
        case DetailedUsageType.OTHER_INFRASTRUCTURE:
          instanceCode = primaryAppServerInstance?.code;
          break;
      }

      // Assuming `instance` already has these properties, or compute them here
      const storageCode = instance.storageCode;
      const storageType = instance.storageType;
      const storageSpace = instance.storageSpace;

      // Push the new object with the added properties
      grouped[key].push({
        ...instance,
        index,
        region,
        instanceCode,
        storageCode,
        storageType,
        storageSpace,
      });
      return grouped;
    },
    {}
  );

  // })

  // VARIABLES FOR GRAND TOTAL

  const handleDownloadPDF = () => {
    const doc = new jsPDF("landscape");
    const tableData: any[][] = [];
    const totalPages = []; // Array to store total page numbers

    // const getStorageInfo = (storageArray: any[]) => {
    //   return storageArray
    //     .map((storageItem: any) => {
    //       return `${storageItem.minLimit ? storageItem.minLimit : 0}-${
    //         storageItem.maxLimit
    //       } ${formatAmount(Number(storageItem.amount?.toFixed(2)))}`;
    //     })
    //     .join("\n");
    // };
    {
      groupedInstances &&
        Object.entries(groupedInstances).map(([type, group]: any) => {
          const row = group[0];
          let totalHours = 0;
          let totalQuantity = 0;

          const hasDuplicates = group.length > 1;

          group.forEach((item: { dimensions: any }) => {
            const { dimensions } = item;
            const { quantity, hours } = determineQuanityHours(dimensions);

            if (hasDuplicates) {
              totalHours += Number(hours);
              totalQuantity += Number(quantity);
            }
          });

          const { quantity, hours } = determineQuanityHours(row.dimensions);

          let rowData = [
            row.tier,
            row.sid,
            DetailedUsageTypeTextMapping[row.type as DetailedUsageType],
            row.region,
            `${row.instanceCode ? row.instanceCode : row.instance} ${
              group.length > 1 ? `(${group.length}x)` : ""
            }`,
            row.cpu,
            row.memoryRequirement,
            // getStorageInfo(row.storage),
            row.os,
            priceDisplay(hasDuplicates ? totalHours : hours, Unit.HOURS),
            priceDisplay(
              hasDuplicates ? totalQuantity : quantity,
              Unit.QUANTITY
            ),
          ];
          if (group.length > 1) {
            rowData[0] = {
              content: rowData[0],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
            rowData[1] = {
              content: rowData[1],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
            rowData[2] = {
              content: rowData[2],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
            rowData[3] = {
              content: rowData[3],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
            rowData[4] = {
              content: rowData[4],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
            rowData[5] = {
              content: rowData[5],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
            rowData[6] = {
              content: rowData[6],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
            rowData[7] = {
              content: rowData[7],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
            rowData[8] = {
              content: rowData[8],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
            rowData[9] = {
              content: rowData[9],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
            rowData[10] = {
              content: rowData[10],
              styles: {
                fontStyle: "bold", // Set the desired font style for the rows matching the condition
                textColor: "#000000", // Set the desired text color for the rows matching the condition
              },
            };
          }
          tableData.push(rowData);

          group.forEach((item: any) => {
            const { quantity, hours } = determineQuanityHours(item.dimensions);
            if (group.length > 1) {
              const expandedRowData = [
                row.tier,
                row.sid,
                DetailedUsageTypeTextMapping[item.type as DetailedUsageType],
                row.region,
                row.instanceCode ? row.instanceCode : row.instance,
                row.cpu,
                row.memoryRequirement,
                // getStorageInfo(row.storage),
                row.os,
                priceDisplay(hours, Unit.HOURS),
                priceDisplay(quantity, Unit.QUANTITY),
                "",
              ];
              tableData.push(expandedRowData);
            }
          });
        });
    }
    const drawHeader = () => {
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("Cloud Equate", doc.internal.pageSize.getWidth() / 2, 20, {
        align: "center",
      });
      // doc.text("Cloud Equate", doc.internal.pageSize.getWidth() / 2, 20, { align: 'center' });
    };

    // Header needs space, so start the table below the header
    const headerHeight = 30; // Height of the header
    const startY = headerHeight + 10;
    // drawHeader();
    // const reportName = `Report Name: ${sidName}`;
    const reportName =
      sidName === null
        ? "Report Name: Manually Entered"
        : `Report Name: ${sidName}`;
    const reportNameFontSize = 20;

    // Calculate the width of the downloaded date
    const downloadedDate = moment()
      .locale("ja")
      .format("DD/MM/YYYY hh:mm:ss A");
    const downloadedDateFontSize = 12;
    const downloadedDateWidth =
      (doc.getStringUnitWidth(downloadedDate) * downloadedDateFontSize) /
      doc.internal.scaleFactor;

    // Set the font sizes for report name and downloaded date
    doc.setFontSize(reportNameFontSize);
    doc.setFontSize(downloadedDateFontSize);
    // Set the font sizes for report name and downloaded date

    // Set the font sizes and styles for report name and downloaded date
    doc.setFontSize(reportNameFontSize);
    doc.setFont("helvetica", "bold"); // Set the font to bold for report name
    doc.setFontSize(downloadedDateFontSize);
    doc.setFont("helvetica", "normal"); // Set the font to bold for downloaded date

    // Set the position of the report name
    const reportNameX = 14;
    const reportNameY = 10;
    const downloadedDateX =
      doc.internal.pageSize.getWidth() - downloadedDateWidth - 14;
    const downloadedDateY = 10;

    // Add the report name and downloaded date to the PDF
    doc.text(reportName, reportNameX, reportNameY);
    doc.text(downloadedDate, downloadedDateX, downloadedDateY);

    const footer = (data: any) => {
      doc.setFontSize(10);
      doc.setTextColor(128, 128, 128);
      const footerHeight = 20;
      const footerY = doc.internal.pageSize.getHeight() - footerHeight;

      // Add the logo image to the footer
      const logoWidth = 10; // Set the desired width of the logo
      const logoHeight = 10; // Set the desired height of the logo
      const logoX = 14; // Set the X position of the logo
      doc.addImage(
        Logo,
        "PNG",
        logoX,
        footerY + (footerHeight - logoHeight) / 2,
        logoWidth,
        logoHeight
      );

      // Add the page number to the footer
      // const pageCount = totalPages.length || 1;
      const pageNumberString = `${data.pageNumber}`;
      const currentFontSize = doc.getFontSize();
      const pageNumberWidth =
        (doc.getStringUnitWidth(pageNumberString) * currentFontSize) /
        doc.internal.scaleFactor;

      // Calculate the X position for the page count
      const pageNumberX =
        doc.internal.pageSize.getWidth() - 12 - pageNumberWidth;

      // Add the page number to the footer
      doc.text(pageNumberString, pageNumberX, footerY + footerHeight / 2, {
        align: "right",
        baseline: "middle",
      });
      totalPages.push(1);
    };

    // Set the Y position for the additional details row
    const additionalDetailsRowY = reportNameY + 10;
    // Set the X position for the additional details row
    const additionalDetailsRowX = 14;
    // Set the width of the additional details row
    const additionalDetailsRowWidth = doc.internal.pageSize.getWidth() - 20;
    // Set the font size for the additional details row
    doc.setFontSize(10);
    //  doc.text(additionalDetailsRow.join('    '), additionalDetailsRowX, additionalDetailsRowY, { maxWidth: additionalDetailsRowWidth });

    // Add the header row to the tableData array
    const headerRow = [
      // { content: t("pages.reports.quotation.tier"), styles: { fillColor: [13, 97, 187], textColor: [255, 255, 255] } },
      t("pages.reports.quotation.tier"),
      t("pages.reports.quotation.sid"),
      t("pages.reports.quotation.purpose"),
      t("pages.reports.quotation.region"),
      t("pages.reports.quotation.instance"),
      // t('pages.reports.quotation.quantity'),
      t("pages.reports.quotation.cpu"),
      t("pages.reports.quotation.memory"),
      // t("pages.reports.quotation.storage"),
      t("pages.reports.quotation.os"),
      t("pages.reports.quotation.hours"),
      t("pages.reports.quotation.quantity"),
      "",
    ];
    // const totalRowstorage1 = [
    //   "",
    //   "",
    //   "",
    //   "",
    //   "",
    //   "",
    //   "",
    //   "",
    //   "",
    //   {
    //     content: t("Qutation.Storage"),
    //     styles: {
    //       fontStyle: "bold", // Set the desired font style for the total row
    //       textColor: "#000000", // Set the desired text color for the total row
    //     },
    //   },
    //   {
    //     content: `${formatAmount(totalStorage)}`,
    //     styles: {
    //       fontStyle: "bold", // Set the desired font style for the total row
    //       textColor: "#000000", // Set the desired text color for the total row
    //     },
    //   },

    //   // {
    //   //   content: `${priceDisplay(grandTotalHours, Unit.HOURS)}`,
    //   //   styles: {
    //   //     fontStyle: "bold", // Set the desired font style for the total row
    //   //     textColor: "#000000", // Set the desired text color for the total row
    //   //   },
    //   // },

    //   // {
    //   //   content: `${priceDisplay(grandTotalQuantity, Unit.QUANTITY)}`,
    //   //   styles: {
    //   //     fontStyle: "bold", // Set the desired font style for the total row
    //   //     textColor: "#000000", // Set the desired text color for the total row
    //   //   },
    //   // },
    // ];
    // tableData.push(totalRowstorage1);
    // // Add the total row to the tableData array
    const totalRowstorage = [
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      {
        content: t("Qutation.Hours"),
        styles: {
          fontStyle: "bold", // Set the desired font style for the total row
          textColor: "#000000", // Set the desired text color for the total row
        },
      },

      {
        content: `${priceDisplay(grandTotalHours, Unit.HOURS)}`,
        styles: {
          fontStyle: "bold", // Set the desired font style for the total row
          textColor: "#000000", // Set the desired text color for the total row
        },
      },

      // {
      //   content: `${priceDisplay(grandTotalQuantity, Unit.QUANTITY)}`,
      //   styles: {
      //     fontStyle: "bold", // Set the desired font style for the total row
      //     textColor: "#000000", // Set the desired text color for the total row
      //   },
      // },
    ];

    tableData.push(totalRowstorage);
    const totalRowQuantity = [
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      {
        content: t("Qutation.Quantity"),
        styles: {
          fontStyle: "bold", // Set the desired font style for the total row
          textColor: "#000000", // Set the desired text color for the total row
        },
      },

      // {
      //   content: `${priceDisplay(grandTotalHours, Unit.HOURS)}`,
      //   styles: {
      //     fontStyle: "bold", // Set the desired font style for the total row
      //     textColor: "#000000", // Set the desired text color for the total row
      //   },
      // },

      {
        content: `${priceDisplay(grandTotalQuantity, Unit.QUANTITY)}`,
        styles: {
          fontStyle: "bold", // Set the desired font style for the total row
          textColor: "#000000", // Set the desired text color for the total row
        },
      },
    ];
    tableData.push(totalRowQuantity);
    const totalRow1 = [
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",

      {
        content: t("Qutation.TotalCost"),
        styles: {
          fontStyle: "bold", // Set the desired font style for the total row
          textColor: "#000000", // Set the desired text color for the total row
        },
      },
      {
        content: `${formatAmount(totalCost)}`,
        styles: {
          fontStyle: "bold", // Set the desired font style for the total row
          textColor: "#000000", // Set the desired text color for the total row
        },
      },
    ];

    tableData.push(totalRow1);
    drawHeader();
    autoTable(doc, {
      head: [headerRow],
      body: tableData,
      startY: additionalDetailsRowY + 4,
      // didDrawPage: footer,
      didDrawPage: (data) => {
        //  drawHeader(); // Draw the header
        footer(data); // Continue drawing the footer as before
      },
    });

    // Generate the PDF as base64
    const pdfBase64 = doc.output("datauristring");

    if (showSharePdfModal) {
      const indexOfComma = pdfBase64.indexOf(",");
      const base64WithoutPrefix = pdfBase64.slice(indexOfComma + 1);

      // Define the filename for the PDF
      const filename = `Report-${sidName} ${moment()
        .locale("ja")
        .format("DD-MM-YYYY HH-mm")}.pdf`;

      setPdfBase64({
        base64: base64WithoutPrefix,
        filename: filename,
      });
      return true; // Replace 'setPdfBase64State' with your actual state update function
    } else {
      doc.save(
        `Report-${sidName} ${moment().locale("ja").format("DD-MM-YYYY HH-mm")}`
      );
    }
  };

  const handleDownloadCSV = () => {
    let csvContent = "";

    const addRowToCSV = (rowData: any[]) => {
      const row = rowData.map((value: any) => `"${value}"`).join(",");
      csvContent += row + "\r\n";
    };
    const reportName = "Report Name";
    // const reportNameValue = sidName;
    const reportNameValue =
      sidName === null ? " Manually Entered" : ` ${sidName}`;
    addRowToCSV([reportName, reportNameValue]);

    // Add a blank line to separate the additional details row from the table data
    csvContent += "\r\n";

    // Add the header row to the CSV content
    const headerRow = [
      t("pages.reports.quotation.tier"),
      t("pages.reports.quotation.sid"),
      t("pages.reports.quotation.purpose"),
      t("pages.reports.quotation.region"),
      t("pages.reports.quotation.instance"),
      // t("pages.reports.quotation.quantity"),
      t("pages.reports.quotation.cpu"),
      t("pages.reports.quotation.memory"),
      // t("pages.reports.quotation.storage"),
      t("pages.reports.quotation.os"),
      t("pages.reports.quotation.hours"),
      t("pages.reports.quotation.quantity"),
      "",
    ];
    addRowToCSV(headerRow);
    // const getStorageInfo = (storageArray: any[]) => {
    //   return storageArray
    //     .map((storageItem: any) => {
    //       return `${storageItem.minLimit ? storageItem.minLimit : 0}-${
    //         storageItem.maxLimit
    //       } ${formatAmount(Number(storageItem.amount?.toFixed(2)))}`;
    //     })
    //     .join("\n");
    // };
    groupedInstances &&
      Object.entries(groupedInstances).forEach(([type, group]: any) => {
        const row = group[0];
        // VARIABLES FOR DUPLICATE RECORD ROW TOTALS
        let totalHours = 0;
        let totalQuantity = 0;

        const hasDuplicates = group.length > 1;

        // LOOP TO GRAND SUM OF THE ROWS AMOUNT
        group.forEach((item: { dimensions: any }) => {
          const { dimensions } = item;
          const { quantity, hours } = determineQuanityHours(dimensions);

          if (hasDuplicates) {
            totalHours += Number(hours);
            totalQuantity += Number(quantity);
          }
        });

        const { quantity, hours } = determineQuanityHours(row.dimensions);

        const rowData = [
          row.tier,
          row.sid,
          DetailedUsageTypeTextMapping[row.type as DetailedUsageType],
          row.region,
          `${row.instanceCode ? row.instanceCode : row.instance} ${
            group.length > 1 ? `(${group.length}x)` : ""
          }`,

          row.cpu,
          row.memoryRequirement,

          // getStorageInfo(row.storage),
          row.os,
          priceDisplay(hasDuplicates ? totalHours : hours, Unit.HOURS),
          priceDisplay(hasDuplicates ? totalQuantity : quantity, Unit.QUANTITY),
        ];
        addRowToCSV(rowData);

        group.forEach(
          (item: { dimensions: Dimension[]; type: DetailedUsageType }) => {
            const { quantity, hours } = determineQuanityHours(item.dimensions);
            if (group.length > 1) {
              const expandedRowData = [
                row.tier,
                row.sid,
                DetailedUsageTypeTextMapping[item.type as DetailedUsageType],
                row.region,
                row.instanceCode ? row.instanceCode : row.instance,
                row.cpu,
                row.memoryRequirement,

                // getStorageInfo(row.storage),
                row.os,
                priceDisplay(hours, Unit.HOURS),
                priceDisplay(quantity, Unit.QUANTITY),
                "",
              ];
              addRowToCSV(expandedRowData);
            }
          }
        );
      });

    // Add the total row to the CSV content
    const totalRow = [
      "",
      "",
      "",
      "",
      "",
      "",
      t("pages.reports.quotation.total"),
      formatAmount(grandTotalStorage),
      "",
      priceDisplay(grandTotalHours, Unit.HOURS),
      priceDisplay(grandTotalQuantity, Unit.QUANTITY),

      "",
    ];
    addRowToCSV(totalRow);
    const totalRowcost = [
      "",
      "",
      "",
      "",
      "",
      "",

      "Total Cost",
      "",
      "",
      "",
      formatAmount(totalCost),

      "",
    ];
    addRowToCSV(totalRowcost);

    const encodedCSVContent = encodeURIComponent(csvContent);

    // Download the CSV file
    const link = document.createElement("a");
    link.setAttribute(
      "href",
      `data:text/csv;charset=utf-8,${encodedCSVContent}`
    );
    link.setAttribute(
      "download",
      `Report-${sidName} ${moment()
        .locale("ja")
        .format("DD-MM-YYYY HH-mm")}.csv`
    );
    document.body.appendChild(link);
    link.click();
  };

  const [addSizingReport, { loading }] = useMutation(
    UPDATE_SIZING_REPORT_AMOUNT,
    {
      onCompleted: async () => {
        ToasterHelper.success(
          t("pages.reports.pricingReport.message.reportsave")
        );
        setShowReportNameModal(false);
        setallownavigate(true);
        // if (allownavidate === true) {
        goto(APP_ROUTES.DASHBOARD);
        setallownavigate(false);
        // }
        reset();
      },
      onError: async (error) => {
        console.log(error);
      },
    }
  );

  const [addSizingReportClone, { loading: cloneReportLoading }] = useMutation(
    CLONE_SIZING_REPORT,
    {
      onCompleted: async (data) => {
        ToasterHelper.success("Report cloned successfully.");
        setShowReportNameModal(false);
        const clonedReportId = data.updateContainerName.containerId;
        const saveReportInput = {
          containerId: clonedReportId,
          amount: totalCost,
        };
        setallownavigate(true);
        addSizingReport({
          variables: {
            input: saveReportInput,
          },
        });

        reset();
      },
      onError: async (error) => {
        console.log(error);
      },
    }
  );

  const [shareSizingReport, { loading: shareReportLoading }] = useMutation(
    SHARE_REPORT_EMAIL,
    {
      onCompleted: async () => {
        ToasterHelper.success(
          t("pages.reports.pricingReport.message.reportshare")
        );
        setShowReportLoading(true);
        setShowSharePdfModal(false);
      },
      onError: async (error) => {
        setError("email", {
          type: "manual",
          message: "Enter a valid email address.",
        });
        console.log(error);
      },
    }
  );

  const handleSaveAmount = () => {
    const saveReportInput = {
      containerId: sid,
      amount: totalCost,
      //  grandTotalQuantity !== 0 ? grandTotalQuantity : grandTotalHours,
    };
    addSizingReport({
      variables: {
        input: saveReportInput,
        // containerId: sid,
        // amount: grandTotalQuantity !== 0 ? grandTotalQuantity : grandTotalHours,
      },
    });
  };
  function removeTypename(obj: any) {
    if (obj !== null && typeof obj === "object") {
      if ("__typename" in obj) {
        delete obj["__typename"];
      }
      for (let key in obj) {
        if (obj.hasOwnProperty(key)) {
          obj[key] = removeTypename(obj[key]);
        }
      }
    }

    return obj;
  }
  const schema = Yup.object().shape({
    reportName: Yup.string().required(
      `${t("pages.reports.quotation.reportNameRequired")}`
    ),

    email: Yup.string()
      .email("Invalid email format")
      .required("Email is required"),
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useFormWithYup<FormData>({
    validationSchema: schema,
    onSubmit: async (data: FormData) => {},
  });

  const handleSaveAsReportModal = () => {
    if (sidName === null) {
      setReportName("Manually Entered");
    } else {
      setReportName(sidName);
    }

    setShowReportNameModal(true);
  };

  const handleCloseReportName = () => {
    reset();
    setReportName(null);
    setReportPdfEmail("");
    setShowReportNameModal(false);
    setShowSharePdfModal(false);
    reset();
  };

  const handleReportName = (e: any) => {
    setReportName(e.target.value);
  };

  const handleReportPdf = (e: any) => {
    setReportPdfEmail(e.target.value);
  };

  const handleSharePdf = (e: any) => {
    setShowSharePdfModal(true);
  };

  const handleDownloadTerraformFiles = async () => {
    setIsTerraformDownloading(true);
    const mappedInstances = Object.entries(groupedInstances).map(
      ([_, val]: any) => {
        return {
          type: val[0].instance,
          os: val[0].os,
          purpose:
            DetailedUsageTypeTextMapping[val[0].type as DetailedUsageType],
        };
      }
    );
    const input = {
      instances: mappedInstances,
      regions: {
        mainRegion: primaryRegion?.code,
        drRegion: backupRegion?.code,
      },
    };
    await getTerraformFiles({ variables: { input } });
    setIsTerraformDownloading(false);
  };

  useEffect(() => {
    if (terraformFilesDownloadUrl) {
      window.open(
        terraformFilesDownloadUrl.generateTerraformFiles.url,
        "_blank"
      );
    }
  }, [terraformFilesDownloadUrl]);

  const handleAddSizingReportClone = (e: any) => {
    if (
      reportName &&
      sidName !== reportName &&
      reportName !== "Manually Entered"
    ) {
      setReportName(reportName);
      addSizingReportClone({
        variables: {
          input: {
            containerId: sid,
            name: reportName,
          },
        },
      });
    } else if (reportName) {
      setReportName(sidName);
      handleSaveAmount();
    }
  };

  const handleAddSizingReportPdf = (e: any) => {
    if (reportPdfEmail) {
      shareSizingReport({
        variables: {
          input: {
            email: reportPdfEmail,
            file: pdfBase64.base64,
            fileName: pdfBase64.filename,
          },
        },
      });
    }
    reset();
  };

  const onSubmit = showReportNameModal
    ? handleAddSizingReportClone
    : handleAddSizingReportPdf;

  useEffect(() => {
    if (showSharePdfModal) handleDownloadPDF();
  }, [showSharePdfModal]);

  const shouldShowColumn = (instances: GroupedInstances) => {
    let showHours = false;
    let showQuantity = false;

    Object.entries(instances).forEach(([type, group]) => {
      //@ts-ignore
      group.forEach((item: any) => {
        const { dimensions } = item;
        const { quantity, hours } = determineQuanityHours(dimensions);
        if (hours > 0) {
          showHours = true;
        }
        if (quantity > 0) {
          showQuantity = true;
        }
      });
    });

    return { showHours, showQuantity };
  };

  const { showHours, showQuantity } = groupedInstances
    ? shouldShowColumn(groupedInstances)
    : { showHours: false, showQuantity: false };

  const setTableHTML = (groupedInstances: any) => {
    let tempGrandTotalStorage = 0;
    let tempGrandTotalHours = 0;
    let tempGrandTotalQuantity = 0;
    let tempTotalCost = 0;
    let storageTermString = "";

    let tempHTML =
      groupedInstances &&
      Object?.entries(groupedInstances)?.map(([type, group]: any) => {
        const row = group[0];
        const firstRowIndex = row.index;
        const expanded = expandedRows.includes(firstRowIndex);

        let totalHours = 0;
        let totalQuantity = 0;
        const hasDuplicates = group.length > 1;
        // LOOP TO GRAND SUM OF THE ROWS AMOUNT
        group.forEach(
          (item: {
            dimensions: any;
            cpu: any;
            memoryRequirement: any;
            storage: any;
          }) => {
            const { dimensions, storage } = item;
            const { quantity, hours } = determineQuanityHours(dimensions);

            const storageAmount = storage?.[0]?.amount ?? 0;

            tempGrandTotalHours += hours;
            tempGrandTotalQuantity += quantity;
            const HOURS_IN_A_YEAR = 8760;
            const HOURS_IN_A_MONTH = 730;
            const MONTHS_IN_1_YEAR = 12;
            const MONTHS_IN_3_YEAR = MONTHS_IN_1_YEAR * 3;

            if (hours && quantity) {
              const hoursToYears = hours * reservationTerm * HOURS_IN_A_YEAR;
              tempTotalCost += hoursToYears + quantity;
            } else {
              tempTotalCost += hours + quantity;
            }
            let storageAmountToYears;

            if (cloudVendor == "AWS") {
              if (
                regionData.instanceTierPricings.awsConfiguration
                  .purchaseOption == "ON_DEMAND"
              ) {
                const storageAmountToHours = storageAmount / HOURS_IN_A_MONTH;
                tempGrandTotalStorage += storageAmountToHours;
                storageTermString = "Hour";
                tempTotalCost += storageAmountToHours;
              } else {
                if (reservationTerm == 1) {
                  storageAmountToYears = storageAmount * MONTHS_IN_1_YEAR;
                  tempGrandTotalStorage += storageAmountToYears;
                  storageTermString = "year";
                  tempTotalCost += storageAmountToYears;
                } else if (reservationTerm == 3) {
                  storageAmountToYears = storageAmount * MONTHS_IN_3_YEAR;
                  tempGrandTotalStorage += storageAmountToYears;
                  storageTermString = "3 years";
                  tempTotalCost += storageAmountToYears;
                }
              }
            } else if (cloudVendor == "AZURE") {
              if (
                regionData.instanceTierPricings.azureConfiguration
                  .purchaseOption == "PAY_AS_YOU_GO"
              ) {
                const storageAmountToHours = storageAmount / HOURS_IN_A_MONTH;
                tempGrandTotalStorage += storageAmountToHours;
                storageTermString = "Hour";

                tempTotalCost += storageAmountToHours;
              } else if (
                regionData.instanceTierPricings.azureConfiguration
                  .purchaseOption == "ONE_YEAR_RESERVED"
              ) {
                if (
                  regionData.instanceTierPricings.azureConfiguration
                    .paymentOption == "ALL_UPFRONT"
                ) {
                  const storageAmountToYears = storageAmount * MONTHS_IN_1_YEAR;
                  tempGrandTotalStorage += storageAmountToYears;
                  storageTermString = "Year";

                  tempTotalCost += storageAmountToYears;
                } else {
                  tempGrandTotalStorage += storageAmount;
                  storageTermString = "Month";

                  tempTotalCost += storageAmount;
                }
              } else if (
                regionData.instanceTierPricings.azureConfiguration
                  .purchaseOption == "THREE_YEAR_RESERVED"
              ) {
                if (
                  regionData.instanceTierPricings.azureConfiguration
                    .paymentOption == "ALL_UPFRONT"
                ) {
                  const storageAmountToYears = storageAmount * MONTHS_IN_3_YEAR;
                  tempGrandTotalStorage += storageAmountToYears;
                  storageTermString = "3 years";

                  tempTotalCost += storageAmountToYears;
                } else {
                  tempGrandTotalStorage += storageAmount;
                  storageTermString = "Month";

                  tempTotalCost += storageAmount;
                }
              }
            } else {
              ////////////////LOGIC FOR DIFFERENT GCP PURCHASE OPTIONS, RIGHT NOW ONLY EXISTS ON DEMAND
              const storageAmountToHours = storageAmount / HOURS_IN_A_MONTH;
              tempGrandTotalStorage += storageAmountToHours;
              storageTermString = "Hour";
              tempTotalCost += storageAmountToHours;
            }
            if (hasDuplicates) {
              totalHours += Number(hours);
              totalQuantity += Number(quantity);
            }
          }
        );
        setpaymentPlanString(storageTermString);

        const { quantity, hours } = determineQuanityHours(row.dimensions);

        return (
          <React.Fragment key={type}>
            <tr
              onClick={
                hasDuplicates ? () => toggleRow(firstRowIndex) : undefined
              }
            >
              <td></td>
              <td
                style={{
                  textAlign: "center",
                }}
              >
                {row.tier ? row.tier : "-"}
              </td>
              <td
                style={{
                  textAlign: "center",
                }}
              >
                {row.sid ? row.sid : "-"}
              </td>
              <td className="text-center">
                {DetailedUsageTypeTextMapping[row.type as DetailedUsageType]}
              </td>
              <td>
                <span
                  style={{
                    width: "100%",
                    display: "block",
                    textAlign: "center",
                  }}
                >
                  {row.region}
                </span>
              </td>
              <td
                style={{
                  textAlign: "center",
                }}
              >
                {row.instanceCode ? row.instanceCode : row.instance} &nbsp;{" "}
                {group.length > 1 && (
                  <span className="text-primary">{group?.length}x</span>
                )}
              </td>
              <td
                style={{
                  textAlign: "center",
                }}
              >
                {row.cpu}
              </td>
              <td
                style={{
                  textAlign: "center",
                }}
              >
                {row.memoryRequirement ? row.memoryRequirement : "-"}
              </td>
              <td
                style={{
                  textAlign: "center",
                }}
              >
                {`${formatDiskLabel(row.storageCode, cloudVendor ?? "")} | ${
                  row.storageSpace
                }GB`}
              </td>
              <td
                style={{
                  textAlign: "center",
                }}
              >
                {row.os}
              </td>
              {showHours && (
                <td className="text-center">
                  <span>
                    {priceDisplay(
                      hasDuplicates ? totalHours : hours,
                      Unit.HOURS
                    )}
                  </span>
                </td>
              )}
              {showQuantity && (
                <td className="text-center">
                  <span>
                    {priceDisplay(
                      hasDuplicates ? totalQuantity : quantity,
                      Unit.QUANTITY
                    )}
                  </span>
                </td>
              )}
              <td>
                {hasDuplicates && (
                  <span>
                    <FontAwesomeIcon
                      icon={expanded ? faChevronUp : faChevronDown}
                      style={{
                        cursor: "pointer",
                        marginLeft: "4px",
                        color: "#236ee8",
                      }}
                    />
                  </span>
                )}
              </td>
            </tr>
            {expanded &&
              group.map((item: any, index: number) => {
                const { quantity, hours } = determineQuanityHours(
                  row.dimensions
                );
                return (
                  <tr key={`expanded_${index}`}>
                    <td></td>
                    <td
                      style={{
                        textAlign: "center",
                      }}
                    >
                      {row.tier}
                    </td>
                    <td
                      style={{
                        textAlign: "center",
                      }}
                    >
                      {row.sid}
                    </td>
                    <td
                      style={{
                        textAlign: "center",
                      }}
                    >
                      {
                        DetailedUsageTypeTextMapping[
                          row.type as DetailedUsageType
                        ]
                      }
                    </td>
                    <td
                      style={{
                        textAlign: "center",
                      }}
                    >
                      {row.region}
                    </td>
                    <td
                      style={{
                        textAlign: "center",
                      }}
                    >
                      {row.instanceCode ? row.instanceCode : row.instance}
                    </td>
                    <td
                      style={{
                        textAlign: "center",
                      }}
                    >
                      {row.cpu}
                    </td>
                    <td
                      style={{
                        textAlign: "center",
                      }}
                    >
                      {row.memoryRequirement ? row.memoryRequirement : "-"}
                    </td>
                    <td
                      style={{
                        textAlign: "center",
                      }}
                    >
                      {`${row.storageCode} ${row.storageType} ${row.storageSpace}`}
                    </td>
                    <td className="text-center">{row.os}</td>
                    {showHours && (
                      <td className="text-center">
                        {priceDisplay(hours, Unit.HOURS)}
                      </td>
                    )}
                    {showHours && (
                      <td className="text-center">
                        {priceDisplay(quantity, Unit.QUANTITY)}
                      </td>
                    )}
                    <td></td>
                  </tr>
                );
              })}
          </React.Fragment>
        );
      });
    const domElements =
      tempHTML &&
      tempHTML?.map((jsxElement: any) =>
        jsxElement.props.children.map((child: any) => child)
      );

    if (JSON.stringify(domElements) !== JSON.stringify(renderTableHTML))
      setRenderTableHTML(domElements);
    if (tempGrandTotalStorage !== grandTotalStorage)
      setGrandTotalStorage(tempGrandTotalStorage);
    if (tempGrandTotalHours !== grandTotalHours)
      setGrandTotalHours(tempGrandTotalHours);
    if (tempGrandTotalQuantity !== grandTotalQuantity)
      setGrandTotalQuantity(tempGrandTotalQuantity);
    if (tempTotalCost !== totalCost) setTotalCost(tempTotalCost);
  };

  const handleNavigateDashboard = () => {
    goto(APP_ROUTES.DASHBOARD);
  };

  useEffect(() => {
    if (groupedInstances) {
      setTableHTML(groupedInstances);
    }
  }, [groupedInstances]);
  return (
    <>
      <div
        className="report-name-modal-container"
        style={{ backgroundColor: "red" }}
      >
        <Modal
          size="lg"
          className="report-name-modal"
          show={showReportNameModal || showSharePdfModal}
          onHide={handleCloseReportName}
          onBackdropClick={handleCloseReportName}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <div className="quotation-title">
              <Modal.Title>
                {showReportNameModal
                  ? t("pages.manualInput.form.reportname")
                  : t("footer.email1")}
              </Modal.Title>
            </div>
          </Modal.Header>
          <Modal.Body>
            <Form noValidate onSubmit={handleSubmit}>
              {showReportNameModal && (
                <>
                  <CustomInput
                    controlId="reportName"
                    placeholder={`${t(
                      "pages.reports.quotation.enterReportName"
                    )}`}
                    formGroupClassName="mb-1"
                    type="reportName"
                    defaultValue={reportName}
                    onChange={handleReportName}
                    errorMessage={errors.reportName?.message}
                    isInvalid={!!errors.reportName}
                    hookForm={register("reportName")}
                    name="reportName"
                  />
                  <div className="report-name-buttons">
                    <span style={{ textAlign: "left", float: "left" }}>
                      <strong>{t("pricing-report.note")} </strong>
                      {t("pricing-report.savemsg")}
                    </span>
                    <CustomButton
                      variant="outline-secondary"
                      onClick={handleCloseReportName}
                      style={{
                        marginRight: "10px",
                      }}
                    >
                      {t("pages.reports.quotation.close")}
                    </CustomButton>
                    <CustomButton
                      isLoading={cloneReportLoading || loading}
                      variant="primary"
                      type="submit"
                      onClick={handleAddSizingReportClone}
                      style={{
                        marginRight: "10px",
                      }}
                    >
                      {" "}
                      {t("pages.reports.stepper.submit")}
                    </CustomButton>
                  </div>
                </>
              )}
              {showSharePdfModal && (
                <>
                  <CustomInput
                    controlId="email"
                    placeholder={t("errorMessages.addemail") as string}
                    formGroupClassName="mb-1"
                    type="email"
                    onChange={handleReportPdf}
                    errorMessage={errors.email?.message}
                    isInvalid={!!errors.email}
                    hookForm={register("email")}
                    name="email"
                  />

                  <div
                    className="email-report-buttons"
                    style={{ display: "flex", justifyContent: "flex-end" }}
                  >
                    <CustomButton
                      variant="outline-secondary"
                      onClick={handleCloseReportName}
                      style={{
                        marginRight: "10px",
                      }}
                    >
                      {t("pages.reports.quotation.close")}
                    </CustomButton>
                    <CustomButton
                      variant="primary"
                      style={{ backgroundColor: "#0D61BB" }}
                      isLoading={shareReportLoading}
                      type="submit"
                      onClick={handleAddSizingReportPdf}
                    >
                      {t("pages.reports.stepper.submit")}
                    </CustomButton>
                  </div>
                </>
              )}
            </Form>
          </Modal.Body>
        </Modal>
      </div>

      {!groupedInstances ? (
        <Loader fullPage={true} />
      ) : (
        <div className="modal-content">
          <div className="d-flex justify-content-between">
            <div className="">
              <div className="d-flex flex-column mx-3">
                <div className="d-flex">
                  <div>{t("Qutation.Storage")}:&nbsp;&nbsp;</div>
                  <div className="text-right">
                    {`${formatAmount(
                      grandTotalStorage
                    )} USD per ${paymentPlanString}`}
                  </div>
                </div>
                {grandTotalHours > 0 && (
                  <div className="d-flex">
                    <div>{t("Qutation.Hours")}:&nbsp;&nbsp;</div>
                    <div className="text-right">{`${priceDisplay(
                      grandTotalHours,
                      Unit.HOURS
                    )}`}</div>
                  </div>
                )}
                {grandTotalQuantity > 0 && (
                  <div className="d-flex">
                    <div>{t("Qutation.Quantity")}:&nbsp;&nbsp;</div>
                    <div className="text-right">
                      {`${priceDisplay(grandTotalQuantity, Unit.QUANTITY)}`}
                    </div>
                  </div>
                )}
              </div>
              <div className="d-flex mx-3">
                <div className="d-flex">
                  <div>
                    <strong>{t("Qutation.TotalCost")}:&nbsp;&nbsp;</strong>
                  </div>
                  <div className="text-right">
                    <strong>{formatAmount(totalCost)}</strong>
                  </div>
                </div>
              </div>
            </div>
            <div className="d-flex justify-content-end py-3">
              <CustomButton
                style={{ backgroundColor: "#0D61BB", fontWeight: 600 }}
                className="button-spacing pricing-report-button"
                variant="primary"
                onClick={handleNavigateDashboard}
              >
                {t("pages.reports.quotation.close")}
              </CustomButton>
            </div>
          </div>
          <div className="mt-3">
            <PricingReportFilter
              regionData={regionData}
              cloudVendor={cloudVendor}
              handlePriceFiltration={handlePriceFiltration}
              commitmentUsage={commitmentUsage}
              setcommitmentUsage={setcommitmentUsage}
              purchaseOptions={purchaseOptions}
              setPurchaseOption={setPurchaseOption}
              paymentOption={paymentOption}
              setPaymentOption={setPaymentOption}
              reservationTerm={reservationTerm}
              setReservationTerm={setReservationTerm}
              gcppaymentOption={gcppaymentOption}
              setGCPPaymentOption={setGCPPaymentOption}
              azurepurchaseOption={azurepurchaseOption}
              setAzurePurchaseOption={setAzurePurchaseOption}
              azureTier={azureTier}
              setAzureTier={setAzureTier}
              azurePayementOption={azurePayementOption}
              setAzurePayementOption={setAzurePayementOption}
              loadingFilter={loadingFilter}
              setLoadingFilter={setLoadingFilter}
            />
            <Row className="mx-1 my-4">
              <Col
                className=" rounded border p-3"
                style={{
                  backgroundColor: "white",
                  height: "auto",
                  borderRadius: "10px",
                  border: "1px solid #DEE2E6",
                }}
              >
                <div style={{ marginBottom: "3px" }}>
                  <div className="quotation-title">
                    <h3
                      style={{
                        color: "#000",
                        fontSize: "20px",
                        fontWeight: 600,
                        lineHeight: "normal",
                      }}
                    >
                      {t("pages.reports.quotation.pricingReport")}
                    </h3>
                    <div className="report-buttons mb-2">
                      {!groupedInstances ? (
                        <>
                          <OverlayTrigger
                            placement="bottom"
                            overlay={
                              <Tooltip id="tooltip-disabled">
                                {/* Share Report */}
                                {t("pricing-report.ShareReport")}
                              </Tooltip>
                            }
                          >
                            <img
                              src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1705299943/icon-envelope-share_qx2rp2.svg"
                              alt=""
                            />
                          </OverlayTrigger>

                          <img
                            src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1705300353/tabler_file-type-pdf_cbhpad.svg"
                            alt=""
                          />
                          <FontAwesomeIcon
                            className="disableicon"
                            icon={faFileCsv}
                            size="xl"
                          />
                        </>
                      ) : (
                        <>
                          <OverlayTrigger
                            placement="bottom"
                            overlay={
                              <Tooltip id="tooltip-disabled">
                                Download terraform files
                              </Tooltip>
                            }
                          >
                            <div className="share-file-box">
                              {cloudVendor === CloudVendor.AWS &&
                              !isTerraformDownloading ? (
                                <img
                                  src={TerraformIcon}
                                  alt=""
                                  onClick={handleDownloadTerraformFiles}
                                  style={{ cursor: "pointer" }}
                                />
                              ) : (
                                <PuffLoader color="#0D61BB" size={"2rem"} />
                              )}
                              {!(cloudVendor === CloudVendor.AWS) && (
                                <img
                                  src={TerraformIcon}
                                  alt=""
                                  style={{ cursor: "default", opacity: 0.5 }}
                                />
                              )}
                            </div>
                          </OverlayTrigger>
                          <OverlayTrigger
                            placement="bottom"
                            overlay={
                              <Tooltip id="tooltip-disabled">
                                Share Report
                                {t("pricing-report.ShareReport")}
                              </Tooltip>
                            }
                          >
                            <div className="share-file-box">
                              <img
                                src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1705299943/icon-envelope-share_qx2rp2.svg"
                                alt=""
                                onClick={handleSharePdf}
                              />
                            </div>
                          </OverlayTrigger>
                          <OverlayTrigger
                            placement="bottom"
                            overlay={
                              <Tooltip id="tooltip-disabled">
                                {t("pricing-report.pdf")}
                              </Tooltip>
                            }
                          >
                            <div className="share-file-box">
                              <img
                                src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1705300353/tabler_file-type-pdf_cbhpad.svg"
                                alt=""
                                onClick={handleDownloadPDF}
                              />
                            </div>
                          </OverlayTrigger>
                          <OverlayTrigger
                            placement="bottom"
                            overlay={
                              <Tooltip id="tooltip-disabled">
                                {t("pricing-report.csv")}
                              </Tooltip>
                            }
                          >
                            <div className="share-file-box">
                              <img
                                src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1705300366/tabler_file-type-csv_dh3bae.svg"
                                alt=""
                                onClick={handleDownloadCSV}
                              />
                            </div>
                          </OverlayTrigger>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="table-responsive">
                  <Table
                    className="table"
                    responsive
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                    }}
                  >
                    <thead
                      style={{
                        position: "sticky",
                        top: "0",
                        zIndex: "100",
                      }}
                    >
                      <tr className="text-white table-heading">
                        <th
                          className=" text-white"
                          style={{
                            background: "#0D61BB",
                            borderRadius: "10px 0 0 0",
                            textAlign: "center",
                          }}
                        ></th>
                        <th
                          className=" text-white"
                          style={{ background: "#0D61BB", textAlign: "center" }}
                        >
                          {t("pages.reports.quotation.tier")}
                        </th>
                        <th
                          className="text-white"
                          style={{ background: "#0D61BB", textAlign: "center" }}
                        >
                          {t("pages.reports.quotation.sid")}
                        </th>
                        <th
                          className="text-white text-center"
                          style={{ background: "#0D61BB" }}
                        >
                          {t("pages.reports.quotation.purpose")}
                        </th>
                        <th
                          className="text-white"
                          style={{ background: "#0D61BB", textAlign: "center" }}
                        >
                          {t("pages.reports.quotation.region")}
                        </th>
                        <th
                          className=" text-white"
                          style={{ background: "#0D61BB", textAlign: "center" }}
                        >
                          {t("pages.reports.quotation.instance")}
                        </th>
                        <th
                          className="text-white"
                          style={{ background: "#0D61BB", textAlign: "center" }}
                        >
                          {t("pages.reports.quotation.cpu")}
                        </th>
                        <th
                          className=" text-white"
                          style={{ background: "#0D61BB", textAlign: "center" }}
                        >
                          {t("pages.reports.quotation.memory")}
                        </th>
                        <th
                          scope="col"
                          className="text-white"
                          style={{ background: "#0D61BB", textAlign: "center" }}
                        >
                          {t("pages.reports.quotation.storage")}
                        </th>
                        <th
                          className=" text-white"
                          style={{ background: "#0D61BB", textAlign: "center" }}
                        >
                          {t("pages.reports.quotation.os")}
                        </th>
                        {showHours && (
                          <th
                            className=" text-white"
                            style={{
                              background: "#0D61BB",
                              textAlign: "center",
                            }}
                          >
                            {t("pages.reports.quotation.hours")}
                          </th>
                        )}
                        {showQuantity && (
                          <th
                            className=" text-white"
                            style={{
                              background: "#0D61BB",
                              textAlign: "center",
                            }}
                          >
                            {t("pages.reports.quotation.quantity")}
                          </th>
                        )}
                        <th
                          className=" text-white"
                          style={{
                            background: "#0D61BB",
                            borderRadius: "0 10px 0 0",
                            textAlign: "center",
                          }}
                        ></th>
                      </tr>
                    </thead>
                    <tbody className="table-Body" style={{ overflow: "auto" }}>
                      {groupedInstances && renderTableHTML}
                    </tbody>
                  </Table>
                </div>
                <Row>
                  <Col md={7} lg={9} className="ml-auto mt-4 custom-width">
                    {/* <div
                      className="error-warning"
                      style={{ flex: 1, marginRight: "10px" }}
                    >
                      <strong>
                        <FontAwesomeIcon
                          icon={faTriangleExclamation}
                          className="error-icon-warning"
                        />
                        {t("Qutation.warning")}
                        <span>{t("Qutation.warningmsg")}</span>
                      </strong>
                    </div> */}
                  </Col>
                  <Col md={5} lg={3} className="mt-4 custom-responsive-col">
                    <Row>
                      <Col xs={6} md={5}>
                        {t("Qutation.Storage")}
                      </Col>
                      <Col xs={6} md={7} className="text-right">
                        {`${formatAmount(
                          grandTotalStorage
                        )} USD per ${paymentPlanString}`}
                      </Col>
                    </Row>
                    {grandTotalHours > 0 && (
                      <Row>
                        <Col xs={6} md={5}>
                          {t("Qutation.Hours")}
                        </Col>
                        <Col
                          xs={6}
                          md={7}
                          className="text-right"
                        >{`${priceDisplay(grandTotalHours, Unit.HOURS)}`}</Col>
                      </Row>
                    )}
                    {grandTotalQuantity > 0 && (
                      <Row>
                        <Col xs={6} md={5}>
                          {t("Qutation.Quantity")}
                        </Col>
                        <Col xs={6} md={7} className="text-right">
                          {`${priceDisplay(grandTotalQuantity, Unit.QUANTITY)}`}
                        </Col>
                      </Row>
                    )}
                    <Row className="total-cost ">
                      <Col xs={6} md={5}>
                        <strong>{t("Qutation.TotalCost")}</strong>
                      </Col>
                      <Col xs={6} md={7} className="text-right ">
                        <strong>{`${formatAmount(
                          totalCost
                        )} USD per ${paymentPlanString}`}</strong>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              </Col>
            </Row>

            {/* <Row>
                  <Col md={9} className="ml-auto mt-4">
                
                  </Col>
                  <Col md={3} className="mt-4">
                    <Row>
                      <Col xs={6} md={5}>
                      {t("Qutation.Storage")}
                      </Col>
                      <Col xs={6} md={7} className="text-right">
                        {formatAmount(Number(totalStorage?.toFixed(2)))}
                      </Col>
                    </Row>
                    {grandTotalHours > 0 && (
                      <Row>
                        <Col xs={6} md={5}>
                         
                          {t("Qutation.Hours")}
                        </Col>
                        <Col
                          xs={6}
                          md={7}
                          className="text-right"
                        >{`${priceDisplay(grandTotalHours, Unit.HOURS)}`}</Col>
                      </Row>
                    )}
                    {grandTotalQuantity > 0 && (
                      <Row>
                        <Col xs={6} md={5}>
                       
                          {t("Qutation.Quantity")}
                        </Col>
                        <Col
                          xs={6}
                          md={7}
                          className="text-right"
                        >{`${priceDisplay(
                          grandTotalQuantity,
                          Unit.QUANTITY
                        )}`}</Col>
                      </Row>
                    )}
                    <Row className="total-cost ">
                      <Col xs={6} md={5}>
                        <strong>{t("Qutation.TotalCost")}</strong>
                      </Col>
                      <Col xs={6} md={7} className="text-right ">
                        <strong>{formatAmount(totalCost)}</strong>
                      </Col>
                    </Row>
                  </Col>
                </Row> */}
            {/* </Col>
            </Row> */}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "10px",
              padding: "4px",
            }}
            className="quotation-buttons"
          >
            <CustomButton
              className="outline-btn pricing-report-button"
              style={{
                width: "60px",
                backgroundColor: "white",
                color: "#0D61BB",
                border: "1px solid #0D61BB",
                fontWeight: 600,
              }}
              type="button"
              onClick={handlePreviousStep}
            >
              {t("common.button.back")}
            </CustomButton>
            <CustomButton
              style={{ backgroundColor: "#0D61BB", fontWeight: 600 }}
              className="button-spacing pricing-report-button"
              variant="primary"
              onClick={handleSaveAsReportModal}
            >
              {t("pages.reports.quotation.save")}
            </CustomButton>
          </div>
        </div>
      )}
      <div></div>
    </>
  );
};

export default QuotationDisplay;
