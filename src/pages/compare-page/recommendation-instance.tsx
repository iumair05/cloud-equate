// import React from "react";
// import { Card, Row, Col, Table, Button } from "react-bootstrap";
// import Group from "assets/images/amazon.png";
// import google from "assets/images/image 9 (1).png";
// import Azure from "assets/images/image 22 (1).png";
// import { useTranslate } from "hooks/useTranslate";

// interface IRecommendation {
//   compareRecommendation: any;
//   recommendationData: any;
//   setRecommendationData: React.Dispatch<React.SetStateAction<any>>;
//   setCompareRecommendation: React.Dispatch<React.SetStateAction<any>>;
// }

// const RecommendationInstance = ({
//   compareRecommendation,
//   recommendationData,
//   setRecommendationData,
//   setCompareRecommendation,
// }: IRecommendation) => {
//   const t = useTranslate();
//   const providers = [
//     {
//       name: "aws",
//       instanceType: "AWS Instance",
//     },
//     {
//       name: "azure",
//       instanceType: "Azure VM",
//     },
//     {
//       name: "gcp",
//       instanceType: "Google Cloud VM",
//     },
//   ];

//   const handleSmallCloset = (provider: any, recommendation: any) => {
//     setCompareRecommendation((prevLandscapes: any) => {
//       const newLandscapes = prevLandscapes.map((landscape: any) => {
//         if (landscape.name === provider) {
//           const updatedLandscape = {
//             ...landscape,
//             closest: recommendation,
//           };
//           return updatedLandscape;
//         } else {
//           return landscape;
//         }
//       });
//       return newLandscapes;
//     });
//   };
//   const handleCloset = (provider: any, recommendation: any) => {
//     if (provider === "aws") {
//       setRecommendationData((prevRecommendationData: any) => ({
//         ...prevRecommendationData,
//         aws: {
//           ...prevRecommendationData.aws,
//           closest: recommendation,
//         },
//       }));
//     } else if (provider === "gcp") {
//       setRecommendationData((prevRecommendationData: any) => ({
//         ...prevRecommendationData,
//         gcp: {
//           ...prevRecommendationData.gcp,
//           closest: recommendation,
//         },
//       }));
//     } else if (provider === "azure") {
//       setRecommendationData((prevRecommendationData: any) => ({
//         ...prevRecommendationData,
//         azure: {
//           ...prevRecommendationData.azure,
//           closest: recommendation,
//         },
//       }));
//     }
//   };
//   const getColorClass = (providerId: string) => {
//     const colorClasses: { [key: string]: string } = {
//       aws: "provider-aws",
//       azure: "provider-azure",
//       gcp: "provider-google",
//     };
//     return colorClasses[providerId] || "default-provider";
//   };
//   const getsubHeadingClass = (providerId: string) => {
//     const colorClasses: { [key: string]: string } = {
//       aws: "provider-aws-instance",
//       azure: "provider-azure-vm",
//       gcp: "provider-google-vm",
//     };
//     return colorClasses[providerId] || "default-provider";
//   };
//   const getoddClass = (providerId: string) => {
//     const colorClasses: { [key: string]: string } = {
//       aws: "provider-aws-odd",
//       azure: "provider-azure-odd",
//       gcp: "provider-google-odd",
//     };
//     return colorClasses[providerId] || "default-provider";
//   };
//   const getevenClass = (providerId: string) => {
//     const colorClasses: { [key: string]: string } = {
//       aws: "provider-aws-even",
//       azure: "provider-azure-even",
//       gcp: "provider-google-even",
//     };
//     return colorClasses[providerId] || "default-provider";
//   };
//   const getBorderClass = (providerId: string) => {
//     const colorClasses: { [key: string]: string } = {
//       aws: "provider-aws-border",
//       azure: "provider-azure-border",
//       gcp: "provider-google-border",
//     };
//   };
//   return (
//     <div>
//       <div className="show-on-sm">
//         <Row className="g-0 " style={{ margin: "10px 2px 10px 2px" }}>
//           {compareRecommendation && compareRecommendation.length > 0
//             ? compareRecommendation.map((provider: any, idx: any) => (
//                 <Col sm={12} key={idx} className="provider-info">
           
//                   <Card style={{ border: "none", height: "100%" }}>
//                     <Card.Header className={getColorClass(provider.name)}>
                      
//                       <Card.Title>
//                         {provider.name === "aws" ? (
//                           <img src={Group} style={{ width: "140px" }} />
//                         ) : provider.name === "gcp" ? (
//                           <img src={google} style={{ width: "210px" }} />
//                         ) : provider.name === "azure" ? (
//                           <img src={Azure} style={{ width: "210px" }} />
//                         ) : null}
//                       </Card.Title>
//                     </Card.Header>
//                     <Card.Body className="p-0">
//                       <Col sm={12} key={idx} className="provider-info">
//                         <Table>
//                           <tbody>
//                             <tr>
//                               <td className={getsubHeadingClass(provider.name)}>
//                                 {""} {provider.name}
//                               </td>
//                             </tr>
//                             <tr>
//                               <td
//                                 className={`responsive-heading ${getoddClass(
//                                   provider.name
//                                 )}`}
//                               >
//                                 <strong>{t("pages.compare.Instance")}:</strong>
//                                 {""} {provider?.closest?.instance}
//                               </td>
//                             </tr>
//                             <tr>
//                               <td
//                                 className={`responsive-heading ${getevenClass(
//                                   provider.name
//                                 )}`}
//                               >
//                                 <strong>
//                                   {t("pages.compare.CPU")}(
//                                   {t("pages.compare.GB")}):{" "}
//                                 </strong>
//                                 {""} {provider?.closest?.vcpu}
//                               </td>
//                             </tr>
//                             <tr>
//                               <td
//                                 className={`responsive-heading ${getoddClass(
//                                   provider.name
//                                 )}`}
//                               >
//                                 <strong>
//                                   {t("pages.compare.RAM")}(
//                                   {t("pages.compare.GB")}):
//                                 </strong>
//                                 {""} {provider?.closest?.ram}
//                               </td>
//                             </tr>
//                             <tr>
//                               <td
//                                 className={`responsive-heading ${getevenClass(
//                                   provider.name
//                                 )}`}
//                               >
//                                 <strong>{t("pages.compare.OS")}:</strong>
//                                 {""} {provider?.closest?.os}
//                               </td>
//                             </tr>
//                             <tr>
//                               <td
//                                 className={`responsive-heading ${getoddClass(
//                                   provider.name
//                                 )}`}
//                               >
//                                 <strong>
//                                   {t("pages.compare.Price")}(
//                                   {t("pages.compare.perhour")}):
//                                 </strong>
//                                 {""} {provider?.closest?.amount.toFixed(2)}
//                               </td>
//                             </tr>

//                             <tr>
//                               <td
//                                 className={`responsive-heading ${getevenClass(
//                                   provider.name
//                                 )}`}
//                                 style={{ height: "59px" }}
//                               >
//                                 <div className="row-center">
//                                   <div
//                                     className={`aws-btn ${getsubHeadingClass(
//                                       provider.name
//                                     )}`}
//                                   >
//                                     {t("pages.compare.recommendation")}
//                                   </div>
//                                 </div>
//                                 <div className="fixTableHead">
//                                   <Col sm={12}>
//                                     <Table>
//                                       <thead
//                                         style={{
//                                           // width: "20px",
//                                           borderRadius: "10px",
//                                           position: "sticky",
//                                           top: "0",
//                                           zIndex: "999",
//                                         }}
//                                       >
//                                         <tr>
//                                           <th
//                                             className={getevenClass(
//                                               provider.name
//                                             )}
//                                             style={{
//                                               // width: "20px",
//                                               fontSize: "12px",
//                                               fontWeight: "400",
//                                             }}
//                                           >
//                                             {/* Instance */}{" "}
//                                             {t("pages.compare.Instance")}
//                                           </th>
//                                           <th
//                                             className={getevenClass(
//                                               provider.name
//                                             )}
//                                             style={{
//                                               // backgroundColor: "#f7eedf",
//                                               fontSize: "12px",
//                                               fontWeight: "400",
//                                             }}
//                                           >
//                                             {t("pages.compare.CPU")}
//                                           </th>
//                                           <th
//                                             className={getevenClass(
//                                               provider.name
//                                             )}
//                                             style={{
//                                               //backgroundColor: "#f7eedf",
//                                               fontSize: "12px",
//                                               fontWeight: "400",
//                                             }}
//                                           >
//                                             {/* RAM */} {t("pages.compare.RAM")}
//                                           </th>
//                                         </tr>
//                                       </thead>

//                                       <tbody>
//                                         {provider?.close &&
//                                           provider?.close.map(
//                                             (
//                                               recommendation: any,
//                                               indx: any
//                                             ) => (
//                                               <tr key={indx}>
//                                                 <td
//                                                   onClick={() =>
//                                                     handleSmallCloset(
//                                                       provider.name,
//                                                       recommendation
//                                                     )
//                                                   }
//                                                   className={`responsive-recomendation-row  ${getsubHeadingClass(
//                                                     provider.name
//                                                   )}`}
//                                                 >
//                                                   {recommendation?.instance}
//                                                 </td>
//                                                 <td
//                                                   className={`responsive-recomendation-row  ${getsubHeadingClass(
//                                                     provider.name
//                                                   )}`}
//                                                 >
//                                                   {recommendation?.vcpu}
//                                                 </td>
//                                                 <td
//                                                   className={`responsive-recomendation-row  ${getsubHeadingClass(
//                                                     provider.name
//                                                   )}`}
//                                                 >
//                                                   {recommendation?.ram}
//                                                 </td>
//                                               </tr>
//                                             )
//                                           )}
//                                       </tbody>
//                                     </Table>
//                                   </Col>
//                                 </div>
//                               </td>
//                             </tr>
//                           </tbody>
//                         </Table>
//                       </Col>
//                     </Card.Body>
//                   </Card>
//                 </Col>
//               ))
//             : providers.map((provider: any, idx: any) => (
//                 <Col sm={12} key={idx} className="provider-info">
//                   <Card style={{ border: "none", height: "100%" }}>
//                     <Card.Header className={getColorClass(provider.name)}>
//                       <Card.Title>
//                         {provider.name === "aws" ? (
//                           <img src={Group} style={{ width: "160px" }} />
//                         ) : provider.name === "gcp" ? (
//                           <img src={google} style={{ width: "230px" }} />
//                         ) : provider.name === "azure" ? (
//                           <img src={Azure} style={{ width: "239px" }} />
//                         ) : null}
//                       </Card.Title>
//                     </Card.Header>
//                     <Card.Body className="custom-card-body">
//                       <Table>
//                         <tbody>
//                           <tr>
//                             <td className={getsubHeadingClass(provider.name)}>
//                               {provider.instanceType}
//                             </td>
//                           </tr>
//                           <tr>
//                             <td className={getoddClass(provider.name)}>
//                               {provider?.closest?.instance}
//                             </td>
//                           </tr>
//                           <tr>
//                             <td className={getevenClass(provider.name)}>
//                               {provider?.closest?.vcpu}
//                             </td>
//                           </tr>
//                           <tr>
//                             <td className={getoddClass(provider.name)}>
//                               {provider?.closest?.ram}
//                             </td>
//                           </tr>
//                           <tr>
//                             <td className={getevenClass(provider.name)}>
//                               {provider?.closest?.os}
//                             </td>
//                           </tr>
//                           <tr>
//                             <td className={getoddClass(provider.name)}>
//                               {provider?.closest?.amount}
//                             </td>
//                           </tr>

//                           <tr>
//                             <td
//                               className={getevenClass(provider.name)}
//                               style={{ height: "199px" }}
//                             ></td>
//                           </tr>
//                         </tbody>
//                       </Table>
//                     </Card.Body>
//                   </Card>
//                 </Col>
//               ))}
//         </Row>
//       </div>

//       <div className="compare-table show-on-lg">
//         <Table responsive>
//           <tbody>
//             <tr>
//               <th style={{ backgroundColor: "#f6f7f8", width: "15%" }}>
//                 <div className="container" style={{ marginTop: "38px" }}>
//                   <div className="row">
//                     <div className="col">
//                       <h3 className="compare-recommendation-table-head">
//                         {/* Cloud Provider */}
//                         {t("pages.compare.cloudProvider")}
//                       </h3>
//                     </div>
//                   </div>
//                 </div>
//               </th>
//               <td style={{ backgroundColor: "#fff5e6", width: "25%" }}>
//                 <div className="container mt-2">
//                   <div className="row">
//                     <div className="col">
//                       <img
//                         src={Group}
//                         alt=""
//                         className="img-fluid d-block mx-auto compare-screen-logo"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </td>
//               <td style={{ backgroundColor: "#edf7fd", width: "25%" }}>
//                 <div className="container mt-3">
//                   <div className="row">
//                     <div className="col">
//                       <img
//                         src={Azure}
//                         alt=""
//                         className="img-fluid d-block mx-auto compare-screen-logo-azure"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </td>
//               <td style={{ backgroundColor: "#ecf1fb", width: "25%" }}>
//                 <div className="container mt-4">
//                   <div className="row">
//                     <div className="col">
//                       <img
//                         src={google}
//                         alt=""
//                         className="img-fluid d-block mx-auto compare-screen-logo-google"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </td>
//             </tr>
//             <tr>
//               <th
//                 className="compare-conter-head"
//                 style={{
//                   backgroundColor: "#0d61bb",
//                   color: "white",
//                   fontWeight: "700",
//                 }}
//               >
//                 {/* Instance Type */}
//                 {t("pages.compare.InstanceType")}
//               </th>
//               <td className="provider-aws-instance recommendation-instance-align">
               
//                 {t("pages.compare.InstanceTypeAWS")}
//               </td>
//               <td className="provider-azure-vm recommendation-instance-align">
//               {t("pages.compare.InstanceTypeAZURE")}
//               </td>
//               <td className="provider-google-vm recommendation-instance-align">
             
//               {t("pages.compare.InstanceTypeGCP")}
//               </td>
//             </tr>

//             <tr>
//               <th
//                 className="compare-conter-head"
//                 style={{ backgroundColor: "#f6f7f8" }}
//               >
//                 {t("pages.compare.Instance")}
//               </th>
//               <td className="provider-aws-odd recommendation-instance-align">
//                 {recommendationData?.aws?.closest?.instance
//                   ? recommendationData?.aws?.closest?.instance
//                   : "-"}
//               </td>
//               <td className="provider-azure-odd recommendation-instance-align">
//                 {recommendationData?.azure?.closest?.instance
//                   ? recommendationData?.azure?.closest?.instance
//                   : "-"}
//               </td>
//               <td className="provider-google-odd recommendation-instance-align">
//                 {recommendationData?.gcp?.closest?.instance
//                   ? recommendationData?.gcp?.closest?.instance
//                   : "-"}
//               </td>
//             </tr>
//             <tr>
//               <th
//                 className="compare-conter-head"
//                 style={{ backgroundColor: "#eff0f1" }}
//               >
//                 {t("pages.compare.CPU")}
//                 <span className="compare-head-weight">
//                   {" "}
//                   ({t("pages.compare.GB")})
//                 </span>
//               </th>
//               <td className="provider-aws-even recommendation-instance-align">
//                 {recommendationData?.aws?.closest?.vcpu
//                   ? recommendationData?.aws?.closest?.vcpu
//                   : "-"}
//               </td>
//               <td className="provider-azure-even recommendation-instance-align">
//                 {recommendationData?.azure?.closest?.vcpu
//                   ? recommendationData?.azure?.closest?.vcpu
//                   : "-"}
//               </td>
//               <td className="provider-google-even recommendation-instance-align">
//                 {recommendationData?.gcp?.closest?.vcpu
//                   ? recommendationData?.gcp?.closest?.vcpu
//                   : "-"}
//               </td>
//             </tr>
//             <tr>
//               <th
//                 className="compare-conter-head"
//                 style={{ backgroundColor: "#f6f7f8" }}
//               >
//                 {t("pages.compare.RAM")}{" "}
//                 <span className="compare-head-weight">
//                   ({t("pages.compare.GB")})
//                 </span>
//               </th>
//               <td className="provider-aws-odd recommendation-instance-align">
//                 {recommendationData?.aws?.closest?.ram
//                   ? recommendationData?.aws?.closest?.ram
//                   : "-"}
//               </td>
//               <td className="provider-azure-odd recommendation-instance-align">
//                 {recommendationData?.azure?.closest?.ram
//                   ? recommendationData?.azure?.closest?.ram
//                   : "-"}
//               </td>
//               <td className="provider-google-odd recommendation-instance-align">
//                 {recommendationData?.gcp?.closest?.ram
//                   ? recommendationData?.gcp?.closest?.ram
//                   : "-"}
//               </td>
//             </tr>
//             <tr>
//               <th
//                 className="compare-conter-head"
//                 style={{ backgroundColor: "#eff0f1" }}
//               >
//                 {t("pages.compare.OS")}
//               </th>
//               <td className="provider-aws-even recommendation-instance-align">
//                 {recommendationData?.aws?.closest?.os
//                   ? recommendationData?.aws?.closest?.os
//                   : "-"}
//               </td>
//               <td className="provider-azure-even recommendation-instance-align">
//                 {recommendationData?.azure?.closest?.os
//                   ? recommendationData?.azure?.closest?.os
//                   : "-"}
//               </td>
//               <td className="provider-google-even recommendation-instance-align">
//                 {recommendationData?.gcp?.closest?.os
//                   ? recommendationData?.gcp?.closest?.os
//                   : "-"}
//               </td>
//             </tr>
//             <tr>
//               <th
//                 className="compare-conter-head"
//                 style={{ backgroundColor: "#f6f7f8" }}
//               >
//                 {t("pages.compare.Price")}
//                 <span className="compare-head-weight">
//                   {" "}
//                   ({t("pages.compare.perhour")})
//                 </span>{" "}
//               </th>
//               <td className="provider-aws-odd recommendation-instance-align">
//                 {recommendationData?.aws?.closest?.amount === 0
//                   ? 0.0
//                   : recommendationData?.aws?.closest?.amount
//                   ? recommendationData?.aws?.closest?.amount.toFixed(2)
//                   : "-"}
//               </td>
//               <td className="provider-azure-odd recommendation-instance-align">
//                 {recommendationData?.azure?.closest?.amount === 0
//                   ? 0.0
//                   : recommendationData?.azure?.closest?.amount
//                   ? recommendationData?.azure?.closest?.amount.toFixed(2)
//                   : "-"}
//               </td>
//               <td className="provider-google-odd recommendation-instance-align">
//                 {recommendationData?.gcp?.closest?.amount === 0
//                   ? 0.0
//                   : recommendationData?.gcp?.closest?.amount
//                   ? recommendationData?.gcp?.closest?.amount.toFixed(2)
//                   : "-"}
//               </td>
//             </tr>
//             <tr>
//               <th
//                 style={{ backgroundColor: "#eff0f1" }}
//                 className="recommendation-tab-data"
//               ></th>
//               <td className="provider-aws-even">
//                 <div className="row-center">
//                   <div className="aws-btn">
//                     {t("pages.compare.recommendation")}{" "}
//                   </div>
//                 </div>
//                 {recommendationData?.aws &&
//                 recommendationData?.aws?.close.length > 0 ? (
//                   <div className="fixTableHead">
//                     <Table
//                       style={{
//                         borderCollapse: "separate",
//                         borderSpacing: "0 5px",
//                       }}
//                     >
//                       <thead>
//                         <tr>
//                           <th className="recommendation-table-header-aws">
//                             {/* Instance */}
//                             {t("pages.compare.Instance")}
//                           </th>
//                           <th className="recommendation-table-header-aws">
//                             {/* CPU */}
//                             {t("pages.compare.CPU")}
//                           </th>
//                           <th className="recommendation-table-header-aws">
//                             {t("pages.compare.RAM")}
//                           </th>
//                           {/*} <th
//                             style={{
//                               backgroundColor: "#f7eedf",
//                               fontSize: "14px",
//                               fontWeight: "400",
//                             }}
//                           >
//                             OS
//                           </th>
//                           <th
//                             style={{
//                               backgroundColor: "#f7eedf",
//                               fontSize: "14px",
//                               fontWeight: "400",
//                             }}
//                           >
//                             PRICE
//                           </th> */}
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {recommendationData?.aws?.close &&
//                           recommendationData?.aws?.close?.map(
//                             (recommendation: any, indx: any) => (
//                               <tr key={indx} className="gx-5">
//                                 <td
//                                   style={{ cursor: "pointer" }}
//                                   className="recomendation-row rounded-left-corners"
//                                   onClick={() =>
//                                     handleCloset("aws", recommendation)
//                                   }
//                                 >
//                                   {recommendation?.instance}
//                                 </td>
//                                 <td className="recomendation-row">
//                                   {recommendation?.vcpu}
//                                 </td>
//                                 <td className="recomendation-row rounded-right-corners">
//                                   {recommendation?.ram}
//                                 </td>
//                                 {/* <td className="recomendation-row">
//                                   {recommendation?.os}
//                                 </td> */}
//                                 {/* <td className="recomendation-row rounded-right-corners">
//                                   {recommendation?.amount.toFixed(2)}
//                                 </td> */}
//                               </tr>
//                             )
//                           )}
//                       </tbody>
//                     </Table>
//                   </div>
//                 ) : (
//                   <div className="aws-rec">
//                     {t("pages.compare.noRecomendation")}
//                   </div>
//                 )}
//               </td>
//               <td className="provider-azure-even">
//                 <div className="row-center">
//                   <div className="azure-btn">
//                     {t("pages.compare.recommendation")}{" "}
//                   </div>
//                 </div>
//                 {recommendationData?.azure &&
//                 recommendationData?.azure?.close.length > 0 ? (
//                   <div className="fixTableHead">
//                     <Table
//                       style={{
//                         borderCollapse: "separate",
//                         borderSpacing: "0 5px",
//                       }}
//                     >
//                       <thead>
//                         <tr>
//                           <th className="recommendation-table-header-azure">
//                             {/* Instance */} {t("pages.compare.Instance")}
//                           </th>
//                           <th className="recommendation-table-header-azure">
//                             {t("pages.compare.CPU")}
//                           </th>
//                           <th className="recommendation-table-header-azure">
//                             {t("pages.compare.RAM")}
//                           </th>
//                           {/*  <th
//                             style={{
//                               backgroundColor: "#e6f0f5",
//                               fontSize: "14px",
//                               fontWeight: "400",
//                             }}
//                           >
//                             OS
//                           </th>
//                           <th
//                             style={{
//                               backgroundColor: "#e6f0f5",
//                               fontSize: "14px",
//                               fontWeight: "400",
//                             }}
//                           >
//                             PRICE
//                           </th> */}
//                         </tr>
//                       </thead>

//                       <tbody>
//                         {recommendationData?.azure?.close &&
//                           recommendationData?.azure?.close?.map(
//                             (recommendation: any, indx: any) => (
//                               <tr key={indx}>
//                                 <td
//                                   style={{ cursor: "pointer" }}
//                                   className="recomendation-row-azure rounded-left-corners"
//                                   onClick={() =>
//                                     handleCloset("azure", recommendation)
//                                   }
//                                 >
//                                   {recommendation?.instance}
//                                 </td>
//                                 <td className="recomendation-row-azure">
//                                   {recommendation?.vcpu}
//                                 </td>
//                                 <td className="recomendation-row-azure rounded-right-corners">
//                                   {recommendation?.ram}
//                                 </td>
//                                 {/* <td className="recomendation-row-azure ">
//                                   {recommendation?.os}
//                                 </td>
//                                 <td className="recomendation-row-azure rounded-right-corners">
//                                   {recommendation?.amount.toFixed(2)}
//                                 </td> */}
//                               </tr>
//                             )
//                           )}
//                       </tbody>
//                     </Table>
//                   </div>
//                 ) : (
//                   <div className="azure-rec">
//                     {t("pages.compare.noRecomendation")}
//                   </div>
//                 )}
//               </td>
//               <td className="provider-google-even">
//                 <div className="row-center">
//                   <div className="google-btn">
//                     {t("pages.compare.recommendation")}{" "}
//                   </div>
//                 </div>
//                 {recommendationData?.gcp &&
//                 recommendationData?.gcp?.close.length > 0 ? (
//                   <div className="fixTableHead">
//                     <Table
//                       style={{
//                         borderCollapse: "separate",
//                         borderSpacing: "0 5px",
//                       }}
//                     >
//                       <thead>
//                         <tr>
//                           <th className="recommendation-table-header">
//                             {t("pages.compare.Instance")}
//                           </th>
//                           <th className="recommendation-table-header">
//                             {t("pages.compare.CPU")}
//                           </th>
//                           <th className="recommendation-table-header">
//                             {t("pages.compare.RAM")}
//                           </th>
//                         </tr>
//                       </thead>

//                       <tbody>
//                         {recommendationData?.gcp?.close &&
//                           recommendationData?.gcp?.close?.map(
//                             (recommendation: any, indx: any) => (
//                               <tr key={indx}>
//                                 <td
//                                   style={{ cursor: "pointer" }}
//                                   className="recomendation-row-google rounded-left-corners"
//                                   onClick={() =>
//                                     handleCloset("gcp", recommendation)
//                                   }
//                                 >
//                                   {recommendation?.instance}
//                                 </td>
//                                 <td className="recomendation-row-google">
//                                   {recommendation?.vcpu}
//                                 </td>
//                                 <td className="recomendation-row-google rounded-right-corners">
//                                   {recommendation?.ram}
//                                 </td>
//                               </tr>
//                             )
//                           )}
//                       </tbody>
//                     </Table>
//                   </div>
//                 ) : (
//                   <div className="google-rec">
//                     {t("pages.compare.noRecomendation")}
//                   </div>
//                 )}
//               </td>
//             </tr>
//           </tbody>
//         </Table>
//       </div>
//     </div>
//   );
// };

// export default RecommendationInstance;


import React from "react";
import { Card, Row, Col, Table, Button } from "react-bootstrap";
import { toast } from "react-toastify";
import google from "assets/images/image 9 (1).png";
import { useTranslate } from "hooks/useTranslate";
import Image from "react-bootstrap/Image";

interface IRecommendation {
  compareRecommendation: any;
  recommendationData: any;
  instanceSelectval: any;
  setRecommendationData: React.Dispatch<React.SetStateAction<any>>;
  setCompareRecommendation: React.Dispatch<React.SetStateAction<any>>;
}

const RecommendationInstance = ({
  compareRecommendation,
  recommendationData,
  setRecommendationData,
  instanceSelectval,
  setCompareRecommendation,
}: IRecommendation) => {
 
  const t = useTranslate();
  
  const providers = [
    {
      name: "aws",
      instanceType: "AWS Instance",
    },
    {
      name: "azure",
      instanceType: "Azure VM",
    },
    {
      name: "gcp",
      instanceType: "Google Cloud VM",
    },
  ];

  let awsVcpu = 0;
  let azureVcpu = 0;
  let gcpVcpu = 0;
  let awsRam = 0;
  let azureRam = 0;
  let gcpRam = 0;

  if (recommendationData){
    const { aws, azure, gcp } = recommendationData;
    
    awsVcpu = aws?.closest?.vcpu;
    azureVcpu = azure?.closest?.vcpu;
    gcpVcpu = gcp?.closest?.vcpu;
    
    awsRam = aws?.closest?.ram;
    azureRam = azure?.closest?.ram;
    gcpRam = gcp?.closest?.ram;
  }

  const vcpuIsOutsideTolerance = (inputInstance:number, recommendedVcpu:number) => {
    const tolerance = 0.5 * recommendedVcpu;
    return (
      Number(inputInstance) < recommendedVcpu - tolerance || 
      Number(inputInstance) > recommendedVcpu + tolerance
    );
  };

  const ramIsOutsideTolerance = (inputInstance:number, recommendedRam:number) => {
    const tolerance = 0.5 * recommendedRam;
    return (
      Number(inputInstance) < recommendedRam - tolerance || 
      Number(inputInstance) > recommendedRam + tolerance
    );
  };

  const checkToleranceAndNotify = () => {
    
    if (instanceSelectval && recommendationData && typeof recommendationData === 'object' && Object.keys(recommendationData).length > 0) {
      
      const awsRam = recommendationData?.aws?.closest?.ram || 0;
      const azureRam = recommendationData?.azure?.closest?.ram || 0;
      const gcpRam = recommendationData?.gcp?.closest?.ram || 0;
      const awsVcpu = recommendationData?.aws?.closest?.vcpu || 0;
      const azureVcpu = recommendationData?.azure?.closest?.vcpu || 0;
      const gcpVcpu = recommendationData?.gcp?.closest?.vcpu || 0;


      const isOutsideTolerance = (
        ramIsOutsideTolerance(instanceSelectval.memory, awsRam) ||
        ramIsOutsideTolerance(instanceSelectval.memory, azureRam) ||
        ramIsOutsideTolerance(instanceSelectval.memory, gcpRam) ||
        vcpuIsOutsideTolerance(instanceSelectval.vcpu, awsVcpu) ||
        vcpuIsOutsideTolerance(instanceSelectval.vcpu, azureVcpu) ||
        vcpuIsOutsideTolerance(instanceSelectval.vcpu, gcpVcpu)      
      );

      if (isOutsideTolerance) {
      toast.warn('Warning: One or more instances are outside the recommended tolerance range.', {
      className: 'custom-warning-toast',
      });
      }
    }
  };

  
  React.useEffect(() => {
   checkToleranceAndNotify();
    

    // if (!instanceSelectval){
    //   setCompareRecommendation(null)
    //   setRecommendationData(null)
    // }
  }, [recommendationData, instanceSelectval]);

  const handleSmallCloset = (provider: any, recommendation: any) => {
    setCompareRecommendation((prevLandscapes: any) => {
      const newLandscapes = prevLandscapes.map((landscape: any) => {
        if (landscape.name === provider) {
          const updatedLandscape = {
            ...landscape,
            closest: recommendation,
          };
          return updatedLandscape;
        } else {
          return landscape;
        }
      });
      return newLandscapes;
    });
  };

  const handleCloset = (provider: any, recommendation: any) => {
    if (provider === "aws") {
      setRecommendationData((prevRecommendationData: any) => ({
        ...prevRecommendationData,
        aws: {
          ...prevRecommendationData.aws,
          closest: recommendation,
        },
      }));
    } else if (provider === "gcp") {
      setRecommendationData((prevRecommendationData: any) => ({
        ...prevRecommendationData,
        gcp: {
          ...prevRecommendationData.gcp,
          closest: recommendation,
        },
      }));
    } else if (provider === "azure") {
      setRecommendationData((prevRecommendationData: any) => ({
        ...prevRecommendationData,
        azure: {
          ...prevRecommendationData.azure,
          closest: recommendation,
        },
      }));
    }
  };

  const getColorClass = (providerId: string) => {
    const colorClasses: { [key: string]: string } = {
      aws: "provider-aws",
      azure: "provider-azure",
      gcp: "provider-google",
    };
    return colorClasses[providerId] || "default-provider";
  };

  const getsubHeadingClass = (providerId: string) => {
    const colorClasses: { [key: string]: string } = {
      aws: "provider-aws-instance",
      azure: "provider-azure-vm",
      gcp: "provider-google-vm",
    };
    return colorClasses[providerId] || "default-provider";
  };

  const getoddClass = (providerId: string) => {
    const colorClasses: { [key: string]: string } = {
      aws: "provider-aws-odd",
      azure: "provider-azure-odd",
      gcp: "provider-google-odd",
    };
    return colorClasses[providerId] || "default-provider";
  };

  const getevenClass = (providerId: string) => {
    const colorClasses: { [key: string]: string } = {
      aws: "provider-aws-even",
      azure: "provider-azure-even",
      gcp: "provider-google-even",
    };
    return colorClasses[providerId] || "default-provider";
  };
  
  const getBorderClass = (providerId: string) => {
    const colorClasses: { [key: string]: string } = {
      aws: "provider-aws-border",
      azure: "provider-azure-border",
      gcp: "provider-google-border",
    };
  };

  return (
    <div>
      <div className="show-on-sm">
        <Row className="g-0 " style={{ margin: "10px 2px 10px 2px" }}>
          {compareRecommendation && compareRecommendation.length > 0
            ? compareRecommendation.map((provider: any, idx: any) => (
                <Col sm={12} key={idx} className="provider-info">
                  <Card style={{ border: "none", height: "100%" }}>
                    <Card.Header className={getColorClass(provider.name)}>
                      <Card.Title>
                        {provider.name === "aws" ? (
                          <img
                            src="https://res.cloudinary.com/dzr3jfnd1/image/upload/v1718267222/Amazon_Web_Services_Logo_2_iuf4gz.png"
                            style={{ width: "140px" }}
                          />
                        ) : provider.name === "gcp" ? (
                          <img
                            src="https://res.cloudinary.com/dzr3jfnd1/image/upload/v1718267459/google-cloud-icon-1024x823-wiwlyizc_2_iuq48b.png"
                            width={64}
                            height={50}
                            style={{ width: "210px" }}
                          />
                        ) : provider.name === "azure" ? (
                          <img
                            src="https://res.cloudinary.com/dzr3jfnd1/image/upload/v1718267214/azure_2_uit0vk.png"
                            style={{ width: "210px" }}
                          />
                        ) : null}
                      </Card.Title>
                    </Card.Header>
                    <Card.Body className="p-0">
                      <Col sm={12} key={idx} className="provider-info">
                        <Table>
                          <tbody>
                            <tr>
                              <td className={getsubHeadingClass(provider.name)}>
                                {""} {provider.name} 
                              </td>
                            </tr>
                            <tr>
                              <td
                                className={`responsive-heading ${getoddClass(
                                  provider.name
                                )}`}
                              >
                                <strong>{t("pages.compare.Instance")}:</strong>
                                {""} {provider?.closest?.instance}
                              </td>
                            </tr>
                            <tr>
                              <td
                                className={`responsive-heading ${getevenClass(
                                  provider.name
                                )}`}
                              >
                                <strong>
                                  {t("pages.compare.CPU")}(
                                  {t("pages.compare.GB")}):{" "}
                                </strong>
                                {""} {provider?.closest?.vcpu}
                              </td>
                            </tr>
                            <tr>
                              <td
                                className={`responsive-heading ${getoddClass(
                                  provider.name
                                )}`}
                              >
                                <strong>
                                  {t("pages.compare.RAM")}(
                                  {t("pages.compare.GB")}):
                                </strong>
                                {""} {provider?.closest?.ram}
                              </td>
                            </tr>
                            <tr>
                              <td
                                className={`responsive-heading ${getevenClass(
                                  provider.name
                                )}`}
                              >
                                <strong>{t("pages.compare.OS")}:</strong>
                                {""} {provider?.closest?.os}
                              </td>
                            </tr>
                            <tr>
                              <td
                                className={`responsive-heading ${getoddClass(
                                  provider.name
                                )}`}
                              >
                                <strong>
                                  {t("pages.compare.Price")}(
                                  {t("pages.compare.perhour")}):
                                </strong>
                                {""} {provider?.closest?.amount.toFixed(2)}
                              </td>
                            </tr>

                            <tr>
                              <td
                                className={`responsive-heading ${getevenClass(
                                  provider.name
                                )}`}
                                style={{ height: "59px" }}
                              >
                                <div className="row-center">
                                  <div
                                    className={`aws-btn ${getsubHeadingClass(
                                      provider.name
                                    )}`}
                                  >
                                    {t("pages.compare.recommendation")}
                                  </div>
                                </div>
                                <div className="fixTableHead">
                                  <Col sm={12}>
                                    <Table>
                                      <thead
                                        style={{
                                          // width: "20px",
                                          borderRadius: "10px",
                                          position: "sticky",
                                          top: "0",
                                          zIndex: "999",
                                        }}
                                      >
                                        <tr>
                                          <th
                                            className={getevenClass(
                                              provider.name
                                            )}
                                            style={{
                                              // width: "20px",
                                              fontSize: "12px",
                                              fontWeight: "400",
                                            }}
                                          >
                                            {/* Instance */}{" "}
                                            {t("pages.compare.Instance")}
                                          </th>
                                          <th
                                            className={getevenClass(
                                              provider.name
                                            )}
                                            style={{
                                              // backgroundColor: "#f7eedf",
                                              fontSize: "12px",
                                              fontWeight: "400",
                                            }}
                                          >
                                            {t("pages.compare.CPU")}
                                          </th>
                                          <th
                                            className={getevenClass(
                                              provider.name
                                            )}
                                            style={{
                                              //backgroundColor: "#f7eedf",
                                              fontSize: "12px",
                                              fontWeight: "400",
                                            }}
                                          >
                                            {/* RAM */} {t("pages.compare.RAM")}
                                          </th>
                                        </tr>
                                      </thead>

                                      <tbody>
                                        {provider?.close &&
                                          provider?.close.map(
                                            (
                                              recommendation: any,
                                              indx: any
                                            ) => (
                                              <tr key={indx}>
                                                <td
                                                  onClick={() =>
                                                    handleSmallCloset(
                                                      provider.name,
                                                      recommendation
                                                    )
                                                  }
                                                  className={`responsive-recomendation-row  ${getsubHeadingClass(
                                                    provider.name
                                                  )}`}
                                                >
                                                  {recommendation?.instance}
                                                </td>
                                                <td
                                                  className={`responsive-recomendation-row  ${getsubHeadingClass(
                                                    provider.name
                                                  )}`}
                                                >
                                                  {recommendation?.vcpu}
                                                </td>
                                                <td
                                                  className={`responsive-recomendation-row  ${getsubHeadingClass(
                                                    provider.name
                                                  )}`}
                                                >
                                                  {recommendation?.ram}
                                                </td>
                                              </tr>
                                            )
                                          )}
                                      </tbody>
                                    </Table>
                                  </Col>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </Table>
                      </Col>
                    </Card.Body>
                  </Card>
                </Col>
              ))
            : providers.map((provider: any, idx: any) => (
                <Col sm={12} key={idx} className="provider-info">
                  <Card style={{ border: "none", height: "100%" }}>
                    <Card.Header className={getColorClass(provider.name)}>
                      <Card.Title>
                        {provider.name === "aws" ? (
                          <img
                            src="https://res.cloudinary.com/dzr3jfnd1/image/upload/v1718267222/Amazon_Web_Services_Logo_2_iuf4gz.png"
                            style={{ width: "160px" }}
                          />
                        ) : provider.name === "gcp" ? (
                          <img
                            src="https://res.cloudinary.com/dzr3jfnd1/image/upload/v1718267459/google-cloud-icon-1024x823-wiwlyizc_2_iuq48b.png"
                            width={64}
                            height={50}
                          />
                        ) : provider.name === "azure" ? (
                          <img
                            src="https://res.cloudinary.com/dzr3jfnd1/image/upload/v1718267214/azure_2_uit0vk.png"
                            style={{ width: "239px" }}
                          />
                        ) : null}
                      </Card.Title>
                    </Card.Header>
                    <Card.Body className="custom-card-body">
                      <Table>
                        <tbody>
                          <tr>
                            <td className={getsubHeadingClass(provider.name)}>
                              {provider.instanceType}
                            </td>
                          </tr>
                          <tr>
                            <td className={getoddClass(provider.name)}>
                              {provider?.closest?.instance}
                            </td>
                          </tr>
                          <tr>
                            <td className={getevenClass(provider.name)}>
                              {provider?.closest?.vcpu}
                            </td>
                          </tr>
                          <tr>
                            <td className={getoddClass(provider.name)}>
                              {provider?.closest?.ram}
                            </td>
                          </tr>
                          <tr>
                            <td className={getevenClass(provider.name)}>
                              {provider?.closest?.os}
                            </td>
                          </tr>
                          <tr>
                            <td className={getoddClass(provider.name)}>
                              {provider?.closest?.amount}
                            </td>
                          </tr>

                          <tr>
                            <td
                              className={getevenClass(provider.name)}
                              style={{ height: "199px" }}
                            ></td>
                          </tr>
                        </tbody>
                      </Table>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
        </Row>
      </div>

      <div className="compare-table show-on-lg">
        <Table responsive>
          <tbody>
            <tr>
              <th
                style={{
                  backgroundColor: "#0d61bb",
                  width: "15%",
                  color: "white",
                  borderBottom: "0.5px solid #0b56a6",
                }}
              >
                <div className="container" style={{ marginTop: "38px" }}>
                  <div className="row">
                    <div className="col">
                      <h3 className="compare-recommendation-table-head">
                        {/* {t("pages.compare.cloudProvider")} */}
                      </h3>
                    </div>
                  </div>
                </div>
              </th>
              <td style={{ backgroundColor: "#fff5e6", width: "25%" }}>
                <div className="container">
                  <div className="row">
                    <div className="col">
                      <Image src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1714718196/image_24_zoqvnt.png" width="40" height="40" className="img-fluid d-block mx-auto compare-screen-logo"/>
                    </div>
                  </div>
                </div>
              </td>
              <td style={{ backgroundColor: "#edf7fd", width: "25%" }}>
                <div className="container">
                  <div className="row">
                    <div className="col">
                      <Image src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1714718207/image_25_zvubzo.png" width="40" height="40" className="img-fluid d-block mx-auto compare-screen-logo"/>
                    </div>
                  </div>
                </div>
              </td>
              <td style={{ backgroundColor: "#ecf1fb", width: "25%" }}>
                <div className="container">
                  <div className="row">
                    <div className="col">
                      <Image src="https://res.cloudinary.com/dstnwi5iq/image/upload/v1714718035/image_23_360_xdnupi.png" width="40" height="40" className="img-fluid d-block mx-auto compare-screen-logo"/>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
            <tr>
              <th
                className="compare-conter-head"
                style={{
                  backgroundColor: "#0d61bb",
                  borderBottom: "0.5px solid #0b56a6",
                  color: "white",
                  fontWeight: "700",
                }}
              >
                {/* Instance Type */}
                {t("pages.compare.InstanceType")}
              </th>
              <td className="provider-aws-instance recommendation-instance-align">
                {t("pages.compare.InstanceTypeAWS")}
              </td>
              <td className="provider-azure-vm recommendation-instance-align">
                {t("pages.compare.InstanceTypeAZURE")}
              </td>
              <td className="provider-google-vm recommendation-instance-align">
                {t("pages.compare.InstanceTypeGCP")}
              </td>
            </tr>

            <tr>
              <th
                className="compare-conter-head"
                style={{
                  backgroundColor: "#0d61bb",
                  borderBottom: "0.5px solid #0b56a6",
                  color: "white",
                }}
              >
                {t("pages.compare.Instance")}
              </th>
              <td className="provider-aws-odd recommendation-instance-align">
                {recommendationData?.aws?.closest?.instance
                  ? recommendationData?.aws?.closest?.instance
                  : "-"}
              </td>
              <td className="provider-azure-odd recommendation-instance-align">
                {recommendationData?.azure?.closest?.instance
                  ? recommendationData?.azure?.closest?.instance
                  : "-"}
              </td>
              <td className="provider-google-odd recommendation-instance-align">
                {recommendationData?.gcp?.closest?.instance
                  ? recommendationData?.gcp?.closest?.instance
                  : "-"}
              </td>
            </tr>
            <tr>
              <th
                className="compare-conter-head"
                style={{
                  backgroundColor: "#0d61bb",
                  borderBottom: "0.5px solid #0b56a6",
                  color: "white",
                }}
              >
                {t("pages.compare.CPU")}
                <span className="compare-head-weight">
                  {" "}
                  ({t("pages.compare.GB")})
                </span>
              </th>
              <td className={`provider-aws-even recommendation-instance-align ${recommendationData && instanceSelectval && vcpuIsOutsideTolerance(instanceSelectval.vcpu, awsVcpu) ? "recommendation-warning" : ""}`}>
                {recommendationData?.aws?.closest?.vcpu
                  ? recommendationData?.aws?.closest?.vcpu
                  : "-"}
              </td>
              <td className={`provider-azure-even recommendation-instance-align ${recommendationData && instanceSelectval && vcpuIsOutsideTolerance(instanceSelectval.vcpu, azureVcpu) ? "recommendation-warning" : ""}`}>
                {recommendationData?.azure?.closest?.vcpu
                  ? recommendationData?.azure?.closest?.vcpu
                  : "-"}
              </td>
              <td className={`provider-google-even recommendation-instance-align ${recommendationData && instanceSelectval && vcpuIsOutsideTolerance(instanceSelectval.vcpu, gcpVcpu) ? "recommendation-warning" : ""}`}>
                {recommendationData?.gcp?.closest?.vcpu
                  ? recommendationData?.gcp?.closest?.vcpu
                  : "-"}
              </td>
            </tr>
            <tr>
              <th
                className="compare-conter-head"
                style={{
                  backgroundColor: "#0d61bb",
                  borderBottom: "0.5px solid #0b56a6",
                  color: "white",
                }}
              >
                {t("pages.compare.RAM")}{" "}
                <span className="compare-head-weight">
                  ({t("pages.compare.GB")})
                </span>
              </th>
              <td className={`provider-aws-odd recommendation-instance-align ${recommendationData && instanceSelectval && ramIsOutsideTolerance(instanceSelectval.memory, awsRam) ? "recommendation-warning" : ""}`}>
                {recommendationData?.aws?.closest?.ram
                  ? recommendationData?.aws?.closest?.ram
                  : "-"}
              </td>
              <td className={`provider-azure-odd recommendation-instance-align ${recommendationData && instanceSelectval && ramIsOutsideTolerance(instanceSelectval.memory, azureRam) ? "recommendation-warning" : ""}`}>
                {recommendationData?.azure?.closest?.ram
                  ? recommendationData?.azure?.closest?.ram
                  : "-"}
              </td>
              <td className={`provider-google-odd recommendation-instance-align ${recommendationData && instanceSelectval && vcpuIsOutsideTolerance(instanceSelectval.memory, gcpRam) ? "recommendation-warning" : ""}`}>
                {recommendationData?.gcp?.closest?.ram
                  ? recommendationData?.gcp?.closest?.ram
                  : "-"}
              </td>
            </tr>
            <tr>
              <th
                className="compare-conter-head"
                style={{
                  backgroundColor: "#0d61bb",
                  borderBottom: "0.5px solid #0b56a6",
                  color: "white",
                }}
              >
                {t("pages.compare.OS")}
              </th>
              <td className="provider-aws-even recommendation-instance-align">
                {recommendationData?.aws?.closest?.os
                  ? recommendationData?.aws?.closest?.os
                  : "-"}
              </td>
              <td className="provider-azure-even recommendation-instance-align">
                {recommendationData?.azure?.closest?.os
                  ? recommendationData?.azure?.closest?.os
                  : "-"}
              </td>
              <td className="provider-google-even recommendation-instance-align">
                {recommendationData?.gcp?.closest?.os
                  ? recommendationData?.gcp?.closest?.os
                  : "-"}
              </td>
            </tr>
            <tr>
              <th
                className="compare-conter-head"
                style={{
                  backgroundColor: "#0d61bb",
                  borderBottom: "0.5px solid #0b56a6",
                  color: "white",
                }}
              >
                {t("pages.compare.Price")}
                <span className="compare-head-weight">
                  {" "}
                  ({t("pages.compare.perhour")})
                </span>{" "}
              </th>
              <td className="provider-aws-odd recommendation-instance-align">
                {recommendationData?.aws?.closest?.amount === 0
                  ? 0.0
                  : recommendationData?.aws?.closest?.amount
                  ? recommendationData?.aws?.closest?.amount.toFixed(2)
                  : "-"}
              </td>
              <td className="provider-azure-odd recommendation-instance-align">
                {recommendationData?.azure?.closest?.amount === 0
                  ? 0.0
                  : recommendationData?.azure?.closest?.amount
                  ? recommendationData?.azure?.closest?.amount.toFixed(2)
                  : "-"}
              </td>
              <td className="provider-google-odd recommendation-instance-align">
                {recommendationData?.gcp?.closest?.amount === 0
                  ? 0.0
                  : recommendationData?.gcp?.closest?.amount
                  ? recommendationData?.gcp?.closest?.amount.toFixed(2)
                  : "-"}
              </td>
            </tr>
            <tr>
              <th
                style={{
                  backgroundColor: "#0d61bb",

                  color: "white",
                }}
                className="recommendation-tab-data"
              ></th>
              <td className="provider-aws-even" style={{ padding: "0px" }}>
                <div style={{ height: "34px" }}>
                  <div className="row-center">
                    <div className="aws-btn">
                      {t("pages.compare.recommendation")}{" "}
                    </div>
                  </div>
                </div>

                {recommendationData?.aws &&
                recommendationData?.aws?.close.length > 0 ? (
                  <div className="fixTableHead">
                    <Table className="custom-Table" >
                      <thead>
                        <tr>
                          <th className="recommendation-table-header-aws">
                            {/* Instance */}
                            {t("pages.compare.Instance")}
                          </th>
                          <th className="recommendation-table-header-aws">
                            {/* CPU */}
                            {t("pages.compare.CPU")}
                          </th>
                          <th className="recommendation-table-header-aws">
                            {t("pages.compare.RAM")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {recommendationData?.aws?.close &&
                          recommendationData?.aws?.close?.slice(0, 20).map(
                            (recommendation: any, indx: any) => (
                              <tr
                                key={indx}
                                className={`gx-5 reco-order ${
                                  recommendation?.instance ===
                                  recommendationData?.aws?.closest?.instance
                                    ? "selected"
                                    : ""
                                }`}
                              >
                                <td
                                  style={{ cursor: "pointer" }}
                                  className="recomendation-row rounded-left-corners"
                                  onClick={() =>
                                    handleCloset("aws", recommendation)
                                  }
                                >
                                  {recommendation?.instance}
                                </td>
                                <td className="recomendation-row">
                                  {recommendation?.vcpu}
                                </td>
                                <td className="recomendation-row rounded-right-corners">
                                  {recommendation?.ram}
                                </td>
                                {/* <td className="recomendation-row">
                                  {recommendation?.os}
                                </td> */}
                                {/* <td className="recomendation-row rounded-right-corners">
                                  {recommendation?.amount.toFixed(2)}
                                </td> */}
                              </tr>
                            )
                          )}
                      </tbody>
                    </Table>
                  </div>
                ) : (
                  <div className="aws-rec">
                    {t("pages.compare.noRecomendation")}
                  </div>
                )}
              </td>
              <td className="provider-azure-even" style={{ padding: "0px" }}>
                <div className="coloring">
                  {/* <div style={{ backgroundColor: "white", height: "34px" }}> */}
                  <div className="row-center">
                    <div className="aws-btn">
                      {t("pages.compare.recommendation")}{" "}
                    </div>
                  </div>
                </div>

                {recommendationData?.azure &&
                recommendationData?.azure?.close.length > 0 ? (
                  <div className="fixTableHead">
                    <Table className="custom-Table" >
                    <thead>
                        <tr>
                          <th className="recommendation-table-header-azure">
                            {/* Instance */} {t("pages.compare.Instance")}
                          </th>
                          <th className="recommendation-table-header-azure">
                            {t("pages.compare.CPU")}
                          </th>
                          <th className="recommendation-table-header-azure">
                            {t("pages.compare.RAM")}
                          </th>
                          {/*  <th
                            style={{
                              backgroundColor: "#e6f0f5",
                              fontSize: "14px",
                              fontWeight: "400",
                            }}
                          >
                            OS
                          </th>
                          <th
                            style={{
                              backgroundColor: "#e6f0f5",
                              fontSize: "14px",
                              fontWeight: "400",
                            }}
                          >
                            PRICE
                          </th> */}
                        </tr>
                      </thead>

                      <tbody>
                        {recommendationData?.azure?.close &&
                          recommendationData?.azure?.close?.slice(0, 20).map(
                            (recommendation: any, indx: any) => (
                              <tr
                                key={indx}
                                className={`gx-5 reco-order-azure ${
                                  recommendation?.instance ===
                                  recommendationData?.azure?.closest?.instance
                                    ? "selected"
                                    : ""
                                }`}
                              >
                                <td
                                  style={{ cursor: "pointer" }}
                                  className="recomendation-row-azure rounded-left-corners"
                                  onClick={() =>
                                    handleCloset("azure", recommendation)
                                  }
                                >
                                  {recommendation?.instance}
                                </td>
                                <td className="recomendation-row-azure">
                                  {recommendation?.vcpu}
                                </td>
                                <td className="recomendation-row-azure rounded-right-corners">
                                  {recommendation?.ram}
                                </td>
                                {/* <td className="recomendation-row-azure ">
                                  {recommendation?.os}
                                </td>
                                <td className="recomendation-row-azure rounded-right-corners">
                                  {recommendation?.amount.toFixed(2)}
                                </td> */}
                              </tr>
                            )
                          )}
                      </tbody>
                    </Table>
                  </div>
                ) : (
                  <div className="azure-rec">
                    {t("pages.compare.noRecomendation")}
                  </div>
                )}
              </td>
              <td className="provider-google-even" style={{ padding: "0px" }}>
                <div style={{ backgroundColor: "white", height: "34px" }}>
                  <div className="row-center">
                    <div className="aws-btn">
                      {t("pages.compare.recommendation")}{" "}
                    </div>
                  </div>
                </div>

                {recommendationData?.gcp &&
                recommendationData?.gcp?.close.length > 0 ? (
                  <div className="fixTableHead">
                    <Table className="custom-Table" >
                      <thead>
                        <tr>
                          <th className="recommendation-table-header">
                            {t("pages.compare.Instance")}
                          </th>
                          <th className="recommendation-table-header">
                            {t("pages.compare.CPU")}
                          </th>
                          <th className="recommendation-table-header">
                            {t("pages.compare.RAM")}
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {recommendationData?.gcp?.close &&
                          recommendationData?.gcp?.close?.slice(0, 20).map(
                            (recommendation: any, indx: any) => (
                              <tr
                                key={indx}
                                className={`gx-5 reco-order-google ${
                                  recommendation?.instance ===
                                  recommendationData?.gcp?.closest?.instance
                                    ? "selected"
                                    : ""
                                }`}
                              >
                                <td
                                  style={{ cursor: "pointer" }}
                                  className="recomendation-row-google rounded-left-corners"
                                  onClick={() =>
                                    handleCloset("gcp", recommendation)
                                  }
                                >
                                  {recommendation?.instance}
                                </td>
                                <td className="recomendation-row-google">
                                  {recommendation?.vcpu}
                                </td>
                                <td className="recomendation-row-google rounded-right-corners">
                                  {recommendation?.ram}
                                </td>
                              </tr>
                            )
                          )}
                      </tbody>
                    </Table>
                  </div>
                ) : (
                  <div className="google-rec">
                    {t("pages.compare.noRecomendation")}
                  </div>
                )}
              </td>
            </tr>
          </tbody>
        </Table>
      </div>
    </div>
  );
};

export default RecommendationInstance;
