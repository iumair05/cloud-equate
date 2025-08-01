import { CloudVendor, InstanceTenancyAWS, OperatingSystem, OsLicenseModel, PaymentOptionAWS, PaymentOptionAzure, PurchaseOptionAWS, ReservationTerm } from 'entities/enums';
import { AwsInputModel } from 'entities/models/quotation';
import { Option } from "entities/models"
import { t } from 'i18next';
import React, { ChangeEvent } from 'react';
import { Card, Col, Form, OverlayTrigger, Popover, Row } from 'react-bootstrap';
import { faInfoCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { ProvisionalModel } from 'entities/enums/provisional-model.enum';
import { LinuxTypeModel, WindowsTypeModel } from 'entities/enums/gcp-os-license-model.enum';
import { CommitmentUsage } from 'entities/enums/commitment-usage.enum';
import CustomSelect from 'components/ui-elements/custom-select';

interface IServerSelection {
   serverInstanceGcp: any,
   setServerInstanceGcp: React.Dispatch<React.SetStateAction<any>>,
   cloudVendor: CloudVendor | null,
}

const GcpForm = ({ serverInstanceGcp, setServerInstanceGcp, cloudVendor }: IServerSelection) => {


   const provisionalModelOption: Option[] = [{
      label: 'Regular',
      value: ProvisionalModel.REGULAR,
   }];


   const osWindowModelOptions: Option[] = [{
      label: 'Windows Server 2008',
      value: WindowsTypeModel.WINDOWS_SERVER_2008,
   }, {
      label: 'Windows Server 2012',
      value: WindowsTypeModel.WINDOWS_SERVER_2012,
   }, {
      label: 'Windows Server 2016',
      value: WindowsTypeModel.WINDOWS_SERVER_2016,
   }, {
      label: 'Windows Server 2019',
      value: WindowsTypeModel.WINDOWS_SERVER_2019,
   }, {
      label: 'Windows Server 2022',
      value: WindowsTypeModel.WINDOWS_SERVER_2022,
   },];

   const osLinuxModelOptions: Option[] = [{
      label: 'CentOS, CoreOS, Debian, Ubuntu',
      value: LinuxTypeModel.LINUX_OS,
   }
      , {
      label: 'Ubuntu Pro',
      value: LinuxTypeModel.UBUNTU_PRO,
   }

      , {
      label: 'RHEL',
      value: LinuxTypeModel.RHEL,
   }
      , {
      label: 'RHEL for SAP With HA & Updates Services ',
      value: LinuxTypeModel.RHEL_SAP_WITH_HA_UPDATE_SERVICES,
   }

      , {
      label: 'SLES',
      value: LinuxTypeModel.SLES,
   }
      , {
      label: 'SLES 12 for SAP',
      value: LinuxTypeModel.SLES_12_SAP,
   }
      , {
      label: 'SLES 15 for SAP',
      value: LinuxTypeModel.SLES_15_SAP,
   }

   ];

   const paymentOptions: Option[] = [{
      label: 'Monthly',
      value: PaymentOptionAzure.MONTHLY,
   }, {
      label: 'Upfront',
      value: PaymentOptionAzure.UPFRONT,
   },
   ];

   const commitmentUsage: Option[] = [{
      label: 'None',
      value: CommitmentUsage.NONE,
   },
   //  {
   //    label: '1 year',
   //    value: CommitmentUsage.ONE_YEAR,
   // },
   // {
   //    label: '3 years',
   //    value: CommitmentUsage.THREE_YEARS,
   // },
   ];

   const osLicenseModelOptions: Option[] = [{
      label: 'Bring Your Own License',
      value: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
   }, {
      label: 'No License Required',
      value: OsLicenseModel.NO_LICENSE_REQUIRED,
   }];


   const onSelect = (e: ChangeEvent<HTMLSelectElement>) => {
      const selectedValue = e?.target?.value;

      if (selectedValue === LinuxTypeModel.LINUX_OS || selectedValue === LinuxTypeModel.UBUNTU_PRO) {

         setServerInstanceGcp((prev: any) => ({
            ...prev,
            osLicenseModel: null,
            [e?.target?.name]: selectedValue
         }));
      } 
      // else if (selectedValue === OperatingSystem.LINUX) {

      //    setServerInstanceGcp((prev: any) => ({
      //       ...prev,
      //       osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
      //       [e?.target?.name]: selectedValue
      //    }));
      // }
      //  else if (selectedValue === OperatingSystem.WINDOWS) {

      //    setServerInstanceGcp((prev: any) => ({
      //       ...prev,
      //       osLicenseModel: OsLicenseModel.BRING_YOUR_OWN_LICENSE,
      //       [e?.target?.name]: selectedValue
      //    }));
      // }

      else if (selectedValue === CommitmentUsage.NONE) {

         setServerInstanceGcp((prev: any) => ({
            ...prev,
            paymentOption: null,
            [e?.target?.name]: selectedValue
         }));
      }

      else {

         setServerInstanceGcp((prev: any) => ({
            ...prev,
            // reservationTerm: prev?.reservationTerm === null ? 1 : prev?.reservationTerm,
            paymentOption: prev?.paymentOption === null ? PaymentOptionAzure.MONTHLY : prev?.paymentOption,
            [e?.target?.name]: selectedValue
         }));
      }
   }

   return (
      <div>
         <Card>
            <Card.Header>
               <div className='cloud-title'>
                  {t('pages.reports.instanceSelection.cloudOptions')}
                  {/* <Form.Select
                     name='operatingSystem'
                     value={serverInstanceGcp.operatingSystem}
                     onChange={(e) => onSelect(e)}
                     style={{ width: '200px' }}
                  >
                     {Object.entries(OperatingSystem).map(([key, val]) => (
                        <option key={val} value={val}>
                           {val}
                        </option>
                     ))}
                  </Form.Select> */}
               </div>
            </Card.Header>
            <Card.Body>
               <Row>

{/* 
                  <Col lg={6} xs={12}>
                     <Form.Group className="mb-3">

                        <CustomSelect name='osType'
                           value={serverInstanceGcp.osType}
                           toolTipText='Tooltip Info'
                           label="OS Type"
                           onChange={(e) => onSelect(e)} options={serverInstanceGcp.operatingSystem === OperatingSystem.WINDOWS ? osWindowModelOptions : osLinuxModelOptions} />

                     </Form.Group>
                  </Col> */}

                  {/* {
                     (serverInstanceGcp.operatingSystem !== OperatingSystem.WINDOWS && serverInstanceGcp.osType !== LinuxTypeModel.LINUX_OS && serverInstanceGcp.osType !== LinuxTypeModel.UBUNTU_PRO) &&
                     <Col  lg={6} xs={12}>
                        <Form.Group className="mb-3">



                           <CustomSelect name='osLicenseModel'
                              value={serverInstanceGcp.osLicenseModel}
                              toolTipText='Tooltip Info'
                              label="OS License Model"
                              onChange={(e) => onSelect(e)}
                              options={osLicenseModelOptions} />


                        </Form.Group>
                     </Col>

                  } */}

               {/* </Row>
               <Row> */}

                  <Col  lg={6} xs={12}>
                     <Form.Group className="mb-3">

                        <CustomSelect name='committedUsage'
                           value={serverInstanceGcp.committedUsage}
                           toolTipText='Tooltip Info'
                           label="Commitment Usage"
                           onChange={(e) => onSelect(e)}
                           options={commitmentUsage} />
                     </Form.Group>
                  </Col>

                  {/*             
                  <Col>
                     <Form.Group className="mb-3">

                        <CustomSelect name='committedUsage'
                           value={serverInstanceGcp.committedUsage}
                           toolTipText='Tooltip Info'
                           label="Commitment Usage"
                           onChange={(e) => onSelect(e)}
                           options={commitmentUsage} />
                     </Form.Group>
                  </Col> */}
                  {/* {
                     (serverInstanceGcp.committedUsage.toString() === CommitmentUsage.ONE_YEAR.toString() || serverInstanceGcp.committedUsage.toString() === CommitmentUsage.THREE_YEARS.toString()) &&
                     <Col  lg={6} xs={12}>


                        <Form.Group className="mb-3">

                           <CustomSelect name='paymentOption'
                              value={serverInstanceGcp.paymentOption}
                              toolTipText='Tooltip Info'
                              label={t('pages.reports.instanceSelection.paymentOption')}
                              onChange={(e) => onSelect(e)}
                              options={paymentOptions} />
                        </Form.Group>


                     </Col>

                  } */}
               </Row>

            </Card.Body>
         </Card>
      </div>
   );
};

export default GcpForm;